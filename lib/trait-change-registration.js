const binding = require('../binding')
const { WRAP } = require('./wrap')
const registry = require('bare-foundation-registry')

module.exports = exports = class UIKitTraitChangeRegistration {
  constructor(...args) {
    if (args[0] !== WRAP) throw new TypeError('TraitChangeRegistration cannot be constructed')

    this._tag = args[1]

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitTraitChangeRegistration }
    }
  }
}
