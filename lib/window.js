const binding = require('../binding')
const { adopt } = require('./handle')
const retain = require('./retain')
const UIKitView = require('./view')
const UIKitWindowScene = require('./window-scene')
const UIKitViewController = require('./view-controller')

// Windows made key are kept here, because UIKit would otherwise be their only
// owner.
const key = new Set()

module.exports = exports = class UIKitWindow extends UIKitView {
  constructor(...args) {
    super(...args)

    this._rootViewController = null
    this._windowScene = null
  }

  // `initWithWindowScene:`.
  _init(windowScene) {
    return binding.windowInit(adopt(windowScene), this)
  }

  get rootViewController() {
    return retain(
      this,
      '_rootViewController',
      UIKitViewController,
      binding.windowRootViewController(this._tag)
    )
  }

  set rootViewController(viewController) {
    binding.windowRootViewController(this._tag, adopt(viewController))
    this._rootViewController = viewController
  }

  get windowScene() {
    return retain(this, '_windowScene', UIKitWindowScene, binding.windowWindowScene(this._tag))
  }

  set windowScene(windowScene) {
    binding.windowWindowScene(this._tag, adopt(windowScene))
    this._windowScene = windowScene
  }

  get keyWindow() {
    return binding.windowKeyWindow(this._tag)
  }

  makeKeyWindow() {
    binding.windowMakeKeyWindow(this._tag)
    key.add(this)
    return this
  }

  makeKeyAndVisible() {
    binding.windowMakeKeyAndVisible(this._tag)
    key.add(this)
    return this
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitWindow }
    }
  }
}
