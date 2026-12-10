const binding = require('../binding')
const registry = require('bare-foundation-registry')
const wrap = require('./wrap')
const { WRAP } = wrap
const UIKitTouch = require('./touch')

module.exports = exports = class UIKitEvent {
  constructor(...args) {
    if (args[0] !== WRAP) throw new TypeError('Event cannot be constructed')

    this._tag = args[1]

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  get type() {
    return binding.eventType(this._tag)
  }

  get timestamp() {
    return binding.eventTimestamp(this._tag)
  }

  get allTouches() {
    return binding.eventAllTouches(this._tag).map((tag) => wrap(UIKitTouch, tag))
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitEvent }
    }
  }
}

exports.Type = {
  Touches: binding.EVENT_TYPE_TOUCHES,
  Motion: binding.EVENT_TYPE_MOTION,
  RemoteControl: binding.EVENT_TYPE_REMOTE_CONTROL,
  Presses: binding.EVENT_TYPE_PRESSES
}
