const EventEmitter = require('bare-events')
const binding = require('../binding')
const registry = require('bare-foundation-registry')
const { adopt } = require('./handle')
const scratch = require('./scratch')
const observe = require('./events')
const wrap = require('./wrap')
const { WRAP } = wrap
const UIKitColor = require('./color')
const UIKitEvent = require('./event')
const UIKitTouch = require('./touch')
const UIKitTraitChangeRegistration = require('./trait-change-registration')
const UIKitTraitCollection = require('./trait-collection')
const CoreAnimationLayer = require('bare-core-animation/layer')

const EVENTS = {
  [binding.VIEW_EVENT_TOUCHES_BEGAN]: 'touchesBegan',
  [binding.VIEW_EVENT_TOUCHES_MOVED]: 'touchesMoved',
  [binding.VIEW_EVENT_TOUCHES_ENDED]: 'touchesEnded',
  [binding.VIEW_EVENT_TOUCHES_CANCELLED]: 'touchesCancelled'
}

// The wrapper the superview already has. None is made, because it would be
// garbage straight away.
function holder(tag) {
  const superview = binding.viewSuperview(tag)

  if (superview === null) return null

  return binding.wrapper(superview) || null
}

module.exports = exports = class UIKitView extends EventEmitter {
  constructor(...args) {
    super()

    const tag = args[0] === WRAP ? args[1] : null

    this._tag = tag === null ? this._init(...args) : tag
    this._retained = new Set()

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

  // `initWithFrame:`, or `init`, which is `initWithFrame:` with a zero frame.
  _init(...args) {
    const [x, y, width, height] = args.length === 0 ? [0, 0, 0, 0] : args

    return binding.viewInit(x, y, width, height, this)
  }

  get frame() {
    binding.viewFrameInto(this._tag, scratch.buffer, 0)

    return { x: scratch[0], y: scratch[1], width: scratch[2], height: scratch[3] }
  }

  set frame(frame) {
    const { x, y, width, height } = frame

    binding.viewFrame(this._tag, x, y, width, height)
  }

  get bounds() {
    binding.viewBoundsInto(this._tag, scratch.buffer, 0)

    return { x: scratch[0], y: scratch[1], width: scratch[2], height: scratch[3] }
  }

  set bounds(bounds) {
    const { x, y, width, height } = bounds

    binding.viewBounds(this._tag, x, y, width, height)
  }

  get hidden() {
    return binding.viewHidden(this._tag)
  }

  set hidden(hidden) {
    binding.viewHidden(this._tag, hidden)
  }

  get alpha() {
    return binding.viewAlpha(this._tag)
  }

  set alpha(alpha) {
    binding.viewAlpha(this._tag, alpha)
  }

  get contentMode() {
    return binding.viewContentMode(this._tag)
  }

  set contentMode(contentMode) {
    binding.viewContentMode(this._tag, contentMode)
  }

  get clipsToBounds() {
    return binding.viewClipsToBounds(this._tag)
  }

  set clipsToBounds(clipsToBounds) {
    binding.viewClipsToBounds(this._tag, clipsToBounds)
  }

  get userInteractionEnabled() {
    return binding.viewUserInteractionEnabled(this._tag)
  }

  set userInteractionEnabled(userInteractionEnabled) {
    binding.viewUserInteractionEnabled(this._tag, userInteractionEnabled)
  }

  get backgroundColor() {
    return wrap(UIKitColor, binding.viewBackgroundColor(this._tag))
  }

  set backgroundColor(backgroundColor) {
    binding.viewBackgroundColor(this._tag, adopt(backgroundColor))
  }

  get tintColor() {
    return wrap(UIKitColor, binding.viewTintColor(this._tag))
  }

  set tintColor(tintColor) {
    binding.viewTintColor(this._tag, adopt(tintColor))
  }

  get safeAreaInsets() {
    binding.viewSafeAreaInsetsInto(this._tag, scratch.buffer, 0)

    return { top: scratch[0], left: scratch[1], bottom: scratch[2], right: scratch[3] }
  }

  get layer() {
    return registry.wrap(binding, binding.viewLayer(this._tag), CoreAnimationLayer)
  }

  get superview() {
    return wrap(UIKitView, binding.viewSuperview(this._tag))
  }

  get window() {
    // Required here, not at the top, because both are subclasses of this class.
    const UIKitWindow = require('./window')

    return wrap(UIKitWindow, binding.viewWindow(this._tag))
  }

  get subviews() {
    return binding.viewSubviews(this._tag).map((tag) => wrap(UIKitView, tag))
  }

  // Holding the wrapper keeps its listeners alive. Only one of our views should
  // hold it, so the previous superview lets go. UIKit detaches the native view
  // itself.
  _attach(view) {
    const tag = adopt(view)
    const superview = holder(tag)

    if (superview !== null) superview._retained.delete(view)

    this._retained.add(view)

    return tag
  }

  addSubview(view) {
    binding.viewAddSubview(this._tag, this._attach(view))
    return this
  }

  insertSubviewAtIndex(view, index) {
    binding.viewInsertSubviewAtIndex(this._tag, this._attach(view), index)
    return this
  }

  insertSubviewBelowSubview(view, sibling) {
    binding.viewInsertSubviewBelowSubview(this._tag, this._attach(view), adopt(sibling))
    return this
  }

  insertSubviewAboveSubview(view, sibling) {
    binding.viewInsertSubviewAboveSubview(this._tag, this._attach(view), adopt(sibling))
    return this
  }

  removeFromSuperview() {
    const superview = holder(this._tag)

    if (superview !== null) superview._retained.delete(this)

    binding.viewRemoveFromSuperview(this._tag)

    return this
  }

  setNeedsLayout() {
    binding.viewSetNeedsLayout(this._tag)
    return this
  }

  setNeedsDisplay() {
    binding.viewSetNeedsDisplay(this._tag)
    return this
  }

  endEditing(force) {
    return binding.viewEndEditing(this._tag, force)
  }

  convertPointToView(x, y, view) {
    return binding.viewConvertPointToView(this._tag, x, y, adopt(view))
  }

  convertPointFromView(x, y, view) {
    return binding.viewConvertPointFromView(this._tag, x, y, adopt(view))
  }

  sizeThatFits(width, height) {
    binding.viewSizeThatFitsInto(this._tag, width, height, scratch.buffer, 0)

    return { width: scratch[0], height: scratch[1] }
  }

  becomeFirstResponder() {
    return binding.viewBecomeFirstResponder(this._tag)
  }

  resignFirstResponder() {
    return binding.viewResignFirstResponder(this._tag)
  }

  get isFirstResponder() {
    return binding.viewIsFirstResponder(this._tag)
  }

  sizeToFit() {
    binding.viewSizeToFit(this._tag)
    return this
  }

  get overrideUserInterfaceStyle() {
    return binding.viewOverrideUserInterfaceStyle(this._tag)
  }

  set overrideUserInterfaceStyle(style) {
    binding.viewOverrideUserInterfaceStyle(this._tag, style)
  }

  get traitCollection() {
    return wrap(UIKitTraitCollection, binding.viewTraitCollection(this._tag))
  }

  // `registerForTraitChanges:withHandler:`. A trait is named by its class, such
  // as `'UITraitUserInterfaceStyle'`.
  registerForTraitChangesWithHandler(traits, handler) {
    const tag = binding.viewRegisterForTraitChanges(this._tag, traits, (environment, previous) => {
      handler(wrap(UIKitView, environment), wrap(UIKitTraitCollection, previous))
    })

    return wrap(UIKitTraitChangeRegistration, tag)
  }

  unregisterForTraitChanges(registration) {
    binding.viewUnregisterForTraitChanges(this._tag, adopt(registration))
    return this
  }

  _ontouches(type, touches, event) {
    const name = EVENTS[type]

    if (name === undefined) return

    this.emit(
      name,
      touches.map((tag) => wrap(UIKitTouch, tag)),
      wrap(UIKitEvent, event)
    )
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitView }
    }
  }
}

