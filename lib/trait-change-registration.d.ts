import { tag, handle, Handle } from 'bare-foundation-registry'

/** A registration for trait changes, as a `UITraitChangeRegistration`. */
interface UIKitTraitChangeRegistration {
  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitTraitChangeRegistration {
  protected constructor()
}

export = UIKitTraitChangeRegistration
