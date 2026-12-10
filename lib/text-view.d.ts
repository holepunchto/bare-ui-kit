import { tag, handle, Handle, Wrapper } from 'bare-foundation-registry'
import UIKitScrollView = require('./scroll-view')
import UIKitView = require('./view')
import UIKitColor = require('./color')
import UIKitFont = require('./font')

/** Several lines of editable text, as a `UITextView`. */
interface UIKitTextView extends UIKitScrollView<UIKitTextView.Events> {
  text: string | null

  get font(): UIKitFont | null
  set font(font: Wrapper | null)

  get textColor(): UIKitColor | null
  set textColor(color: Wrapper | null)

  /** A `TextAlignment` constant. */
  textAlignment: number

  /** A `KeyboardType` constant. */
  keyboardType: number

  /** A `ReturnKeyType` constant. */
  returnKeyType: number

  /** A `TextAutocapitalizationType` constant. */
  autocapitalizationType: number

  /** A `TextAutocorrectionType` constant. */
  autocorrectionType: number

  /** The selected range, as UTF-16 offsets. With nothing selected, `length` is 0. */
  get selectedRange(): { location: number; length: number }
  set selectedRange(range: { location: number; length: number })

  /**
   * `textView:shouldChangeTextInRange:replacementText:`. Whether the `length` characters at
   * `location` may be replaced by `string`.
   */
  shouldChangeTextInRange: ((location: number, length: number, string: string) => boolean) | null

  editable: boolean

  scrollEnabled: boolean
}

declare class UIKitTextView {
  /** `init`, which is `initWithFrame:` with a zero frame. */
  constructor()

  /** `initWithFrame:`. */
  constructor(x: number, y: number, width: number, height: number)
}

declare namespace UIKitTextView {
  export interface Events {
    didBeginEditing: []
    didEndEditing: []

    /** The text changed. */
    didChange: []
    didChangeSelection: []
  }
}

export = UIKitTextView
