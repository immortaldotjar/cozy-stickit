import { useState } from "react"
import StickIt from "./index.jsx"

const DEMO_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f59e0b"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs><rect width="600" height="400" fill="url(#g)"/><circle cx="420" cy="140" r="70" fill="#fff" opacity=".55"/></svg>')}`

const SWATCHES = ["#ffd9e2", "#fff3b0", "#cdeedb", "#d2e4fb", "#e2d8fa", "#ffd9bf"]

const DEFAULTS = {
  title: "Hello",
  text: "this is a sticky note.",
  color: "#fff3b0",
  width: 280,
  height: 0,
  radius: 14,
  fold: 28,
  tilt: -2,
  align: "start",
  valign: "start",
  roughness: 1.2,
  bowing: 1,
  strokeWidth: 2.5,
  seed: 7,
  border: "sketch",
  tapeStyle: "tape",
  shadow: true,
  imageMode: "inset",
  imageFit: "cover",
  imageHeight: 140,
  image: "",
}

const MODES = {
  note: { label: "Note", patch: {} },
  image: { label: "Image", patch: { text: "a note with a picture.", height: 0 } },
  auth: { label: "Auth card", patch: { title: "Log in", width: 340, fold: 0, radius: 18, roughness: 1.8, bowing: 2, tilt: -1 } },
}

const ui = {
  root: { display: "flex", flexWrap: "wrap", gap: 24, padding: 24, background: "#232329", color: "#f4f1e8", fontFamily: "system-ui, sans-serif", fontSize: 14, borderRadius: 12 },
  panel: { flex: "1 1 280px", maxWidth: 340, display: "flex", flexDirection: "column", gap: 12 },
  stage: { flex: "2 1 360px", minWidth: 0, display: "flex", flexDirection: "column", gap: 16 },
  board: { minHeight: 420, display: "flex", alignItems: "center", justifyContent: "center", padding: 32, borderRadius: 12, backgroundColor: "#111", backgroundImage: "radial-gradient(rgba(244,241,232,0.12) 1.5px, transparent 1.5px)", backgroundSize: "28px 28px", overflow: "hidden" },
  row: { display: "flex", alignItems: "center", gap: 8, justifyContent: "space-between" },
  label: { display: "flex", flexDirection: "column", gap: 4, opacity: 0.9 },
  field: { background: "#111", color: "inherit", border: "1px solid rgba(244,241,232,0.25)", borderRadius: 6, padding: "6px 8px", font: "inherit", boxSizing: "border-box", width: "100%" },
  button: { background: "transparent", color: "inherit", border: "1px solid rgba(244,241,232,0.35)", borderRadius: 6, padding: "6px 12px", font: "inherit", cursor: "pointer" },
  code: { margin: 0, padding: 16, background: "#111", borderRadius: 12, overflow: "auto", fontSize: 13, lineHeight: 1.5, color: "#f4f1e8" },
}

const Slider = ({ label, value, onChange, min = 0, max = 100, step = 1 }) => (
  <label style={ui.label}>
    <span style={ui.row}><span>{label}</span><span style={{ opacity: 0.6 }}>{value}</span></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
  </label>
)

const Select = ({ label, value, onChange, options }) => (
  <label style={ui.label}>
    {label}
    <select value={value} onChange={(event) => onChange(event.target.value)} style={ui.field}>
      {options.map((option) => <option key={option} value={option}>{option}</option>)}
    </select>
  </label>
)

const Text = ({ label, value, onChange, placeholder }) => (
  <label style={ui.label}>
    {label}
    <input value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} style={ui.field} />
  </label>
)

const Toggle = ({ label, value, onChange }) => (
  <label style={ui.row}>
    {label}
    <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
  </label>
)

const heightOf = (mode, config) => config.height || (mode === "image" && config.imageMode === "cover" ? 260 : 0)

const toCode = (mode, config) => {
  const props = []
  const add = (key, value, base) => { if (value !== base) props.push(typeof value === "string" ? `${key}="${value}"` : `${key}={${value}}`) }

  if (mode === "auth") props.push('as="form"')
  add("title", config.title, "")
  add("color", config.color, "")
  add("width", config.width, 256)
  if (heightOf(mode, config)) add("height", heightOf(mode, config), 0)
  add("radius", config.radius, 14)
  add("fold", config.fold, 28)
  add("tilt", config.tilt, 0)
  add("align", config.align, "start")
  add("valign", config.valign, "start")
  add("roughness", config.roughness, 1.2)
  add("bowing", config.bowing, 1)
  add("strokeWidth", config.strokeWidth, 2.5)
  add("seed", config.seed, 7)
  add("border", config.border, "sketch")
  add("tapeStyle", config.tapeStyle, "tape")
  if (!config.shadow) props.push("shadow={false}")
  if (mode === "image") {
    props.push(`image="${config.image || "/your-image.jpg"}"`)
    add("imageMode", config.imageMode, "inset")
    if (config.imageMode === "inset") { add("imageFit", config.imageFit, "cover"); add("imageHeight", config.imageHeight, 140) }
  }

  const head = props.length ? `<StickIt\n  ${props.join("\n  ")}\n>` : "<StickIt>"
  const body = mode === "auth"
    ? '  <label>Email<input type="email" /></label>\n  <label>Password<input type="password" /></label>\n  <button type="submit">Log in</button>\n  <p>New here? <a href="/signup">Sign up</a></p>'
    : `  ${config.text}`

  return `import StickIt from "cozy-stickit"\n\n${head}\n${body}\n</StickIt>`
}

