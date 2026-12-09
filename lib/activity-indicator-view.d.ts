import { tag, handle, Handle, Wrapper } from 'bare-foundation-registry'
import UIKitView = require('./view')
import UIKitColor = require('./color')

/** A spinning busy indicator, as a `UIActivityIndicatorView`. */
interface UIKitActivityIndicatorView extends UIKitView {
  /** The size of the indicator, as a `Style` constant. */
  activityIndicatorViewStyle: number

  get color(): UIKitColor | null
  set color(color: Wrapper | null)

  /** Whether the indicator is hidden while it is not spinning. */
  hidesWhenStopped: boolean

  /** Whether the indicator is spinning. */
  readonly animating: boolean

  startAnimating(): this

  stopAnimating(): this
}

declare class UIKitActivityIndicatorView {
  /** `init`, which is `initWithFrame:` with a zero frame. */
  constructor()

  /** `initWithFrame:`. */
  constructor(x: number, y: number, width: number, height: number)

  static readonly Style: {
    readonly Medium: number
    readonly Large: number
  }
}

export = UIKitActivityIndicatorView
