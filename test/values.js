const { test } = require('bare-tap')
const { AttributedString, MutableAttributedString } = require('bare-foundation')
const CoreAnimationLayer = require('bare-core-animation/layer')
const CoreGraphicsColor = require('bare-core-graphics/color')
const CoreGraphicsPath = require('bare-core-graphics/path')
const {
  AttributedStringKey,
  BezierPath,
  Color,
  Font,
  Image,
  Label,
  MutableParagraphStyle,
  Screen,
  TextAlignment,
  View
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

test('a bezier path converts to and from a Core Graphics path', (t) => {
  const path = new BezierPath().moveToPoint(1, 2).addLineToPoint(4, 6)

  t.deepStrictEqual(path.CGPath.getBoundingBox(), { x: 1, y: 2, width: 3, height: 4 })

  const other = new BezierPath()
  other.CGPath = CoreGraphicsPath.createWithRect(5, 6, 7, 8, null)

  t.deepStrictEqual(other.CGPath.getBoundingBox(), { x: 5, y: 6, width: 7, height: 8 })

  t.throws(() => {
    other.CGPath = path
  }, TypeError)
})

test('a view is backed by its own Core Animation layer', (t) => {
  const view = new View()

  t.ok(view.layer instanceof CoreAnimationLayer)

  view.frame = { x: 0, y: 0, width: 30, height: 40 }

  t.deepStrictEqual(view.layer.bounds, { x: 0, y: 0, width: 30, height: 40 }, 'bounds')

  view.layer.cornerRadius = 8

  t.equal(view.layer.cornerRadius, 8, 'through a fresh wrapper')

  view.layer.backgroundColor = Color.systemRedColor.CGColor

  const { red, green, blue, alpha } = Color.systemRedColor.getRed()

  t.deepStrictEqual(view.layer.backgroundColor.getComponents(), [red, green, blue, alpha], 'color')
})

test('a color converts to and from a Core Graphics color', (t) => {
  const { red, green, blue, alpha } = Color.systemRedColor.getRed()

  t.deepStrictEqual(Color.systemRedColor.CGColor.getComponents(), [red, green, blue, alpha])

  t.deepStrictEqual(
    Color.colorWithCGColor(CoreGraphicsColor.createSRGB(1, 0.5, 0, 0.25)).getRed(),
    { red: 1, green: 0.5, blue: 0, alpha: 0.25 }
  )

  t.throws(
    () => Color.colorWithCGColor(CoreGraphicsPath.createWithRect(0, 0, 1, 1, null)),
    TypeError
  )
})

test('throws for an argument of the wrong type', (t) => {
  t.throws(() => new BezierPath().moveToPoint('a', 0), TypeError, 'number')

  t.throws(
    () => {
      new Label().text = 5
    },
    TypeError,
    'nullable string'
  )

  t.throws(() => Image.imageNamed(null), TypeError, 'null for a string')

  t.throws(
    () => {
      new Label().text = undefined
    },
    TypeError,
    'undefined for a nullable string'
  )

  t.throws(() => new View().addSubview(undefined), TypeError, 'undefined for an object')
})

test('keeps a string with an unpaired surrogate', (t) => {
  const label = new Label()

  label.text = 'a\ud800b'

  t.equal(label.text, 'a\ud800b')
})
