const binding = require('../binding')
const registry = require('bare-foundation-registry')
const wrap = require('./wrap')
const { WRAP } = wrap
const UIKitScene = require('./scene')
const UIKitWindowScene = require('./window-scene')

module.exports = exports = class UIKitApplication {
  constructor(...args) {
    if (args[0] !== WRAP) {
      throw new TypeError('Application cannot be constructed')
    }

    this._tag = args[1]

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  static get sharedApplication() {
    return wrap(UIKitApplication, binding.applicationSharedApplication())
  }

  // A scene is wrapped as the class it is, so that a window scene has its
  // screen.
  get connectedScenes() {
    return binding
      .applicationConnectedScenes(this._tag)
      .map((tag) => wrap(binding.sceneIsWindowScene(tag) ? UIKitWindowScene : UIKitScene, tag))
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitApplication }
    }
  }
}
