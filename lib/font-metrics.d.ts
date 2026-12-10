import { tag, handle, Handle, Wrapper } from 'bare-foundation-registry'
import UIKitFont = require('./font')

/** Scales fonts and lengths for the text size the user chose, as a `UIFontMetrics`. */
interface UIKitFontMetrics {
  scaledValueForValue(value: number): number

  scaledFontForFont(font: UIKitFont): UIKitFont

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitFontMetrics {
  protected constructor()

  static readonly defaultMetrics: UIKitFontMetrics

  /** The metrics for a `Font.TextStyle`. */
  static metricsForTextStyle(textStyle: string): UIKitFontMetrics
}

export = UIKitFontMetrics
