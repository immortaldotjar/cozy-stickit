# Stickit

A cozy, hand-drawn sticky note. Works as a note, an image card or an authentication card.

## Install

```bash
npm install cozy-stickit
```

## Usage

```jsx
import StickIt from "cozy-stickit"

<StickIt title="Draw" icon="✏️">
  this is a sticky note.
</StickIt>
```

### Centered, rounder note

```jsx
<StickIt title="Hello" align="center" valign="center" height={260} radius={36}>
  centered text
</StickIt>
```

### Image

```jsx
<StickIt title="Trip" image="/trip.jpg" imageHeight={140} radius={24}>
  the image stays inside the note and follows its roundness
</StickIt>

<StickIt title="Trip" image="/trip.jpg" imageMode="cover" textColor="#fff" height={260} valign="end">
  the image covers the whole note
</StickIt>
```

### Authentication card (or any form)

The card is a wrapper. Put any tags inside and they take on the card's look: `p`, `h1` to `h4`, `label`, `input`, `textarea`, `select`, `button`, `a`, `hr`, lists and images. Use as many or as few as you need.

```jsx
<StickIt as="form" title="Log in" width={340} fold={0} radius={18} onSubmit={handleSubmit}>
  <label>Email<input type="email" value={email} onChange={onEmail} /></label>
  <label>Password<input type="password" value={password} onChange={onPassword} /></label>
  <button type="submit">Log in</button>
  <p>New here? <a href="/signup">Sign up</a></p>
</StickIt>
```

The styling is scoped to each card and uses the card's text color, note color, border color and roundness. Your own `style` on a tag always wins, and a more specific selector (two classes, or `!important`) can override the rest. Set `themed={false}` to turn the automatic styling off. `StickIt.Field` and `StickIt.Button` still work if you prefer them.

## Playground

A live editor you can drop into any React app. Change every option in the browser, see the note update and copy the code.

```jsx
import StickItPlayground from "cozy-stickit/playground"

const Preview = () => <StickItPlayground />
```

Render it on a page of your own site (for example `/stickit`) so your users can try the note, the image card and the auth card before using them.

## Website

`site/` is a small website with the playground, usage examples and the props table.

```bash
npm install
npm run site:dev
npm run site:build
```

Deploy `site/dist` to any static host. On Render, use the build command `npm install && npm run site:build` and the publish directory `site/dist`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| title | string | none | Heading written on the tape |
| icon | node | none | Icon at the top of the note |
| children | node | none | Text (wrapped in a paragraph) or any elements |
| footer | node | none | Small content under the children |
| as | string or component | "div" | Root element, e.g. "form" |
| colors | string[] | 6 pastel colors | Palette the random color is picked from |
| color | string | random | Force one color |
| tilt | number | random | Force a rotation in degrees |
| width | number or string | 256 | Width of the note |
| height | number or string | auto | Fixed height, useful with `valign` |
| padding | number or string | "1.5rem" | Space inside the note |
| radius | number | 14 | Roundness of the corners |
| fold | number | 28 | Size of the folded corner, 0 for none |
| align | "start" or "center" or "end" | "start" | Horizontal alignment of the content |
| valign | "start" or "center" or "end" | "start" | Vertical alignment of the content |
| textColor | string | "#171717" | Text color |
| fontFamily | string | inherit | Font for the heading and text |
| stroke | string | "#000" | Border color |
| strokeWidth | number | 2.5 | Border thickness |
| roughness | number | 1.2 | How shaky the hand-drawn border is, 0 for clean |
| bowing | number | 1 | How much the border lines bow |
| seed | number | 7 | Keeps the hand-drawn shape the same between renders |
| border | string | "sketch" | `sketch`, `clean`, `dashed`, `dotted`, `double`, `scribble`, `stitched` or `none` |
| tapeStyle | string | "tape" | `tape`, `washi`, `dots`, `zigzag`, `pin` or `none`. The title sits on the tape styles and above the note for `pin` and `none` |
| tape | boolean | true | Set false to remove the tape or pin |
| tapeColor | string | depends on style | Color of the tape or pin |
| image | string | none | Image source |
| imageAlt | string | "" | Alt text for the image |
| imageMode | "inset" or "cover" | "inset" | `inset` keeps the image inside the note with rounded corners, `cover` fills the whole note |
| imageFit | "cover" or "contain" | "cover" | How an inset image fits its box |
| imageHeight | number or string | 140 | Height of an inset image |
| imageOverlay | string | rgba(0,0,0,0.3) | Tint over a `cover` image so text stays readable |
| shadow | boolean | true | Drop shadow |
| themed | boolean | true | Style the tags inside the note to match it. Set false to style them yourself |
| className, style | | | Extra class or style on the outer element |

Any other props (`onSubmit`, `id`, `aria-*`) go to the root element.

### StickIt.Field

An underlined input. Props: `label` and every normal input prop.

### StickIt.Button

A hand-drawn button. Props: `fill` (default "#171717"), `color` (text, default "#fff"), `full` (default true) and every normal button prop.
