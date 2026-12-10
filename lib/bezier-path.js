const binding = require('../binding')
const { WRAP } = require('./wrap')
const registry = require('bare-foundation-registry')
const CoreGraphicsPath = require('bare-core-graphics/path')
const { adopt } = require('./handle')

module.exports = exports = class UIKitBezierPath {
  constructor(...args) {
    const tag = args[0] === WRAP ? args[1] : null

    this._tag = tag === null ? this._init(...args) : tag

    this._token = binding.claim(this._tag, this)
  }

  get [registry.tag]() {
    return this._tag
  }

  get [registry.handle]() {
    return binding.handle(this._tag)
  }

  _init() {
    return binding.bezierPathInit()
  }

  get CGPath() {
    return registry.wrap(binding, binding.bezierPathCGPath(this._tag), CoreGraphicsPath)
  }

  set CGPath(path) {
    binding.bezierPathCGPath(this._tag, adopt(path))
  }

  moveToPoint(x, y) {
    binding.bezierPathMoveTo(this._tag, x, y)
    return this
  }

  addLineToPoint(x, y) {
    binding.bezierPathLineTo(this._tag, x, y)
    return this
  }

  // `addCurveToPoint:controlPoint1:controlPoint2:`.
  addCurveToPoint(x, y, x1, y1, x2, y2) {
    binding.bezierPathCurveTo(this._tag, x, y, x1, y1, x2, y2)
    return this
  }

  // `addArcWithCenter:radius:startAngle:endAngle:clockwise:`.
  addArcWithCenter(x, y, radius, startAngle, endAngle, clockwise) {
    binding.bezierPathAddArc(this._tag, x, y, radius, startAngle, endAngle, clockwise)
    return this
  }

  closePath() {
    binding.bezierPathClose(this._tag)
    return this
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitBezierPath }
    }
  }
}
