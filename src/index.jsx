import { useEffect, useId, useRef, useState } from "react"
import rough from "roughjs"

const COLORS = ["#ffd9e2", "#fff3b0", "#cdeedb", "#d2e4fb", "#e2d8fa", "#ffd9bf"]
const TILTS = [-3, -2, -1, 1, 2, 3]
const INSET = 4
const FLEX = { start: "flex-start", center: "center", end: "flex-end" }
const TAPE_COLORS = {
  tape: "rgba(219, 231, 245, 0.7)",
  washi: "rgba(255, 182, 193, 0.9)",
  dots: "rgba(186, 230, 200, 0.95)",
  zigzag: "rgba(255, 230, 150, 0.9)",
}
const ZIGZAG = "polygon(0 0, 100% 0, 97% 25%, 100% 50%, 97% 75%, 100% 100%, 0 100%, 3% 75%, 0 50%, 3% 25%)"

const HAND_DRAWN = "255px 15px 225px 15px / 15px 225px 15px 255px"

const themeCss = (scope) => {
  const w = (selector) => `[data-stickit="${scope}"] :where(${selector})`
  return [
    `${w("p, small, span")}{margin:0}`,
    `${w("label, input, textarea, select, button, hr")}{align-self:stretch}`,
    `${w("p")}{font-size:1.125rem;line-height:1.35}`,
    `${w("small")}{opacity:.8}`,
    `${w("h1, h2, h3, h4")}{margin:0;line-height:1.1}`,
    `${w("h1")}{font-size:1.9rem}${w("h2")}{font-size:1.6rem}${w("h3")}{font-size:1.4rem}${w("h4")}{font-size:1.2rem}`,
    `${w("label")}{display:flex;flex-direction:column;gap:.25rem;font-size:1rem;opacity:.85}`,
    `${w("label:has(> input[type=checkbox]), label:has(> input[type=radio])")}{flex-direction:row;align-items:center;gap:.5rem}`,
    `${w("input, textarea, select")}{width:100%;box-sizing:border-box;background:transparent;color:inherit;border:none;border-bottom:2px dashed currentColor;border-radius:0;outline:none;padding:.25rem 0;font:inherit;font-size:1.25rem}`,
    `${w("input:focus, textarea:focus, select:focus")}{border-bottom-style:solid}`,
    `${w("input::placeholder, textarea::placeholder")}{color:inherit;opacity:.45}`,
    `${w("input[type=checkbox], input[type=radio]")}{width:auto;accent-color:currentColor}`,
    `${w("textarea")}{min-height:5rem;resize:vertical}`,
    `${w("select option")}{color:#171717}`,
    `${w("button")}{width:100%;box-sizing:border-box;padding:.6rem 1.25rem;font:inherit;font-size:1.25rem;cursor:pointer;color:var(--stickit-paper);background:var(--stickit-ink);border:2px solid var(--stickit-stroke);border-radius:${HAND_DRAWN}}`,
    `${w("button:hover")}{opacity:.85}`,
    `${w("button:disabled")}{opacity:.5;cursor:not-allowed}`,
    `${w("a")}{color:inherit;font-weight:700;text-decoration:underline wavy;text-underline-offset:4px}`,
    `${w("a:hover")}{opacity:.75}`,
    `${w("hr")}{width:100%;margin:0;border:none;border-top:2px dashed currentColor;opacity:.4}`,
    `${w("ul, ol")}{margin:0;padding-left:1.25rem;font-size:1.125rem}`,
    `${w("img")}{max-width:100%;border-radius:var(--stickit-radius)}`,
    `${w("code, kbd")}{font-family:ui-monospace,monospace;font-size:.9em}`,
  ].join("")
}

const pick = (list) => list[Math.floor(Math.random() * list.length)]

const notePath = (w, h, radius, fold) => {
  const r = Math.min(radius, w / 2, h / 2)
  const f = Math.min(fold, w - 2 * r, h - 2 * r)
  const right = f > 0
    ? `V${h - f}L${w - f} ${h}`
    : `V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}`

  return `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}${right}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`
}

const flapPath = (w, h, fold) => `M${w} ${h - fold}L${w - fold} ${h}L${w - fold} ${h - fold}Z`

