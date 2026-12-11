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

### Authentication card

```jsx
<StickIt
  as="form"
  title="Log in"
  width={340}
  fold={0}
  radius={18}
  roughness={1.8}
  bowing={2}
  onSubmit={handleSubmit}
  footer={<span>New here? <a href="/signup">Sign up</a></span>}
>
  <StickIt.Field label="Email" type="email" value={email} onChange={onEmail} />
  <StickIt.Field label="Password" type="password" value={password} onChange={onPassword} />
  <StickIt.Button type="submit">Log in</StickIt.Button>
</StickIt>
```

Children can be any element, so it also works as a modal, a profile card or a form.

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
| tape | boolean | true | Show the tape when `title` is set |
| tapeColor | string | translucent blue | Tape color |
| image | string | none | Image source |
| imageAlt | string | "" | Alt text for the image |
| imageMode | "inset" or "cover" | "inset" | `inset` keeps the image inside the note with rounded corners, `cover` fills the whole note |
| imageFit | "cover" or "contain" | "cover" | How an inset image fits its box |
| imageHeight | number or string | 140 | Height of an inset image |
| imageOverlay | string | rgba(0,0,0,0.3) | Tint over a `cover` image so text stays readable |
| shadow | boolean | true | Drop shadow |
| className, style | | | Extra class or style on the outer element |

Any other props (`onSubmit`, `id`, `aria-*`) go to the root element.

### StickIt.Field

An underlined input. Props: `label` and every normal input prop.

### StickIt.Button

A hand-drawn button. Props: `fill` (default "#171717"), `color` (text, default "#fff"), `full` (default true) and every normal button prop.
