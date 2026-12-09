const { test } = require('bare-tap')
const { AttributedString, MutableAttributedString } = require('bare-foundation')
const {
  AttributedStringKey,
  Color,
  Font,
  Image,
  Label,
  MutableParagraphStyle,
  Screen,
  TextAlignment
} = require('..')

test('creates a color', (t) => {
  t.deepStrictEqual(
    Color.colorWithRed(1, 0.5, 0, 0.25).getRed(),
    { red: 1, green: 0.5, blue: 0, alpha: 0.25 },
    'components'
  )

  t.equal(
    Color.colorWithRed(1, 0, 0, 1).colorWithAlphaComponent(0.75).getRed().alpha,
    0.75,
    'with alpha'
  )
})

test('returns the same system color', (t) => {
  t.ok(Color.systemRedColor === Color.systemRedColor)
})

test('returns the wrapper of an assigned color', (t) => {
  const label = new Label()
  const color = Color.colorWithRed(0, 0, 1, 1)

  label.textColor = color

  t.ok(label.textColor === color)
})

test('creates a font', (t) => {
  const font = Font.systemFontOfSize(13)

  t.equal(font.pointSize, 13, 'size')
  t.ok(font.ascender > 0, 'ascender')
  t.ok(font.descender < 0, 'descender')
  t.ok(font.lineHeight > 13, 'line height')

  t.equal(Font.boldSystemFontOfSize(20).pointSize, 20, 'bold')
  t.equal(Font.systemFontOfSize(20, Font.Weight.Bold).pointSize, 20, 'with a weight')
})

test('finds a font by name', (t) => {
  t.equal(Font.fontWithName('Helvetica', 12).familyName, 'Helvetica', 'found')
  t.equal(Font.fontWithName('No Such Font', 12), null, 'missing')
})

test('does not find a missing image', (t) => {
  t.equal(Image.imageNamed('no-such-image'), null, 'by name')
  t.equal(Image.imageWithContentsOfFile('/no/such/file.png'), null, 'by path')
})

test('describes the main screen', (t) => {
  const screen = Screen.mainScreen

  t.ok(screen.bounds.width > 0 && screen.bounds.height > 0, 'has a size')
  t.ok(screen.scale >= 1, 'scale')
  t.equal(screen.nativeBounds.width, screen.bounds.width * screen.nativeScale, 'native size')
})

test('reads the attributes of a character and the range they cover', (t) => {
  const red = Color.systemRedColor

  const string = new MutableAttributedString('Hello', {
    [AttributedStringKey.ForegroundColor]: red
  })

  string.appendAttributedString(new MutableAttributedString(' world'))

  const { result, effectiveRange } = string.attributesAtIndexEffectiveRange(2)

  t.ok(result[AttributedStringKey.ForegroundColor] === red, 'attributes')
  t.deepStrictEqual(effectiveRange, { location: 0, length: 5 }, 'range')
})

test('keeps a paragraph style in an attributed string', (t) => {
  const style = new MutableParagraphStyle()

  style.alignment = TextAlignment.Center

  const string = new AttributedString('Hello', { [AttributedStringKey.ParagraphStyle]: style })

  const { result } = string.attributesAtIndexEffectiveRange(0)

  t.equal(result[AttributedStringKey.ParagraphStyle].alignment, TextAlignment.Center)
})
