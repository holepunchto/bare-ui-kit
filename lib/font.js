const binding = require('../binding')
const registry = require('bare-foundation-registry')
const { adopt } = require('./handle')
const wrap = require('./wrap')
const { WRAP } = wrap
const UIKitFontDescriptor = require('./font-descriptor')

module.exports = exports = class UIKitFont {
  constructor(...args) {
    if (args[0] !== WRAP) throw new TypeError('Font cannot be constructed')

    this._tag = args[1]

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  // `systemFontOfSize:` and `systemFontOfSize:weight:`.
  static systemFontOfSize(...args) {
    return wrap(UIKitFont, binding.fontSystemFont(...args))
  }

  static boldSystemFontOfSize(size) {
    return wrap(UIKitFont, binding.fontBoldSystemFont(size))
  }

  static monospacedSystemFontOfSize(size, weight) {
    return wrap(UIKitFont, binding.fontMonospacedSystemFont(size, weight))
  }

  static fontWithName(name, size) {
    return wrap(UIKitFont, binding.fontWithName(name, size))
  }

  static fontWithDescriptor(descriptor, size) {
    return wrap(UIKitFont, binding.fontWithDescriptor(adopt(descriptor), size))
  }

  get fontDescriptor() {
    return wrap(UIKitFontDescriptor, binding.fontFontDescriptor(this._tag))
  }

  get fontName() {
    return binding.fontFontName(this._tag)
  }

  get familyName() {
    return binding.fontFamilyName(this._tag)
  }

  get pointSize() {
    return binding.fontPointSize(this._tag)
  }

  get ascender() {
    return binding.fontAscender(this._tag)
  }

  get descender() {
    return binding.fontDescender(this._tag)
  }

  get capHeight() {
    return binding.fontCapHeight(this._tag)
  }

  get xHeight() {
    return binding.fontXHeight(this._tag)
  }

  get leading() {
    return binding.fontLeading(this._tag)
  }

  get lineHeight() {
    return binding.fontLineHeight(this._tag)
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitFont }
    }
  }
}

exports.Weight = {
  UltraLight: binding.FONT_WEIGHT_ULTRA_LIGHT,
  Thin: binding.FONT_WEIGHT_THIN,
  Light: binding.FONT_WEIGHT_LIGHT,
  Regular: binding.FONT_WEIGHT_REGULAR,
  Medium: binding.FONT_WEIGHT_MEDIUM,
  Semibold: binding.FONT_WEIGHT_SEMIBOLD,
  Bold: binding.FONT_WEIGHT_BOLD,
  Heavy: binding.FONT_WEIGHT_HEAVY,
  Black: binding.FONT_WEIGHT_BLACK
}

exports.TextStyle = {
  LargeTitle: binding.FONT_TEXT_STYLE_LARGE_TITLE,
  Title1: binding.FONT_TEXT_STYLE_TITLE1,
  Title2: binding.FONT_TEXT_STYLE_TITLE2,
  Title3: binding.FONT_TEXT_STYLE_TITLE3,
  Headline: binding.FONT_TEXT_STYLE_HEADLINE,
  Subheadline: binding.FONT_TEXT_STYLE_SUBHEADLINE,
  Body: binding.FONT_TEXT_STYLE_BODY,
  Callout: binding.FONT_TEXT_STYLE_CALLOUT,
  Footnote: binding.FONT_TEXT_STYLE_FOOTNOTE,
  Caption1: binding.FONT_TEXT_STYLE_CAPTION1,
  Caption2: binding.FONT_TEXT_STYLE_CAPTION2
}
