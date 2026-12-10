const binding = require('../binding')
const registry = require('bare-foundation-registry')
const { WRAP } = require('./wrap')

module.exports = exports = class UIKitScene {
  constructor(...args) {
    if (args[0] !== WRAP) throw new TypeError('Scene cannot be constructed')

    this._tag = args[1]

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  get activationState() {
    return binding.sceneActivationState(this._tag)
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitScene }
    }
  }
}

exports.ActivationState = {
  Unattached: binding.SCENE_ACTIVATION_STATE_UNATTACHED,
  ForegroundActive: binding.SCENE_ACTIVATION_STATE_FOREGROUND_ACTIVE,
  ForegroundInactive: binding.SCENE_ACTIVATION_STATE_FOREGROUND_INACTIVE,
  Background: binding.SCENE_ACTIVATION_STATE_BACKGROUND
}
