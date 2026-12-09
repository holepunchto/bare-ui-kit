const binding = require('../binding')
const { answer: answers } = require('./events')
const { adopt } = require('./handle')
const wrap = require('./wrap')
const UIKitColor = require('./color')
const UIKitFont = require('./font')
const UIKitScrollView = require('./scroll-view')

module.exports = exports = class UIKitTextView extends UIKitScrollView {
  // `initWithFrame:`, or `init`, which is `initWithFrame:` with a zero frame.
  _init(...args) {
    const [x, y, width, height] = args.length === 0 ? [0, 0, 0, 0] : args

    return binding.textViewInit(x, y, width, height, this)
  }

  get text() {
    return binding.textViewText(this._tag)
  }

  set text(text) {
    binding.textViewText(this._tag, text)
  }

  get font() {
    return wrap(UIKitFont, binding.textViewFont(this._tag))
  }

  set font(font) {
    binding.textViewFont(this._tag, adopt(font))
  }

  get textColor() {
    return wrap(UIKitColor, binding.textViewTextColor(this._tag))
  }

  set textColor(textColor) {
    binding.textViewTextColor(this._tag, adopt(textColor))
  }

  get textAlignment() {
    return binding.textViewTextAlignment(this._tag)
  }

  set textAlignment(textAlignment) {
    binding.textViewTextAlignment(this._tag, textAlignment)
  }

  get editable() {
    return binding.textViewEditable(this._tag)
  }

  set editable(editable) {
    binding.textViewEditable(this._tag, editable)
  }

  get keyboardType() {
    return binding.textViewKeyboardType(this._tag)
  }

  set keyboardType(keyboardType) {
    binding.textViewKeyboardType(this._tag, keyboardType)
  }

  get returnKeyType() {
    return binding.textViewReturnKeyType(this._tag)
  }

  set returnKeyType(returnKeyType) {
    binding.textViewReturnKeyType(this._tag, returnKeyType)
  }

  get autocapitalizationType() {
    return binding.textViewAutocapitalizationType(this._tag)
  }

  set autocapitalizationType(autocapitalizationType) {
    binding.textViewAutocapitalizationType(this._tag, autocapitalizationType)
  }

  get autocorrectionType() {
    return binding.textViewAutocorrectionType(this._tag)
  }

  set autocorrectionType(autocorrectionType) {
    binding.textViewAutocorrectionType(this._tag, autocorrectionType)
  }

  get scrollEnabled() {
    return binding.textViewScrollEnabled(this._tag)
  }

  set scrollEnabled(scrollEnabled) {
    binding.textViewScrollEnabled(this._tag, scrollEnabled)
  }

  get selectedRange() {
    return binding.textViewSelectedRange(this._tag)
  }

  set selectedRange(selectedRange) {
    const { location, length } = selectedRange

    binding.textViewSelectedRange(this._tag, location, length)
  }

  get shouldChangeTextInRange() {
    return this._shouldChangeTextInRange ?? null
  }

  set shouldChangeTextInRange(answer) {
    this._shouldChangeTextInRange = answer

    answers(this, 'shouldChangeTextInRange', answer !== null)
  }

  _shouldchangetext(location, length, string) {
    return this._shouldChangeTextInRange(location, length, string)
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitTextView }
    }
  }

  _ondidbeginediting() {
    this.emit('didBeginEditing')
  }

  _ondidendediting() {
    this.emit('didEndEditing')
  }

  _ondidchange() {
    this.emit('didChange')
  }

  _ondidchangeselection() {
    this.emit('didChangeSelection')
  }
}

exports._events = {
  didBeginEditing: binding.TEXT_VIEW_EVENT_DID_BEGIN_EDITING,
  didEndEditing: binding.TEXT_VIEW_EVENT_DID_END_EDITING,
  didChange: binding.TEXT_VIEW_EVENT_DID_CHANGE,
  didChangeSelection: binding.TEXT_VIEW_EVENT_DID_CHANGE_SELECTION
}

exports._answers = {
  shouldChangeTextInRange: binding.TEXT_VIEW_EVENT_SHOULD_CHANGE_TEXT
}
