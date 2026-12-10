import { tag, handle, Handle } from 'bare-foundation-registry'
import UIKitScene = require('./scene')

/** The app, as a `UIApplication`. */
interface UIKitApplication {
  /** The scenes that are connected, each a `WindowScene` where it is one. */
  readonly connectedScenes: UIKitScene[]

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitApplication {
  /** Throws a `TypeError`. There is only `sharedApplication`. */
  protected constructor()

  static readonly sharedApplication: UIKitApplication
}

export = UIKitApplication
