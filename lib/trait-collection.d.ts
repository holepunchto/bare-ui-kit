import { tag, handle, Handle } from 'bare-foundation-registry'

/** The traits of an environment, such as a view, as a `UITraitCollection`. */
interface UIKitTraitCollection {
  /** Whether the environment is drawn in light or dark mode, as a `UserInterfaceStyle` constant. */
  readonly userInterfaceStyle: number

  readonly preferredContentSizeCategory: string

  readonly displayScale: number

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitTraitCollection {
  protected constructor()
}

export = UIKitTraitCollection
