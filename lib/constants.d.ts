// The enums that Swift does not nest in a class, and the constants of classes
// that this module does not wrap.

export declare const TextAlignment: {
  readonly Left: number
  readonly Right: number
  readonly Center: number
  readonly Justified: number
  readonly Natural: number
}

export declare const LineBreakMode: {
  readonly ByWordWrapping: number
  readonly ByCharWrapping: number
  readonly ByClipping: number
  readonly ByTruncatingHead: number
  readonly ByTruncatingTail: number
  readonly ByTruncatingMiddle: number
}

export declare const UserInterfaceStyle: {
  readonly Unspecified: number
  readonly Light: number
  readonly Dark: number
}

export declare const KeyboardType: {
  readonly Default: number
  readonly NumberPad: number
  readonly DecimalPad: number
  readonly NumbersAndPunctuation: number
  readonly EmailAddress: number
  readonly PhonePad: number
  readonly URL: number
}

export declare const ReturnKeyType: {
  readonly Default: number
  readonly Done: number
  readonly Go: number
  readonly Next: number
  readonly Search: number
  readonly Send: number
}

export declare const TextAutocapitalizationType: {
  readonly None: number
  readonly Words: number
  readonly Sentences: number
  readonly AllCharacters: number
}

export declare const TextAutocorrectionType: {
  readonly Default: number
  readonly No: number
  readonly Yes: number
}

/** The styles of `NSUnderline` and `NSStrikethrough` attributes, as flags. */
export declare const UnderlineStyle: {
  readonly None: number
  readonly Single: number
  readonly Thick: number
  readonly Double: number
  readonly PatternDot: number
  readonly PatternDash: number
  readonly ByWord: number
}

export declare const KeyboardWillChangeFrameNotification: string
export declare const KeyboardFrameEndUserInfoKey: string

/** The keys of `NSAttributedString.Key` that UIKit declares. */
export declare const AttributedStringKey: {
  readonly Font: 'NSFont'
  readonly ParagraphStyle: 'NSParagraphStyle'
  readonly ForegroundColor: 'NSColor'
  readonly BackgroundColor: 'NSBackgroundColor'
  readonly UnderlineColor: 'NSUnderlineColor'
  readonly StrikethroughColor: 'NSStrikethroughColor'
  readonly StrokeColor: 'NSStrokeColor'
  readonly Ligature: 'NSLigature'
  readonly Kern: 'NSKern'
  readonly StrikethroughStyle: 'NSStrikethrough'
  readonly UnderlineStyle: 'NSUnderline'
  readonly StrokeWidth: 'NSStrokeWidth'
  readonly BaselineOffset: 'NSBaselineOffset'
  readonly Obliqueness: 'NSObliqueness'
  readonly Expansion: 'NSExpansion'
  readonly TextEffect: 'NSTextEffect'
  readonly Link: 'NSLink'
}
