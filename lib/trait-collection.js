const binding = require('../binding')
const { WRAP } = require('./wrap')
const registry = require('bare-foundation-registry')

module.exports = exports = class UIKitTraitCollection {
  constructor(...args) {
    if (args[0] !== WRAP) throw new TypeError('TraitCollection cannot be constructed')

    this._tag = args[1]

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  get userInterfaceStyle() {
    return binding.traitCollectionUserInterfaceStyle(this._tag)
  }

  get preferredContentSizeCategory() {
    return binding.traitCollectionPreferredContentSizeCategory(this._tag)
  }

  get displayScale() {
    return binding.traitCollectionDisplayScale(this._tag)
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitTraitCollection }
    }
  }
}
