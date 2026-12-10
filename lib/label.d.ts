import { tag, handle, Handle, Wrapper } from 'bare-foundation-registry'
import UIKitView = require('./view')
import FoundationAttributedString = require('bare-foundation/attributed-string')
import UIKitColor = require('./color')
import UIKitFont = require('./font')

/** A view that shows text, as a `UILabel`. */
interface UIKitLabel extends UIKitView {
  text: string | null

  get attributedText(): FoundationAttributedString | null
  set attributedText(text: Wrapper | null)

  get font(): UIKitFont | null
  set font(font: Wrapper | null)

  get textColor(): UIKitColor | null
  set textColor(color: Wrapper | null)

  /** A `TextAlignment` constant. */
  textAlignment: number

  /** The most lines to show. 0 means no limit. */
  numberOfLines: number

  /** How lines wrap or are cut off, as a `LineBreakMode` constant. */
  lineBreakMode: number
}

declare class UIKitLabel {
  /** `init`, which is `initWithFrame:` with a zero frame. */
  constructor()

  /** `initWithFrame:`. */
  constructor(x: number, y: number, width: number, height: number)
}

export = UIKitLabel
