import UIKitParagraphStyle = require('./paragraph-style')

/** A paragraph style that can change, as an `NSMutableParagraphStyle`. */
interface UIKitMutableParagraphStyle extends UIKitParagraphStyle {
  /** A `TextAlignment` constant. */
  alignment: number

  /** A `LineBreakMode` constant. */
  lineBreakMode: number
}

declare class UIKitMutableParagraphStyle extends UIKitParagraphStyle {}

export = UIKitMutableParagraphStyle
