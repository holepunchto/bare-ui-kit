import { tag, handle, Handle, Wrapper } from 'bare-foundation-registry'
import CoreGraphicsColor = require('bare-core-graphics/color')

/** A colour, as a `UIColor`. System colours follow light and dark mode. */
interface UIKitColor {
  /** The colour as a Core Graphics colour. */
  readonly CGColor: CoreGraphicsColor

  /**
   * `getRed:green:blue:alpha:`. The components of the colour, or `null` if it cannot be converted
   * to them, such as a pattern.
   */
  getRed(): { red: number; green: number; blue: number; alpha: number } | null

  colorWithAlphaComponent(alpha: number): UIKitColor

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitColor {
  protected constructor()

  /** A colour from components between 0 and 1. */
  static colorWithRed(red: number, green: number, blue: number, alpha: number): UIKitColor

  static colorWithHue(
    hue: number,
    saturation: number,
    brightness: number,
    alpha: number
  ): UIKitColor

  static colorWithWhite(white: number, alpha: number): UIKitColor

  /** A colour from a Core Graphics colour of this or another addon. */
  static colorWithCGColor(cgColor: Wrapper): UIKitColor

  static readonly blackColor: UIKitColor

  static readonly whiteColor: UIKitColor

  static readonly clearColor: UIKitColor

  static readonly labelColor: UIKitColor

  static readonly secondaryLabelColor: UIKitColor

  static readonly tertiaryLabelColor: UIKitColor

  static readonly quaternaryLabelColor: UIKitColor

  static readonly placeholderTextColor: UIKitColor

  static readonly separatorColor: UIKitColor

  static readonly opaqueSeparatorColor: UIKitColor

  static readonly linkColor: UIKitColor

  static readonly systemBackgroundColor: UIKitColor

  static readonly secondarySystemBackgroundColor: UIKitColor

  static readonly tertiarySystemBackgroundColor: UIKitColor

  static readonly systemGroupedBackgroundColor: UIKitColor

  static readonly systemFillColor: UIKitColor

  static readonly tintColor: UIKitColor

  static readonly systemRedColor: UIKitColor

  static readonly systemOrangeColor: UIKitColor

  static readonly systemYellowColor: UIKitColor

  static readonly systemGreenColor: UIKitColor

  static readonly systemMintColor: UIKitColor

  static readonly systemTealColor: UIKitColor

  static readonly systemCyanColor: UIKitColor

  static readonly systemBlueColor: UIKitColor

  static readonly systemIndigoColor: UIKitColor

  static readonly systemPurpleColor: UIKitColor

  static readonly systemPinkColor: UIKitColor

  static readonly systemBrownColor: UIKitColor

  static readonly systemGrayColor: UIKitColor
}

export = UIKitColor