const StickItPlayground = ({ fontFamily = "inherit", demoImage = DEMO_IMAGE }) => {
  const [mode, setMode] = useState("note")
  const [config, setConfig] = useState(DEFAULTS)
  const [copied, setCopied] = useState(false)
  const set = (key) => (value) => setConfig((current) => ({ ...current, [key]: value }))

  const pickMode = (next) => {
    setMode(next)
    setConfig({ ...DEFAULTS, ...MODES[next].patch })
  }

  const upload = (event) => {
    const file = event.target.files[0]
    if (file) set("image")(URL.createObjectURL(file))
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toCode(mode, config))
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  const noteProps = {
    title: config.title,
    color: config.color,
    width: config.width,
    height: heightOf(mode, config) || undefined,
    radius: config.radius,
    fold: config.fold,
    tilt: config.tilt,
    align: config.align,
    valign: config.valign,
    roughness: config.roughness,
    bowing: config.bowing,
    strokeWidth: config.strokeWidth,
    seed: config.seed,
    border: config.border,
    tapeStyle: config.tapeStyle,
    shadow: config.shadow,
    fontFamily,
  }

  const imageProps = mode === "image"
    ? { image: config.image || demoImage, imageMode: config.imageMode, imageFit: config.imageFit, imageHeight: config.imageHeight, textColor: config.imageMode === "cover" ? "#fff" : undefined }
    : {}

  return (
    <div style={ui.root}>
      <div style={ui.panel}>
        <div style={{ display: "flex", gap: 8 }}>
          {Object.entries(MODES).map(([key, item]) => (
            <button key={key} onClick={() => pickMode(key)} style={{ ...ui.button, flex: 1, background: mode === key ? "#f4f1e8" : "transparent", color: mode === key ? "#111" : "inherit" }}>{item.label}</button>
          ))}
        </div>

        <Text label="Title" value={config.title} onChange={set("title")} />
        {mode !== "auth" && <Text label="Text" value={config.text} onChange={set("text")} />}

        <div style={ui.label}>
          Color
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {SWATCHES.map((swatch) => (
              <button key={swatch} aria-label={swatch} onClick={() => set("color")(swatch)} style={{ width: 24, height: 24, borderRadius: "50%", background: swatch, border: config.color === swatch ? "3px solid #f4f1e8" : "1px solid #000", cursor: "pointer", padding: 0 }} />
            ))}
            <input type="color" value={config.color} onChange={(event) => set("color")(event.target.value)} />
          </div>
        </div>

        <Slider label="Width" value={config.width} min={220} max={480} onChange={set("width")} />
        <Slider label="Height (0 = auto)" value={config.height} min={0} max={500} step={10} onChange={set("height")} />
        <Slider label="Roundness" value={config.radius} min={0} max={60} onChange={set("radius")} />
        <Slider label="Folded corner" value={config.fold} min={0} max={60} onChange={set("fold")} />
        <Slider label="Tilt" value={config.tilt} min={-8} max={8} step={0.5} onChange={set("tilt")} />
        <Slider label="Roughness" value={config.roughness} min={0} max={4} step={0.1} onChange={set("roughness")} />
        <Slider label="Bowing" value={config.bowing} min={0} max={6} step={0.1} onChange={set("bowing")} />
        <Slider label="Border width" value={config.strokeWidth} min={1} max={6} step={0.5} onChange={set("strokeWidth")} />

        <Select label="Align" value={config.align} onChange={set("align")} options={["start", "center", "end"]} />
        <Select label="Vertical align" value={config.valign} onChange={set("valign")} options={["start", "center", "end"]} />

        {mode === "image" && (
          <>
            <Select label="Image mode" value={config.imageMode} onChange={set("imageMode")} options={["inset", "cover"]} />
            {config.imageMode === "inset" && (
              <>
                <Select label="Image fit" value={config.imageFit} onChange={set("imageFit")} options={["cover", "contain"]} />
                <Slider label="Image height" value={config.imageHeight} min={60} max={300} onChange={set("imageHeight")} />
              </>
            )}
            <Text label="Image URL" value={config.image.startsWith("blob:") ? "" : config.image} placeholder="https://..." onChange={set("image")} />
            <label style={ui.label}>Or pick a file (preview only)<input type="file" accept="image/*" onChange={upload} /></label>
          </>
        )}

        <Select label="Border style" value={config.border} onChange={set("border")} options={["sketch", "clean", "dashed", "dotted", "double", "scribble", "stitched", "none"]} />
        <Select label="Tape style" value={config.tapeStyle} onChange={set("tapeStyle")} options={["tape", "washi", "dots", "zigzag", "pin", "none"]} />
        <Toggle label="Shadow" value={config.shadow} onChange={set("shadow")} />

        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => set("seed")(Math.floor(Math.random() * 9999))} style={{ ...ui.button, flex: 1 }}>Shuffle border</button>
          <button onClick={() => pickMode(mode)} style={{ ...ui.button, flex: 1 }}>Reset</button>
        </div>
      </div>

      <div style={ui.stage}>
        <div style={ui.board}>
          {mode === "auth" ? (
            <StickIt as="form" onSubmit={(event) => event.preventDefault()} {...noteProps}>
              <label>Email<input type="email" placeholder="you@mail.com" /></label>
              <label>Password<input type="password" placeholder="password" /></label>
              <button type="submit">Log in</button>
              <p>New here? <a href="#signup" onClick={(event) => event.preventDefault()}>Sign up</a></p>
            </StickIt>
          ) : (
            <StickIt {...noteProps} {...imageProps}>{config.text}</StickIt>
          )}
        </div>

        <div style={{ position: "relative" }}>
          <button onClick={copy} style={{ ...ui.button, position: "absolute", top: 8, right: 8 }}>{copied ? "Copied" : "Copy code"}</button>
          <pre style={ui.code}>{toCode(mode, config)}</pre>
        </div>
      </div>
    </div>
  )
}

export default StickItPlayground
export { StickItPlayground }