const Rough = ({
  as: Tag = "div",
  fill,
  under,
  stroke = "#000",
  strokeWidth = 2.5,
  roughness = 1.2,
  bowing = 1,
  seed = 7,
  borderStyle = "sketch",
  radius = 14,
  fold = 0,
  children,
  style,
  ...rest
}) => {
  const box = useRef(null)
  const group = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const measure = () => setSize({ w: box.current.offsetWidth, h: box.current.offsetHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  const w = Math.max(size.w - INSET * 2, 0)
  const h = Math.max(size.h - INSET * 2, 0)
  const f = fold > 0 ? Math.min(fold, w / 2, h / 2) : 0
  const d = w > 0 ? notePath(w, h, radius, f) : ""

  useEffect(() => {
    if (!w || borderStyle === "none") {
      group.current.replaceChildren()
      return
    }

    const generator = rough.svg(group.current.ownerSVGElement)
    const base = { stroke, strokeWidth, roughness, bowing, seed, fill: "none" }
    const line = (path, options) => generator.path(path, { ...base, ...options })
    const inner = (gap, options) => {
      const shape = line(notePath(w - gap * 2, h - gap * 2, Math.max(radius - gap, 0), f > 0 ? Math.max(f - gap, 0) : 0), options)
      shape.setAttribute("transform", `translate(${gap} ${gap})`)
      return shape
    }

    const shapes = {
      sketch: () => [line(d)],
      clean: () => [line(d, { roughness: 0, bowing: 0 })],
      dashed: () => [line(d, { strokeLineDash: [12, 9] })],
      dotted: () => [line(d, { strokeLineDash: [1, 10], strokeWidth: strokeWidth + 1.5, roughness: roughness / 2 })],
      double: () => [line(d), inner(7, { strokeWidth: strokeWidth * 0.6 })],
      scribble: () => [line(d, { roughness: roughness * 1.6 }), line(d, { roughness: roughness * 1.6, seed: seed + 1, strokeWidth: strokeWidth * 0.7 }), line(d, { roughness: roughness * 1.6, seed: seed + 2, strokeWidth: strokeWidth * 0.5 })],
      stitched: () => [line(d, { roughness: 0, bowing: 0, strokeWidth: strokeWidth * 0.7 }), inner(8, { roughness: 0, bowing: 0, strokeWidth: strokeWidth * 0.7, strokeLineDash: [8, 6] })],
    }

    group.current.setAttribute("stroke-linecap", borderStyle === "dotted" ? "round" : "butt")
    group.current.replaceChildren(...(shapes[borderStyle] ?? shapes.sketch)())
    if (f > 0) group.current.appendChild(generator.path(flapPath(w, h, f), { ...base, strokeWidth: strokeWidth * 0.8, roughness: borderStyle === "clean" || borderStyle === "stitched" ? 0 : roughness }))
  }, [d, w, h, f, radius, stroke, strokeWidth, roughness, bowing, seed, borderStyle])

  return (
    <Tag ref={box} style={{ position: "relative", isolation: "isolate", ...style }} {...rest}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, zIndex: -1, overflow: "visible", pointerEvents: "none" }}>
        <g transform={`translate(${INSET} ${INSET})`}>
          {d && fill && <path d={d} fill={fill} />}
          {d && under?.(w, h, d, f)}
          <g ref={group} />
        </g>
      </svg>
      {children}
    </Tag>
  )
}

const StickItField = ({ label, style, ...input }) => {
  const [focused, setFocused] = useState(false)

  return (
    <label style={{ display: "flex", flexDirection: "column", alignSelf: "stretch", gap: "0.25rem", fontSize: "1rem", opacity: 0.85 }}>
      {label}
      <input
        {...input}
        onFocus={(event) => { setFocused(true); input.onFocus?.(event) }}
        onBlur={(event) => { setFocused(false); input.onBlur?.(event) }}
        style={{
          width: "100%",
          boxSizing: "border-box",
          background: "transparent",
          border: "none",
          borderBottom: `2px ${focused ? "solid" : "dashed"} currentColor`,
          outline: "none",
          padding: "0.25rem 0",
          fontFamily: "inherit",
          fontSize: "1.25rem",
          color: "inherit",
          ...style,
        }}
      />
    </label>
  )
}

const StickItButton = ({ children, fill = "#171717", color = "#fff", full = true, style, ...button }) => (
  <Rough
    as="button"
    fill={fill}
    radius={8}
    strokeWidth={2}
    roughness={1.4}
    style={{
      width: full ? "100%" : "auto",
      border: "none",
      background: "transparent",
      padding: "0.6rem 1.25rem",
      fontFamily: "inherit",
      fontSize: "1.25rem",
      color,
      cursor: "pointer",
      ...style,
    }}
    {...button}
  >
    {children}
  </Rough>
)

