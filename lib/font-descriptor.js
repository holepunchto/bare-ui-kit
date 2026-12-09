const binding = require('../binding')
const registry = require('bare-foundation-registry')
const wrap = require('./wrap')
const { WRAP } = wrap

module.exports = exports = class UIKitFontDescriptor {
  constructor(...args) {
    if (args[0] !== WRAP) throw new TypeError('FontDescriptor cannot be constructed')

    this._tag = args[1]

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  get symbolicTraits() {
    return binding.fontDescriptorSymbolicTraits(this._tag)
  }

  fontDescriptorWithSymbolicTraits(traits) {
    return wrap(UIKitFontDescriptor, binding.fontDescriptorWithSymbolicTraits(this._tag, traits))
  }

  fontDescriptorWithFamily(family) {
    return wrap(UIKitFontDescriptor, binding.fontDescriptorWithFamily(this._tag, family))
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitFontDescriptor }
    }
  }
}

exports.SymbolicTraits = {
  TraitItalic: binding.FONT_DESCRIPTOR_TRAIT_ITALIC,
  TraitBold: binding.FONT_DESCRIPTOR_TRAIT_BOLD,
  TraitExpanded: binding.FONT_DESCRIPTOR_TRAIT_EXPANDED,
  TraitCondensed: binding.FONT_DESCRIPTOR_TRAIT_CONDENSED,
  TraitMonoSpace: binding.FONT_DESCRIPTOR_TRAIT_MONO_SPACE
}
