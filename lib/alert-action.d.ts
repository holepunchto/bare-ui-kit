import { tag, handle, Handle } from 'bare-foundation-registry'

/** A button in an alert, as a `UIAlertAction`. */
interface UIKitAlertAction {
  readonly title: string | null

  /** A `Style` constant. */
  readonly style: number

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitAlertAction {
  protected constructor()

  /** `actionWithTitle:style:handler:`. `handler` is called when the button is pressed. */
  static actionWithTitle(
    title: string | null,
    style: number,
    handler: ((action: UIKitAlertAction) => void) | null
  ): UIKitAlertAction

  static readonly Style: {
    readonly Default: number
    readonly Cancel: number
    readonly Destructive: number
  }
}

export = UIKitAlertAction
