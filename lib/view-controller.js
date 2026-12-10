const EventEmitter = require('bare-events')
const binding = require('../binding')
const wrap = require('./wrap')
const { WRAP } = wrap
const registry = require('bare-foundation-registry')
const { adopt } = require('./handle')
const observe = require('./events')
const retain = require('./retain')
const UIKitView = require('./view')

module.exports = exports = class UIKitViewController extends EventEmitter {
  constructor(...args) {
    super()

    const tag = args[0] === WRAP ? args[1] : null

    this._tag = tag === null ? this._init(...args) : tag
    this._view = null

    this._token = binding.claim(this._tag, this)

    observe(this)
  }

  _newListener(name) {
    observe.added(this, name)
  }

  _removeListener(name) {
    observe.removed(this, name)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  _init() {
    return binding.viewControllerInit(this)
  }

  get view() {
    return retain(this, '_view', UIKitView, binding.viewControllerView(this._tag))
  }

  set view(view) {
    binding.viewControllerView(this._tag, adopt(view))
    this._view = view
  }

  get presentedViewController() {
    return wrap(UIKitViewController, binding.viewControllerPresentedViewController(this._tag))
  }

  presentViewController(viewControllerToPresent, animated) {
    const { promise, resolve } = Promise.withResolvers()
    binding.viewControllerPresent(this._tag, adopt(viewControllerToPresent), animated, resolve)
    return promise
  }

  dismissViewControllerAnimated(animated) {
    const { promise, resolve } = Promise.withResolvers()
    binding.viewControllerDismiss(this._tag, animated, resolve)
    return promise
  }

  _ondidlayoutsubviews() {
    this.emit('viewDidLayoutSubviews')
  }

  _onsafeareainsetsdidchange() {
    this.emit('viewSafeAreaInsetsDidChange')
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitViewController }
    }
  }
}

exports._events = {
  viewDidLayoutSubviews: binding.VIEW_CONTROLLER_EVENT_DID_LAYOUT_SUBVIEWS,
  viewSafeAreaInsetsDidChange: binding.VIEW_CONTROLLER_EVENT_SAFE_AREA_INSETS_DID_CHANGE
}
