import { tag, handle, Handle } from 'bare-foundation-registry'
import UIKitTouch = require('./touch')

/** An event, such as touches, as a `UIEvent`. */
interface UIKitEvent {
  /** A `Type` constant. */
  readonly type: number

  readonly timestamp: number

  readonly allTouches: UIKitTouch[]

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitEvent {
  protected constructor()

  static readonly Type: {
    readonly Touches: number
    readonly Motion: number
    readonly RemoteControl: number
    readonly Presses: number
  }
}

export = UIKitEvent
