const binding = require('../binding')
const registry = require('bare-foundation-registry')
const { adopt } = require('./handle')
const wrap = require('./wrap')
const { WRAP } = wrap

module.exports = exports = class UIKitTouch {
  constructor(...args) {
    if (args[0] !== WRAP) throw new TypeError('Touch cannot be constructed')

    this._tag = args[1]

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  get phase() {
    return binding.touchPhase(this._tag)
  }

  get tapCount() {
    return binding.touchTapCount(this._tag)
  }

  get timestamp() {
    return binding.touchTimestamp(this._tag)
  }

  get type() {
    return binding.touchType(this._tag)
  }

  get view() {
    return wrap(require('./view'), binding.touchView(this._tag))
  }

  get window() {
    return wrap(require('./window'), binding.touchWindow(this._tag))
  }

  locationInView(view) {
    return binding.touchLocationInView(this._tag, adopt(view))
  }

  previousLocationInView(view) {
    return binding.touchPreviousLocationInView(this._tag, adopt(view))
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitTouch }
    }
  }
}

exports.Phase = {
  Began: binding.TOUCH_PHASE_BEGAN,
  Moved: binding.TOUCH_PHASE_MOVED,
  Stationary: binding.TOUCH_PHASE_STATIONARY,
  Ended: binding.TOUCH_PHASE_ENDED,
  Cancelled: binding.TOUCH_PHASE_CANCELLED
}

exports.Type = {
  Direct: binding.TOUCH_TYPE_DIRECT,
  Indirect: binding.TOUCH_TYPE_INDIRECT,
  Pencil: binding.TOUCH_TYPE_PENCIL,
  IndirectPointer: binding.TOUCH_TYPE_INDIRECT_POINTER
}
