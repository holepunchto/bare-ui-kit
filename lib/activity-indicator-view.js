const binding = require('../binding')
const { adopt } = require('./handle')
const wrap = require('./wrap')
const UIKitColor = require('./color')
const UIKitView = require('./view')

module.exports = exports = class UIKitActivityIndicatorView extends UIKitView {
  // `initWithFrame:`, or `init`, which is `initWithFrame:` with a zero frame.
  _init(...args) {
    const [x, y, width, height] = args.length === 0 ? [0, 0, 0, 0] : args

    return binding.activityIndicatorViewInit(x, y, width, height)
  }

  get activityIndicatorViewStyle() {
    return binding.activityIndicatorViewStyle(this._tag)
  }

  set activityIndicatorViewStyle(value) {
    binding.activityIndicatorViewStyle(this._tag, value)
  }

  get color() {
    return wrap(UIKitColor, binding.activityIndicatorViewColor(this._tag))
  }

  set color(value) {
    binding.activityIndicatorViewColor(this._tag, value === null ? null : adopt(value))
  }

  get hidesWhenStopped() {
    return binding.activityIndicatorViewHidesWhenStopped(this._tag)
  }

  set hidesWhenStopped(value) {
    binding.activityIndicatorViewHidesWhenStopped(this._tag, value)
  }

  get animating() {
    return binding.activityIndicatorViewAnimating(this._tag)
  }

  startAnimating() {
    binding.activityIndicatorViewStartAnimating(this._tag)
    return this
  }

  stopAnimating() {
    binding.activityIndicatorViewStopAnimating(this._tag)
    return this
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitActivityIndicatorView }
    }
  }
}

exports.Style = {
  Medium: binding.ACTIVITY_INDICATOR_VIEW_STYLE_MEDIUM,
  Large: binding.ACTIVITY_INDICATOR_VIEW_STYLE_LARGE
}
