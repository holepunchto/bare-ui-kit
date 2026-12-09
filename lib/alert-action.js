const binding = require('../binding')
const registry = require('bare-foundation-registry')
const callback = require('./callback')
const wrap = require('./wrap')
const { WRAP } = wrap

module.exports = exports = class UIKitAlertAction {
  constructor(...args) {
    if (args[0] !== WRAP) throw new TypeError('AlertAction cannot be constructed')

    this._tag = args[1]

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  static actionWithTitle(title, style, handler) {
    return wrap(
      UIKitAlertAction,
      binding.alertActionInit(
        title,
        style,
        callback(handler, (action) => [wrap(UIKitAlertAction, action)])
      )
    )
  }

  get title() {
    return binding.alertActionTitle(this._tag)
  }

  get style() {
    return binding.alertActionStyle(this._tag)
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitAlertAction }
    }
  }
}

exports.Style = {
  Default: binding.ALERT_ACTION_STYLE_DEFAULT,
  Cancel: binding.ALERT_ACTION_STYLE_CANCEL,
  Destructive: binding.ALERT_ACTION_STYLE_DESTRUCTIVE
}
