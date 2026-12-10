const binding = require('../binding')
const { WRAP } = require('./wrap')
const registry = require('bare-foundation-registry')

module.exports = exports = class UIKitParagraphStyle {
  constructor(...args) {
    const tag = args[0] === WRAP ? args[1] : null

    this._tag = tag === null ? this._init(...args) : tag

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  _init() {
    return binding.paragraphStyleInit(false)
  }

  get alignment() {
    return binding.paragraphStyleAlignment(this._tag)
  }

  get lineBreakMode() {
    return binding.paragraphStyleLineBreakMode(this._tag)
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitParagraphStyle }
    }
  }
}
