const binding = require('../binding')
const { adopt } = require('./handle')
const wrap = require('./wrap')
const UIKitViewController = require('./view-controller')

module.exports = exports = class UIKitAlertController extends UIKitViewController {
  _init() {
    throw new TypeError('AlertController cannot be constructed')
  }

  static alertControllerWithTitle(title, message, preferredStyle) {
    return wrap(UIKitAlertController, binding.alertControllerInit(title, message, preferredStyle))
  }

  addAction(action) {
    binding.alertControllerAddAction(this._tag, adopt(action))
    return this
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitAlertController }
    }
  }
}

exports.Style = {
  ActionSheet: binding.ALERT_CONTROLLER_STYLE_ACTION_SHEET,
  Alert: binding.ALERT_CONTROLLER_STYLE_ALERT
}
