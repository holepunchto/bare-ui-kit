import { tag, handle, Handle, Wrapper } from 'bare-foundation-registry'

/** A description of a font, as a `UIFontDescriptor`. */
interface UIKitFontDescriptor {
  /** The traits of the font, as `SymbolicTraits` flags combined with `|`. */
  readonly symbolicTraits: number

  /** The same font with `traits`, or `null` if it has no such variant. */
  fontDescriptorWithSymbolicTraits(traits: number): UIKitFontDescriptor | null

  fontDescriptorWithFamily(family: string): UIKitFontDescriptor | null

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitFontDescriptor {
  protected constructor()

  static readonly SymbolicTraits: {
    readonly TraitItalic: number
    readonly TraitBold: number
    readonly TraitExpanded: number
    readonly TraitCondensed: number
    readonly TraitMonoSpace: number
  }
}

export = UIKitFontDescriptor