const StickIt = ({
  title,
  icon,
  children,
  footer,
  as = "div",
  colors = COLORS,
  color,
  tilt,
  width = 256,
  height,
  padding = "1.5rem",
  radius = 14,
  fold = 28,
  align = "start",
  valign = "start",
  textColor = "#171717",
  fontFamily = "inherit",
  stroke = "#000",
  strokeWidth = 2.5,
  roughness = 1.2,
  bowing = 1,
  seed = 7,
  border = "sketch",
  tape = true,
  tapeStyle = "tape",
  tapeColor,
  image,
  imageAlt = "",
  imageMode = "inset",
  imageFit = "cover",
  imageHeight = 140,
  imageOverlay = "rgba(0, 0, 0, 0.3)",
  shadow = true,
  themed = true,
  className,
  style,
  ...rest
}) => {
  const [look, setLook] = useState({ color: colors[0], tilt: 0 })
  const clip = useId()
  const scope = useId()

  useEffect(() => {
    setLook({ color: pick(colors), tilt: pick(TILTS) })
  }, [])

  const noteColor = color ?? look.color
  const noteTilt = tilt ?? look.tilt
  const style_ = tape ? tapeStyle : "none"
  const onTape = title && ["tape", "washi", "dots", "zigzag"].includes(style_)
  const heading = title && !onTape
  const pid = useId()
  const colorOfTape = tapeColor ?? TAPE_COLORS[style_]
  const cover = image && imageMode === "cover"
  const inset = image && imageMode !== "cover"

  const layers = (w, h, d, f) => (
    <>
      {cover && (
        <>
          <clipPath id={clip}><path d={d} /></clipPath>
          <image href={image} width={w} height={h} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clip})`} />
          <path d={d} fill={imageOverlay} />
        </>
      )}
      {f > 0 && <path d={flapPath(w, h, f)} fill="rgba(0, 0, 0, 0.15)" />}
    </>
  )

  return (
    <Rough
      as={as}
      className={className}
      fill={noteColor}
      under={layers}
      stroke={stroke}
      strokeWidth={strokeWidth}
      roughness={roughness}
      bowing={bowing}
      seed={seed}
      radius={radius}
      fold={fold}
      borderStyle={border}
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        height,
        boxSizing: "border-box",
        transform: `rotate(${noteTilt}deg)`,
        filter: shadow ? "drop-shadow(0 0 10px rgba(0, 0, 0, 0.5))" : undefined,
        color: textColor,
        fontFamily,
        "--stickit-ink": textColor,
        "--stickit-paper": noteColor,
        "--stickit-stroke": stroke,
        "--stickit-radius": `${Math.min(radius, 16)}px`,
        ...style,
      }}
      data-stickit={scope}
      {...rest}
    >
      {onTape && style_ === "zigzag" && (
        <span style={{ position: "absolute", top: "-0.9rem", left: "50%", transform: "translateX(-50%) rotate(-2deg)", padding: "0.25rem 1.5rem", fontSize: "1.25rem", fontWeight: 700, whiteSpace: "nowrap", color: "#000", background: colorOfTape, clipPath: ZIGZAG }}>
          {title}
        </span>
      )}

      {onTape && style_ !== "zigzag" && (
        <Rough
          fill={colorOfTape}
          under={(w, h, d) => style_ === "tape" ? null : (
            <>
              <defs>
                {style_ === "washi" ? (
                  <pattern id={pid} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width="6" height="12" fill="rgba(255, 255, 255, 0.55)" />
                  </pattern>
                ) : (
                  <pattern id={pid} width="16" height="16" patternUnits="userSpaceOnUse">
                    <circle cx="8" cy="8" r="2.5" fill="rgba(255, 255, 255, 0.8)" />
                  </pattern>
                )}
              </defs>
              <path d={d} fill={`url(#${pid})`} />
            </>
          )}
          radius={4}
          fold={0}
          strokeWidth={1.5}
          roughness={1}
          seed={seed + 1}
          stroke={stroke}
          borderStyle={style_ === "tape" ? "sketch" : "none"}
          style={{
            position: "absolute",
            top: "-0.9rem",
            left: "50%",
            transform: "translateX(-50%) rotate(-2deg)",
            padding: "0.25rem 1.25rem",
            fontSize: "1.25rem",
            fontWeight: 700,
            whiteSpace: "nowrap",
            color: "#000",
          }}
        >
          {title}
        </Rough>
      )}

      {style_ === "pin" && (
        <span
          style={{
            position: "absolute",
            top: "-0.6rem",
            left: "50%",
            width: "1.25rem",
            height: "1.25rem",
            transform: "translateX(-50%)",
            borderRadius: "50%",
            background: `radial-gradient(circle at 35% 35%, #fff 0 12%, ${colorOfTape ?? "#e5484d"} 14% 100%)`,
            boxShadow: "2px 3px 4px rgba(0, 0, 0, 0.45)",
            zIndex: 1,
          }}
        />
      )}

      {themed && <style>{themeCss(scope)}</style>}

      <div
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
          boxSizing: "border-box",
          padding,
          paddingTop: onTape || style_ === "pin" ? `calc(${typeof padding === "number" ? `${padding}px` : padding} + 0.75rem)` : padding,
          textAlign: align,
          alignItems: FLEX[align],
          justifyContent: FLEX[valign],
        }}
      >
        {inset && (
          <img
            src={image}
            alt={imageAlt}
            style={{ display: "block", width: "100%", height: imageHeight, objectFit: imageFit, borderRadius: radius }}
          />
        )}
        {heading && <h3 style={{ margin: 0, fontSize: "1.5rem" }}>{title}</h3>}
        {icon && <div style={{ fontSize: "1.875rem" }}>{icon}</div>}
        {typeof children === "string"
          ? <p style={{ margin: 0, fontSize: "1.125rem", lineHeight: 1.35 }}>{children}</p>
          : children}
        {footer && <div style={{ fontSize: "1rem", opacity: 0.8 }}>{footer}</div>}
      </div>
    </Rough>
  )
}

StickIt.Field = StickItField
StickIt.Button = StickItButton

export default StickIt
export { StickIt, StickItField, StickItButton }
