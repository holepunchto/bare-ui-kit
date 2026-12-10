const registry = require('bare-foundation-registry')
const binding = require('../binding')
const { adopt } = require('./handle')
const wrap = require('./wrap')
const FoundationAttributedString = require('bare-foundation/attributed-string')
const UIKitColor = require('./color')
const UIKitFont = require('./font')
const UIKitView = require('./view')

module.exports = exports = class UIKitLabel extends UIKitView {
  // `initWithFrame:`, or `init`, which is `initWithFrame:` with a zero frame.
  _init(...args) {
    const [x, y, width, height] = args.length === 0 ? [0, 0, 0, 0] : args

    return binding.labelInit(x, y, width, height)
  }

  get text() {
    return binding.labelText(this._tag)
  }

  set text(text) {
    binding.labelText(this._tag, text)
  }

  get attributedText() {
    return registry.wrap(
      binding,
      binding.labelAttributedText(this._tag),
      FoundationAttributedString
    )
  }

  set attributedText(value) {
    binding.labelAttributedText(this._tag, adopt(value))
  }

  get font() {
    return wrap(UIKitFont, binding.labelFont(this._tag))
  }

  set font(font) {
    binding.labelFont(this._tag, adopt(font))
  }

  get textColor() {
    return wrap(UIKitColor, binding.labelTextColor(this._tag))
  }

  set textColor(textColor) {
    binding.labelTextColor(this._tag, adopt(textColor))
  }

  get textAlignment() {
    return binding.labelTextAlignment(this._tag)
  }

  set textAlignment(textAlignment) {
    binding.labelTextAlignment(this._tag, textAlignment)
  }

  get numberOfLines() {
    return binding.labelNumberOfLines(this._tag)
  }

  set numberOfLines(numberOfLines) {
    binding.labelNumberOfLines(this._tag, numberOfLines)
  }

  get lineBreakMode() {
    return binding.labelLineBreakMode(this._tag)
  }

  set lineBreakMode(lineBreakMode) {
    binding.labelLineBreakMode(this._tag, lineBreakMode)
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitLabel }
    }
  }
}
