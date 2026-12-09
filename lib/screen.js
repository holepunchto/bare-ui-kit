const binding = require('../binding')
const registry = require('bare-foundation-registry')
const scratch = require('./scratch')
const wrap = require('./wrap')
const { WRAP } = wrap

module.exports = exports = class UIKitScreen {
  constructor(...args) {
    if (args[0] !== WRAP) throw new TypeError('Screen cannot be constructed')

    this._tag = args[1]

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  static get mainScreen() {
    return wrap(UIKitScreen, binding.screenMainScreen())
  }

  get bounds() {
    binding.screenBoundsInto(this._tag, scratch.buffer, 0)

    return { x: scratch[0], y: scratch[1], width: scratch[2], height: scratch[3] }
  }

  get nativeBounds() {
    binding.screenNativeBoundsInto(this._tag, scratch.buffer, 0)

    return { x: scratch[0], y: scratch[1], width: scratch[2], height: scratch[3] }
  }

  get scale() {
    return binding.screenScale(this._tag)
  }

  get nativeScale() {
    return binding.screenNativeScale(this._tag)
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitScreen }
    }
  }
}
