const registry = require('bare-foundation-registry')
const binding = require('../binding')
const { adopt } = require('./handle')
const { answer: answers } = require('./events')
const wrap = require('./wrap')
const FoundationAttributedString = require('bare-foundation/attributed-string')
const UIKitColor = require('./color')
const UIKitFont = require('./font')
const UIKitTextPosition = require('./text-position')
const UIKitTextRange = require('./text-range')
const UIKitView = require('./view')

module.exports = exports = class UIKitTextField extends UIKitView {
  // `initWithFrame:`, or `init`, which is `initWithFrame:` with a zero frame.
  _init(...args) {
    const [x, y, width, height] = args.length === 0 ? [0, 0, 0, 0] : args

    return binding.textFieldInit(x, y, width, height, this)
  }

  get text() {
    return binding.textFieldText(this._tag)
  }

  set text(text) {
    binding.textFieldText(this._tag, text)
  }

  get placeholder() {
    return binding.textFieldPlaceholder(this._tag)
  }

  set placeholder(placeholder) {
    binding.textFieldPlaceholder(this._tag, placeholder)
  }

  get attributedPlaceholder() {
    return registry.wrap(
      binding,
      binding.textFieldAttributedPlaceholder(this._tag),
      FoundationAttributedString
    )
  }

  set attributedPlaceholder(value) {
    binding.textFieldAttributedPlaceholder(this._tag, adopt(value))
  }

  get font() {
    return wrap(UIKitFont, binding.textFieldFont(this._tag))
  }

  set font(font) {
    binding.textFieldFont(this._tag, adopt(font))
  }

  get textColor() {
    return wrap(UIKitColor, binding.textFieldTextColor(this._tag))
  }

  set textColor(textColor) {
    binding.textFieldTextColor(this._tag, adopt(textColor))
  }

  get textAlignment() {
    return binding.textFieldTextAlignment(this._tag)
  }

  set textAlignment(textAlignment) {
    binding.textFieldTextAlignment(this._tag, textAlignment)
  }

  get secureTextEntry() {
    return binding.textFieldSecureTextEntry(this._tag)
  }

  set secureTextEntry(secureTextEntry) {
    binding.textFieldSecureTextEntry(this._tag, secureTextEntry)
  }

  get keyboardType() {
    return binding.textFieldKeyboardType(this._tag)
  }

  set keyboardType(keyboardType) {
    binding.textFieldKeyboardType(this._tag, keyboardType)
  }

  get returnKeyType() {
    return binding.textFieldReturnKeyType(this._tag)
  }

  set returnKeyType(returnKeyType) {
    binding.textFieldReturnKeyType(this._tag, returnKeyType)
  }

  get autocapitalizationType() {
    return binding.textFieldAutocapitalizationType(this._tag)
  }

  set autocapitalizationType(autocapitalizationType) {
    binding.textFieldAutocapitalizationType(this._tag, autocapitalizationType)
  }

  get autocorrectionType() {
    return binding.textFieldAutocorrectionType(this._tag)
  }

  set autocorrectionType(autocorrectionType) {
    binding.textFieldAutocorrectionType(this._tag, autocorrectionType)
  }

  get enabled() {
    return binding.textFieldEnabled(this._tag)
  }

  set enabled(enabled) {
    binding.textFieldEnabled(this._tag, enabled)
  }

  get shouldChangeCharactersInRange() {
    return this._shouldChangeCharactersInRange ?? null
  }

  set shouldChangeCharactersInRange(answer) {
    this._shouldChangeCharactersInRange = answer

    answers(this, 'shouldChangeCharactersInRange', answer !== null)
  }

  _shouldchangecharacters(location, length, string) {
    return this._shouldChangeCharactersInRange(location, length, string)
  }

  get shouldReturn() {
    return this._shouldReturn ?? null
  }

  set shouldReturn(answer) {
    this._shouldReturn = answer

    answers(this, 'shouldReturn', answer !== null)
  }

  _shouldreturn() {
    return this._shouldReturn()
  }

  get selectedTextRange() {
    return wrap(UIKitTextRange, binding.textFieldSelectedTextRange(this._tag))
  }

  set selectedTextRange(range) {
    binding.textFieldSelectedTextRange(this._tag, adopt(range))
  }

  get beginningOfDocument() {
    return wrap(UIKitTextPosition, binding.textFieldBeginningOfDocument(this._tag))
  }

  get endOfDocument() {
    return wrap(UIKitTextPosition, binding.textFieldEndOfDocument(this._tag))
  }

  // `offsetFromPosition:toPosition:`.
  offsetFromPosition(from, toPosition) {
    return binding.textFieldOffsetFromPosition(this._tag, adopt(from), adopt(toPosition))
  }

  // `positionFromPosition:offset:`.
  positionFromPositionOffset(position, offset) {
    return wrap(
      UIKitTextPosition,
      binding.textFieldPositionFromPosition(this._tag, adopt(position), offset)
    )
  }

  // `textRangeFromPosition:toPosition:`.
  textRangeFromPosition(fromPosition, toPosition) {
    return wrap(
      UIKitTextRange,
      binding.textFieldTextRangeFromPosition(this._tag, adopt(fromPosition), adopt(toPosition))
    )
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitTextField }
    }
  }

  _ondidbeginediting() {
    this.emit('didBeginEditing')
  }

  _ondidendediting() {
    this.emit('didEndEditing')
  }

  _ondidchange() {
    this.emit('change')
  }

  _ondidchangeselection() {
    this.emit('didChangeSelection')
  }
}

exports._events = {
  didBeginEditing: binding.TEXT_FIELD_EVENT_DID_BEGIN_EDITING,
  didEndEditing: binding.TEXT_FIELD_EVENT_DID_END_EDITING,
  change: binding.TEXT_FIELD_EVENT_DID_CHANGE,
  didChangeSelection: binding.TEXT_FIELD_EVENT_DID_CHANGE_SELECTION
}

exports._answers = {
  shouldChangeCharactersInRange: binding.TEXT_FIELD_EVENT_SHOULD_CHANGE_CHARACTERS,
  shouldReturn: binding.TEXT_FIELD_EVENT_SHOULD_RETURN
}
