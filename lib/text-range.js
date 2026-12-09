const binding = require('../binding')
const registry = require('bare-foundation-registry')
const wrap = require('./wrap')
const { WRAP } = wrap
const UIKitTextPosition = require('./text-position')

module.exports = exports = class UIKitTextRange {
  constructor(...args) {
    if (args[0] !== WRAP) throw new TypeError('TextRange cannot be constructed')

    this._tag = args[1]

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  get start() {
    return wrap(UIKitTextPosition, binding.textRangeStart(this._tag))
  }

  get end() {
    return wrap(UIKitTextPosition, binding.textRangeEnd(this._tag))
  }

  get empty() {
    return binding.textRangeEmpty(this._tag)
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitTextRange }
    }
  }
}
