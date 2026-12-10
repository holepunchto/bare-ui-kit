const binding = require('../binding')
const retain = require('./retain')
const UIKitScene = require('./scene')
const UIKitScreen = require('./screen')

module.exports = exports = class UIKitWindowScene extends UIKitScene {
  get screen() {
    return retain(this, '_screen', UIKitScreen, binding.windowSceneScreen(this._tag))
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitWindowScene }
    }
  }
}
