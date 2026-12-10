import { tag, handle, Handle, Wrapper } from 'bare-foundation-registry'
import UIKitFontDescriptor = require('./font-descriptor')

/** A font, as a `UIFont`. Sizes are in points. */
interface UIKitFont {
  readonly fontDescriptor: UIKitFontDescriptor

  readonly fontName: string

  readonly familyName: string

  readonly pointSize: number

  readonly ascender: number

  readonly descender: number

  readonly capHeight: number

  readonly xHeight: number

  readonly leading: number

  readonly lineHeight: number

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitFont {
  protected constructor()

  /** `systemFontOfSize:`. */
  static systemFontOfSize(size: number): UIKitFont
  /** `systemFontOfSize:weight:`. `weight` is a `Weight` constant. */
  static systemFontOfSize(size: number, weight: number): UIKitFont

  static boldSystemFontOfSize(size: number): UIKitFont

  static monospacedSystemFontOfSize(size: number, weight: number): UIKitFont

  /** The font called `name`, or `null` if it is not installed. */
  static fontWithName(name: string, size: number): UIKitFont | null

  static fontWithDescriptor(descriptor: UIKitFontDescriptor, size: number): UIKitFont

  static readonly TextStyle: {
    readonly LargeTitle: string
    readonly Title1: string
    readonly Title2: string
    readonly Title3: string
    readonly Headline: string
    readonly Subheadline: string
    readonly Body: string
    readonly Callout: string
    readonly Footnote: string
    readonly Caption1: string
    readonly Caption2: string
  }

  static readonly Weight: {
    readonly UltraLight: number
    readonly Thin: number
    readonly Light: number
    readonly Regular: number
    readonly Medium: number
    readonly Semibold: number
    readonly Bold: number
    readonly Heavy: number
    readonly Black: number
  }
}

export = UIKitFont
