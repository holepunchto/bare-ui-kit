import { tag, handle, Handle } from 'bare-foundation-registry'

/** A scene, as a `UIScene`. */
interface UIKitScene {
  /** Whether the scene is in the foreground, as an `ActivationState` constant. */
  readonly activationState: number

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitScene {
  protected constructor()

  static readonly ActivationState: {
    readonly Unattached: number
    readonly ForegroundActive: number
    readonly ForegroundInactive: number
    readonly Background: number
  }
}

export = UIKitScene
