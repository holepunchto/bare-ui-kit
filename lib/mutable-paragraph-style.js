const binding = require('../binding')
const UIKitParagraphStyle = require('./paragraph-style')

module.exports = class UIKitMutableParagraphStyle extends UIKitParagraphStyle {
  _init() {
    return binding.paragraphStyleInit(true)
  }

  get alignment() {
    return binding.paragraphStyleAlignment(this._tag)
  }

  set alignment(value) {
    binding.paragraphStyleAlignment(this._tag, value)
  }

  get lineBreakMode() {
    return binding.paragraphStyleLineBreakMode(this._tag)
  }

  set lineBreakMode(value) {
    binding.paragraphStyleLineBreakMode(this._tag, value)
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitMutableParagraphStyle }
    }
  }
}