// The same bits as the map above, by event name.
exports._events = {}

for (const bit in EVENTS) exports._events[EVENTS[bit]] = Number(bit)

exports.ContentMode = {
  ScaleToFill: binding.VIEW_CONTENT_MODE_SCALE_TO_FILL,
  ScaleAspectFit: binding.VIEW_CONTENT_MODE_SCALE_ASPECT_FIT,
  ScaleAspectFill: binding.VIEW_CONTENT_MODE_SCALE_ASPECT_FILL,
  Redraw: binding.VIEW_CONTENT_MODE_REDRAW,
  Center: binding.VIEW_CONTENT_MODE_CENTER,
  Top: binding.VIEW_CONTENT_MODE_TOP,
  Bottom: binding.VIEW_CONTENT_MODE_BOTTOM,
  Left: binding.VIEW_CONTENT_MODE_LEFT,
  Right: binding.VIEW_CONTENT_MODE_RIGHT,
  TopLeft: binding.VIEW_CONTENT_MODE_TOP_LEFT,
  TopRight: binding.VIEW_CONTENT_MODE_TOP_RIGHT,
  BottomLeft: binding.VIEW_CONTENT_MODE_BOTTOM_LEFT,
  BottomRight: binding.VIEW_CONTENT_MODE_BOTTOM_RIGHT
}
