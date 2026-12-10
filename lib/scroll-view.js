const binding = require('../binding')
const scratch = require('./scratch')
const UIKitView = require('./view')

module.exports = exports = class UIKitScrollView extends UIKitView {
  // A scroll view does not report touches, so it has its own events instead of
  // those of a view.
  static _events = {
    didScroll: binding.SCROLL_VIEW_EVENT_DID_SCROLL
  }

  // `initWithFrame:`, or `init`, which is `initWithFrame:` with a zero frame.
  _init(...args) {
    const [x, y, width, height] = args.length === 0 ? [0, 0, 0, 0] : args

    return binding.scrollViewInit(x, y, width, height, this)
  }

  _ondidscroll() {
    this.emit('didScroll')
  }

  get contentSize() {
    return binding.scrollViewContentSize(this._tag)
  }

  set contentSize({ width, height }) {
    binding.scrollViewContentSize(this._tag, width, height)
  }

  get contentOffset() {
    return binding.scrollViewContentOffset(this._tag)
  }

  set contentOffset({ x, y }) {
    binding.scrollViewContentOffset(this._tag, x, y)
  }

  get contentInsetAdjustmentBehavior() {
    return binding.scrollViewContentInsetAdjustmentBehavior(this._tag)
  }

  set contentInsetAdjustmentBehavior(behavior) {
    binding.scrollViewContentInsetAdjustmentBehavior(this._tag, behavior)
  }

  get adjustedContentInset() {
    binding.scrollViewAdjustedContentInsetInto(this._tag, scratch.buffer, 0)

    return { top: scratch[0], left: scratch[1], bottom: scratch[2], right: scratch[3] }
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitScrollView }
    }
  }
}

exports.ContentInsetAdjustmentBehavior = {
  Automatic: binding.SCROLL_VIEW_CONTENT_INSET_ADJUSTMENT_BEHAVIOR_AUTOMATIC,
  ScrollableAxes: binding.SCROLL_VIEW_CONTENT_INSET_ADJUSTMENT_BEHAVIOR_SCROLLABLE_AXES,
  Never: binding.SCROLL_VIEW_CONTENT_INSET_ADJUSTMENT_BEHAVIOR_NEVER,
  Always: binding.SCROLL_VIEW_CONTENT_INSET_ADJUSTMENT_BEHAVIOR_ALWAYS
}
