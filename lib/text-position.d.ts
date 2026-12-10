import { tag, handle, Handle } from 'bare-foundation-registry'

/** A position in a text input, as a `UITextPosition`. */
interface UIKitTextPosition {
  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitTextPosition {
  protected constructor()
}

export = UIKitTextPosition
