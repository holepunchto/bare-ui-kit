const binding = require('../binding')

exports.TextAlignment = {
  Left: binding.TEXT_ALIGNMENT_LEFT,
  Right: binding.TEXT_ALIGNMENT_RIGHT,
  Center: binding.TEXT_ALIGNMENT_CENTER,
  Justified: binding.TEXT_ALIGNMENT_JUSTIFIED,
  Natural: binding.TEXT_ALIGNMENT_NATURAL
}

exports.LineBreakMode = {
  ByWordWrapping: binding.LINE_BREAK_MODE_WORD_WRAPPING,
  ByCharWrapping: binding.LINE_BREAK_MODE_CHAR_WRAPPING,
  ByClipping: binding.LINE_BREAK_MODE_CLIPPING,
  ByTruncatingHead: binding.LINE_BREAK_MODE_TRUNCATING_HEAD,
  ByTruncatingTail: binding.LINE_BREAK_MODE_TRUNCATING_TAIL,
  ByTruncatingMiddle: binding.LINE_BREAK_MODE_TRUNCATING_MIDDLE
}

exports.UserInterfaceStyle = {
  Unspecified: binding.USER_INTERFACE_STYLE_UNSPECIFIED,
  Light: binding.USER_INTERFACE_STYLE_LIGHT,
  Dark: binding.USER_INTERFACE_STYLE_DARK
}

exports.KeyboardType = {
  Default: binding.KEYBOARD_TYPE_DEFAULT,
  NumberPad: binding.KEYBOARD_TYPE_NUMBER_PAD,
  DecimalPad: binding.KEYBOARD_TYPE_DECIMAL_PAD,
  NumbersAndPunctuation: binding.KEYBOARD_TYPE_NUMBERS_AND_PUNCTUATION,
  EmailAddress: binding.KEYBOARD_TYPE_EMAIL_ADDRESS,
  PhonePad: binding.KEYBOARD_TYPE_PHONE_PAD,
  URL: binding.KEYBOARD_TYPE_URL
}

exports.ReturnKeyType = {
  Default: binding.RETURN_KEY_TYPE_DEFAULT,
  Done: binding.RETURN_KEY_TYPE_DONE,
  Go: binding.RETURN_KEY_TYPE_GO,
  Next: binding.RETURN_KEY_TYPE_NEXT,
  Search: binding.RETURN_KEY_TYPE_SEARCH,
  Send: binding.RETURN_KEY_TYPE_SEND
}

exports.TextAutocapitalizationType = {
  None: binding.AUTOCAPITALIZATION_TYPE_NONE,
  Words: binding.AUTOCAPITALIZATION_TYPE_WORDS,
  Sentences: binding.AUTOCAPITALIZATION_TYPE_SENTENCES,
  AllCharacters: binding.AUTOCAPITALIZATION_TYPE_ALL_CHARACTERS
}

exports.TextAutocorrectionType = {
  Default: binding.AUTOCORRECTION_TYPE_DEFAULT,
  No: binding.AUTOCORRECTION_TYPE_NO,
  Yes: binding.AUTOCORRECTION_TYPE_YES
}

exports.UnderlineStyle = {
  None: binding.UNDERLINE_STYLE_NONE,
  Single: binding.UNDERLINE_STYLE_SINGLE,
  Thick: binding.UNDERLINE_STYLE_THICK,
  Double: binding.UNDERLINE_STYLE_DOUBLE,
  PatternDot: binding.UNDERLINE_STYLE_PATTERN_DOT,
  PatternDash: binding.UNDERLINE_STYLE_PATTERN_DASH,
  ByWord: binding.UNDERLINE_STYLE_BY_WORD
}

exports.KeyboardWillChangeFrameNotification = binding.KEYBOARD_WILL_CHANGE_FRAME_NOTIFICATION
exports.KeyboardFrameEndUserInfoKey = binding.KEYBOARD_FRAME_END_USER_INFO_KEY

// The keys of `NSAttributedString.Key` that UIKit declares.
exports.AttributedStringKey = {
  Font: binding.ATTRIBUTED_STRING_KEY_FONT,
  ParagraphStyle: binding.ATTRIBUTED_STRING_KEY_PARAGRAPH_STYLE,
  ForegroundColor: binding.ATTRIBUTED_STRING_KEY_FOREGROUND_COLOR,
  BackgroundColor: binding.ATTRIBUTED_STRING_KEY_BACKGROUND_COLOR,
  UnderlineColor: binding.ATTRIBUTED_STRING_KEY_UNDERLINE_COLOR,
  StrikethroughColor: binding.ATTRIBUTED_STRING_KEY_STRIKETHROUGH_COLOR,
  StrokeColor: binding.ATTRIBUTED_STRING_KEY_STROKE_COLOR,
  Ligature: binding.ATTRIBUTED_STRING_KEY_LIGATURE,
  Kern: binding.ATTRIBUTED_STRING_KEY_KERN,
  StrikethroughStyle: binding.ATTRIBUTED_STRING_KEY_STRIKETHROUGH_STYLE,
  UnderlineStyle: binding.ATTRIBUTED_STRING_KEY_UNDERLINE_STYLE,
  StrokeWidth: binding.ATTRIBUTED_STRING_KEY_STROKE_WIDTH,
  BaselineOffset: binding.ATTRIBUTED_STRING_KEY_BASELINE_OFFSET,
  Obliqueness: binding.ATTRIBUTED_STRING_KEY_OBLIQUENESS,
  Expansion: binding.ATTRIBUTED_STRING_KEY_EXPANSION,
  TextEffect: binding.ATTRIBUTED_STRING_KEY_TEXT_EFFECT,
  Link: binding.ATTRIBUTED_STRING_KEY_LINK
}
