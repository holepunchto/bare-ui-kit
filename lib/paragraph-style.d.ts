import { tag, handle, Handle } from 'bare-foundation-registry'

/** How paragraphs in an attributed string are laid out, as an `NSParagraphStyle`. */
interface UIKitParagraphStyle {
  /** A `TextAlignment` constant. */
  readonly alignment: number

  /** A `LineBreakMode` constant. */
  readonly lineBreakMode: number

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitParagraphStyle {
  constructor()
}

export = UIKitParagraphStyle
