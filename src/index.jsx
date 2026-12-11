import { useEffect, useId, useRef, useState } from "react"
import rough from "roughjs"

const COLORS = ["#ffd9e2", "#fff3b0", "#cdeedb", "#d2e4fb", "#e2d8fa", "#ffd9bf"]
const TILTS = [-3, -2, -1, 1, 2, 3]
const INSET = 4
const FLEX = { start: "flex-start", center: "center", end: "flex-end" }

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
  dashed = false,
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
    if (!w) return
    const options = { stroke, strokeWidth, roughness, bowing, seed, fill: "none", strokeLineDash: dashed ? [12, 9] : undefined }
    const generator = rough.svg(group.current.ownerSVGElement)
    group.current.replaceChildren(generator.path(d, options))
    if (f > 0) group.current.appendChild(generator.path(flapPath(w, h, f), { ...options, strokeWidth: strokeWidth * 0.8 }))
  }, [d, w, h, f, stroke, strokeWidth, roughness, bowing, seed, dashed])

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
  tape = true,
  tapeColor = "rgba(219, 231, 245, 0.7)",
  image,
  imageAlt = "",
  imageMode = "inset",
  imageFit = "cover",
  imageHeight = 140,
  imageOverlay = "rgba(0, 0, 0, 0.3)",
  shadow = true,
  className,
  style,
  ...rest
}) => {
  const [look, setLook] = useState({ color: colors[0], tilt: 0 })
  const clip = useId()

  useEffect(() => {
    setLook({ color: pick(colors), tilt: pick(TILTS) })
  }, [])

  const noteColor = color ?? look.color
  const noteTilt = tilt ?? look.tilt
  const hasTape = tape && title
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
        ...style,
      }}
      {...rest}
    >
      {hasTape && (
        <Rough
          fill={tapeColor}
          radius={4}
          fold={0}
          strokeWidth={1.5}
          roughness={1}
          seed={seed + 1}
          stroke={stroke}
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

      <div
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
          boxSizing: "border-box",
          padding,
          paddingTop: hasTape ? `calc(${typeof padding === "number" ? `${padding}px` : padding} + 0.75rem)` : padding,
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
