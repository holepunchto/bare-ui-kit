const binding = require('../binding')
const registry = require('bare-foundation-registry')
const wrap = require('./wrap')
const { WRAP } = wrap
const UIKitFont = require('./font')

module.exports = exports = class UIKitFontMetrics {
  constructor(...args) {
    if (args[0] !== WRAP) throw new TypeError('FontMetrics cannot be constructed')

    this._tag = args[1]

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  static get defaultMetrics() {
    return wrap(UIKitFontMetrics, binding.fontMetricsDefaultMetrics())
  }

  static metricsForTextStyle(textStyle) {
    return wrap(UIKitFontMetrics, binding.fontMetricsForTextStyle(textStyle))
  }

  scaledValueForValue(value) {
    return binding.fontMetricsScaledValueForValue(this._tag, value)
  }

  scaledFontForFont(font) {
    return wrap(UIKitFont, binding.fontMetricsScaledFontForFont(this._tag, font._tag))
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitFontMetrics }
    }
  }
}
