import { useState } from "react"
import StickIt from "../src/index.jsx"
import StickItPlayground from "../src/Playground.jsx"

const FONT = "Handrawn, cursive"

const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`

const PHOTOS = {
  mountain: photo("photo-1506744038136-46273834b3fb"),
  valley: photo("photo-1470071459604-3b5ec3a7fe05"),
  sunrise: photo("photo-1469474968028-56623f02e42e"),
}

const props = [
  ["title", "string", "none", "Heading written on the tape"],
  ["icon", "node", "none", "Icon at the top of the note"],
  ["children", "node", "none", "Text (wrapped in a paragraph) or any elements"],
  ["footer", "node", "none", "Small content under the children"],
  ["as", "string or component", '"div"', 'Root element, e.g. "form"'],
  ["colors", "string[]", "6 pastel colors", "Palette the random color is picked from"],
  ["color", "string", "random", "Force one color"],
  ["tilt", "number", "random", "Force a rotation in degrees"],
  ["width", "number or string", "256", "Width of the note"],
  ["height", "number or string", "auto", "Fixed height, useful with valign"],
  ["padding", "number or string", '"1.5rem"', "Space inside the note"],
  ["radius", "number", "14", "Roundness of the corners"],
  ["fold", "number", "28", "Size of the folded corner, 0 for none"],
  ["align", "start | center | end", '"start"', "Horizontal alignment of the content"],
  ["valign", "start | center | end", '"start"', "Vertical alignment of the content"],
  ["textColor", "string", '"#171717"', "Text color"],
  ["fontFamily", "string", "inherit", "Font for the heading and text"],
  ["stroke", "string", '"#000"', "Border color"],
  ["strokeWidth", "number", "2.5", "Border thickness"],
  ["roughness", "number", "1.2", "How shaky the hand-drawn border is, 0 for clean"],
  ["bowing", "number", "1", "How much the border lines bow"],
  ["seed", "number", "7", "Keeps the hand-drawn shape the same between renders"],
  ["border", "sketch | clean | dashed | dotted | double | scribble | stitched | none", '"sketch"', "Style of the hand-drawn border"],
  ["tapeStyle", "tape | washi | dots | zigzag | pin | none", '"tape"', "What holds the note. The title sits on the tape styles and above the note for pin and none"],
  ["tape", "boolean", "true", "Set false to remove the tape or pin"],
  ["tapeColor", "string", "depends on style", "Color of the tape or pin"],
  ["image", "string", "none", "Image source"],
  ["imageMode", "inset | cover", '"inset"', "inset stays inside the rounded note, cover fills it"],
  ["imageFit", "cover | contain", '"cover"', "How an inset image fits its box"],
  ["imageHeight", "number or string", "140", "Height of an inset image"],
  ["imageOverlay", "string", "rgba(0,0,0,0.3)", "Tint over a cover image so text stays readable"],
  ["shadow", "boolean", "true", "Drop shadow"],
  ["themed", "boolean", "true", "Style the tags inside the note to match it. Set false to style them yourself"],
]

const borders = ["sketch", "clean", "dashed", "dotted", "double", "scribble", "stitched", "none"]
const tapes = ["tape", "washi", "dots", "zigzag", "pin", "none"]
const COLORS = ["#fff3b0", "#ffd9e2", "#cdeedb", "#d2e4fb", "#e2d8fa", "#ffd9bf"]

const samples = [
  {
    title: "A plain note",
    text: "Centered text and rounder corners are one prop each.",
    code: `<StickIt title="Hello" align="center" valign="center" height={240} radius={36}>\n  centered text\n</StickIt>`,
    note: <StickIt title="Hello" align="center" valign="center" height={240} radius={36} tilt={-2} color="#cdeedb" fontFamily={FONT}>centered text</StickIt>,
  },
  {
    title: "With an image",
    text: "Keep the image inside the roundness, or let it cover the whole note.",
    code: `<StickIt title="Trip" image="/trip.jpg" imageMode="cover" height={260} valign="end" textColor="#fff">\n  the image covers the note\n</StickIt>`,
    note: <StickIt title="Trip" image={PHOTOS.valley} imageMode="cover" height={260} valign="end" textColor="#fff" tilt={2} fontFamily={FONT}>the image covers the note</StickIt>,
  },
  {
    title: "An authentication card",
    text: "The card is a wrapper. Put any tags inside and they pick up the card's look: inputs, buttons, links, paragraphs.",
    code: `<StickIt as="form" title="Log in" width={340} fold={0} radius={18} onSubmit={handleSubmit}>\n  <label>Email<input type="email" /></label>\n  <label>Password<input type="password" /></label>\n  <button type="submit">Log in</button>\n  <p>New here? <a href="/signup">Sign up</a></p>\n</StickIt>`,
    note: (
      <StickIt as="form" title="Log in" width={320} fold={0} radius={18} roughness={1.8} bowing={2} tilt={-1} color="#fff3b0" fontFamily={FONT} onSubmit={(event) => event.preventDefault()}>
        <label>Email<input type="email" placeholder="you@mail.com" /></label>
        <label>Password<input type="password" placeholder="password" /></label>
        <button type="submit">Log in</button>
        <p>New here? <a href="#usage" onClick={(event) => event.preventDefault()}>Sign up</a></p>
      </StickIt>
    ),
  },
]

const App = () => {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText("npm install cozy-stickit")
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      <div className="wrap">
        <nav className="nav">
          <span className="name">cozy-stickit</span>
          <ul>
            <li><a href="#playground">Playground</a></li>
            <li><a href="#usage">Usage</a></li>
            <li><a href="#styles">Styles</a></li>
            <li><a href="#props">Props</a></li>
          </ul>
        </nav>

        <section className="hero">
          <div>
            <span className="tag">react component</span>
            <h1>Sticky notes that look <span>drawn by hand.</span></h1>
            <p className="lead">A cozy note you can round, tilt, fill with an image or turn into a login card. Hand-drawn borders come from RoughJS.</p>
            <div className="install">
              <code>npm install cozy-stickit</code>
              <button onClick={copy}>{copied ? "Copied" : "Copy"}</button>
            </div>
          </div>

          <div className="notes">
            <StickIt title="Draw" icon="✏️" tilt={-6} color="#ffd9e2" fontFamily={FONT} style={{ position: "absolute", left: 0, top: 10 }}>sketch an idea</StickIt>
            <StickIt title="Cover" image={PHOTOS.mountain} imageMode="cover" height={220} width={230} valign="end" textColor="#fff" tilt={5} fontFamily={FONT} style={{ position: "absolute", right: 0, top: 0 }}>images fill it</StickIt>
            <StickIt title="Round" align="center" valign="center" height={170} radius={40} tilt={2} color="#d2e4fb" fontFamily={FONT} style={{ position: "absolute", left: "28%", bottom: 0 }}>very round</StickIt>
          </div>
        </section>

        <section id="playground" className="section">
          <h2><small>01</small>Customize it</h2>
          <StickItPlayground fontFamily={FONT} demoImage={PHOTOS.sunrise} />
        </section>

        <section id="usage" className="section">
          <h2><small>02</small>Usage</h2>
          <div className="usage">
            {samples.map((sample, index) => (
              <div key={sample.title} className={`sample ${index % 2 ? "flip" : ""}`}>
                <div>
                  <h3>{sample.title}</h3>
                  <p>{sample.text}</p>
                  <pre>{`import StickIt from "cozy-stickit"\n\n${sample.code}`}</pre>
                </div>
                <div className="stage">{sample.note}</div>
              </div>
            ))}
          </div>
        </section>

        <section id="styles" className="section">
          <h2><small>03</small>Borders and tapes</h2>
          <p className="lead">Pick a border with <code>border</code> and what holds the note with <code>tapeStyle</code>.</p>
          <h3 className="sub">border</h3>
          <div className="gallery">
            {borders.map((name, index) => (
              <StickIt key={name} border={name} tapeStyle="none" title={name} width={190} height={130} fold={name === "double" || name === "stitched" ? 0 : 24} align="center" valign="center" tilt={index % 2 ? 1.5 : -1.5} color={COLORS[index % COLORS.length]} fontFamily={FONT}>
                {name}
              </StickIt>
            ))}
          </div>
          <h3 className="sub">tapeStyle</h3>
          <div className="gallery">
            {tapes.map((name, index) => (
              <StickIt key={name} tapeStyle={name} title={name} width={190} height={130} align="center" valign="center" tilt={index % 2 ? 1.5 : -1.5} color={COLORS[(index + 2) % COLORS.length]} fontFamily={FONT}>
                {name}
              </StickIt>
            ))}
          </div>
        </section>

        <section id="props" className="section">
          <h2><small>04</small>Props</h2>
          <div className="table">
            <table>
              <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>What it does</th></tr></thead>
              <tbody>
                {props.map(([name, type, fallback, text]) => (
                  <tr key={name}><td><code>{name}</code></td><td>{type}</td><td>{fallback}</td><td>{text}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <footer>cozy-stickit - MIT licensed</footer>
    </>
  )
}

export default App
