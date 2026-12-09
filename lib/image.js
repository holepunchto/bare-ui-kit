const binding = require('../binding')
const registry = require('bare-foundation-registry')
const scratch = require('./scratch')
const wrap = require('./wrap')
const { WRAP } = wrap

module.exports = exports = class UIKitImage {
  constructor(...args) {
    if (args[0] !== WRAP) throw new TypeError('Image cannot be constructed')

    this._tag = args[1]

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  static imageWithContentsOfFile(path) {
    return wrap(UIKitImage, binding.imageWithContentsOfFile(path))
  }

  static imageNamed(name) {
    return wrap(UIKitImage, binding.imageNamed(name))
  }

  get size() {
    binding.imageSizeInto(this._tag, scratch.buffer, 0)

    return { width: scratch[0], height: scratch[1] }
  }

  get scale() {
    return binding.imageScale(this._tag)
  }

  get renderingMode() {
    return binding.imageRenderingMode(this._tag)
  }

  imageWithRenderingMode(renderingMode) {
    return wrap(UIKitImage, binding.imageWithRenderingMode(this._tag, renderingMode))
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitImage }
    }
  }
}

exports.RenderingMode = {
  Automatic: binding.IMAGE_RENDERING_MODE_AUTOMATIC,
  AlwaysOriginal: binding.IMAGE_RENDERING_MODE_ALWAYS_ORIGINAL,
  AlwaysTemplate: binding.IMAGE_RENDERING_MODE_ALWAYS_TEMPLATE
}
