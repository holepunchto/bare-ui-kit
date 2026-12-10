import { tag, handle, Handle, Wrapper } from 'bare-foundation-registry'
import CoreGraphicsPath = require('bare-core-graphics/path')

/** A path made of lines and curves, as a `UIBezierPath`. */
interface UIKitBezierPath {
  /** The path as a Core Graphics path. */
  get CGPath(): CoreGraphicsPath
  set CGPath(path: Wrapper)

  moveToPoint(x: number, y: number): this

  addLineToPoint(x: number, y: number): this

  /**
   * `addCurveToPoint:controlPoint1:controlPoint2:`. Add a curve to `x`, `y`, with the control points
   * `x1`, `y1` and `x2`, `y2`.
   */
  addCurveToPoint(x: number, y: number, x1: number, y1: number, x2: number, y2: number): this

  /** `addArcWithCenter:radius:startAngle:endAngle:clockwise:`. The angles are in radians. */
  addArcWithCenter(
    x: number,
    y: number,
    radius: number,
    startAngle: number,
    endAngle: number,
    clockwise: boolean
  ): this

  closePath(): this

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitBezierPath {
  constructor()
}

export = UIKitBezierPath
