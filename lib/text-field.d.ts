import { tag, handle, Handle, Wrapper } from 'bare-foundation-registry'
import UIKitView = require('./view')
import FoundationAttributedString = require('bare-foundation/attributed-string')
import UIKitColor = require('./color')
import UIKitFont = require('./font')
import UIKitTextPosition = require('./text-position')
import UIKitTextRange = require('./text-range')

/** A single line of editable text, as a `UITextField`. */
interface UIKitTextField extends UIKitView<UIKitTextField.Events> {
  text: string | null

  /** Text shown while the field is empty. */
  placeholder: string | null

  get attributedPlaceholder(): FoundationAttributedString | null
  set attributedPlaceholder(text: Wrapper | null)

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

  /**
   * `textField:shouldChangeCharactersInRange:replacementString:`. Whether the `length` characters
   * at `location` may be replaced by `string`.
   */
  shouldChangeCharactersInRange:
    ((location: number, length: number, string: string) => boolean) | null

  /** `textFieldShouldReturn:`. Whether the field handles the return key. */
  shouldReturn: (() => boolean) | null

  get selectedTextRange(): UIKitTextRange | null
  set selectedTextRange(range: Wrapper | null)

  readonly beginningOfDocument: UIKitTextPosition

  readonly endOfDocument: UIKitTextPosition

  /** `offsetFromPosition:toPosition:`, in UTF-16 code units. */
  offsetFromPosition(from: UIKitTextPosition, toPosition: UIKitTextPosition): number

  /** `positionFromPosition:offset:`, or `null` if the offset is out of range. */
  positionFromPositionOffset(position: UIKitTextPosition, offset: number): UIKitTextPosition | null

  textRangeFromPosition(
    fromPosition: UIKitTextPosition,
    toPosition: UIKitTextPosition
  ): UIKitTextRange | null

  /** Whether the text is hidden, as for a password. */
  secureTextEntry: boolean

  enabled: boolean
}

declare class UIKitTextField {
  /** `init`, which is `initWithFrame:` with a zero frame. */
  constructor()

  /** `initWithFrame:`. */
  constructor(x: number, y: number, width: number, height: number)
}

declare namespace UIKitTextField {
  export interface Events {
    didBeginEditing: []
    didEndEditing: []

    /** The text changed. */
    change: []
    didChangeSelection: []
  }
}

export = UIKitTextField
