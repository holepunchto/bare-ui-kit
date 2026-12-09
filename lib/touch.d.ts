import { tag, handle, Handle, Wrapper } from 'bare-foundation-registry'
import UIKitView = require('./view')
import UIKitWindow = require('./window')

/** A finger on the screen, as a `UITouch`. UIKit keeps the same touch while the finger is down. */
interface UIKitTouch {
  /** A `Phase` constant. */
  readonly phase: number

  readonly tapCount: number

  readonly timestamp: number

  /** A `Type` constant. */
  readonly type: number

  readonly view: UIKitView | null

  readonly window: UIKitWindow | null

  /** The location in the coordinates of `view`, or of the window for `null`. */
  locationInView(view: Wrapper | null): { x: number; y: number }

  previousLocationInView(view: Wrapper | null): { x: number; y: number }

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitTouch {
  protected constructor()

  static readonly Phase: {
    readonly Began: number
    readonly Moved: number
    readonly Stationary: number
    readonly Ended: number
    readonly Cancelled: number
  }

  static readonly Type: {
    readonly Direct: number
    readonly Indirect: number
    readonly Pencil: number
    readonly IndirectPointer: number
  }
}

export = UIKitTouch
