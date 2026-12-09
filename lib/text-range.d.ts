import { tag, handle, Handle } from 'bare-foundation-registry'
import UIKitTextPosition = require('./text-position')

/** A range in a text input, as a `UITextRange`. */
interface UIKitTextRange {
  readonly start: UIKitTextPosition

  readonly end: UIKitTextPosition

  readonly empty: boolean

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitTextRange {
  protected constructor()
}

export = UIKitTextRange
