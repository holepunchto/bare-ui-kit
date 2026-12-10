import EventEmitter from 'bare-events'
import CoreAnimationLayer = require('bare-core-animation/layer')
import { tag, handle, Handle, Wrapper } from 'bare-foundation-registry'
import UIKitColor = require('./color')
import UIKitWindow = require('./window')
import UIKitEvent = require('./event')
import UIKitTouch = require('./touch')
import UIKitTraitChangeRegistration = require('./trait-change-registration')
import UIKitTraitCollection = require('./trait-collection')

/**
 * The base of every view, as a `UIView`. Views that are added to a view are kept alive by it, so
 * their listeners keep working.
 */
interface UIKitView<
  M extends Record<keyof M, unknown[]> = UIKitView.Events
> extends EventEmitter<M> {
  /** The position and size of the view in its superview. Missing fields are 0. */
  get frame(): UIKitView.Rect
  set frame(frame: UIKitView.Rect)

  /** The position and size of the view in its own coordinates. Missing fields are 0. */
  get bounds(): UIKitView.Rect
  set bounds(bounds: UIKitView.Rect)

  hidden: boolean

  /** How opaque the view is, from 0 to 1. */
  alpha: number

  /** How the content is fitted to the view, as a `ContentMode` constant. */
  contentMode: number

  clipsToBounds: boolean

  userInteractionEnabled: boolean

  get backgroundColor(): UIKitColor | null
  set backgroundColor(color: Wrapper | null)

  get tintColor(): UIKitColor | null
  set tintColor(color: Wrapper | null)

  /** How far the safe area is inset from each edge of the view. */
  readonly safeAreaInsets: UIKitView.Insets

  /** The Core Animation layer of the view. */
  readonly layer: CoreAnimationLayer

  readonly superview: UIKitView | null

  readonly subviews: UIKitView[]

  /** The window the view is in, or `null` if it is in none. */
  readonly window: UIKitWindow | null

  /** Add `view` on top of the other subviews. It can come from another addon. */
  addSubview(view: Wrapper): this

  insertSubviewAtIndex(view: Wrapper, index: number): this

  insertSubviewBelowSubview(view: Wrapper, sibling: Wrapper): this

  insertSubviewAboveSubview(view: Wrapper, sibling: Wrapper): this

  removeFromSuperview(): this

  setNeedsLayout(): this

  setNeedsDisplay(): this

  /**
   * Stop editing anywhere inside the view, which hides the keyboard. With `force`, editing stops
   * even if a field asks to keep it. Returns whether editing stopped.
   */
  endEditing(force: boolean): boolean

  /** Convert a point in the view to the coordinates of `view`, or of the window when `null`. */
  convertPointToView(x: number, y: number, view: Wrapper | null): { x: number; y: number }

  /** Convert a point in `view`, or in the window when `null`, to the coordinates of the view. */
  convertPointFromView(x: number, y: number, view: Wrapper | null): { x: number; y: number }

  /** The size the view would like to be, within `width` by `height`. */
  sizeThatFits(width: number, height: number): { width: number; height: number }

  /** Resize the view to the size it would like to be. */
  sizeToFit(): this

  /** Take the keyboard focus. Returns whether the view took it. */
  becomeFirstResponder(): boolean

  /** Give up the keyboard focus. Returns whether the view gave it up. */
  resignFirstResponder(): boolean

  /** Whether the view has the keyboard focus. */
  readonly isFirstResponder: boolean

  /** Force light or dark mode for the view, as a `UserInterfaceStyle` constant. */
  overrideUserInterfaceStyle: number

  readonly traitCollection: UIKitTraitCollection

  /**
   * `registerForTraitChanges:withHandler:`, from iOS 17. A trait is named by its class, such as
   * `'UITraitUserInterfaceStyle'`.
   */
  registerForTraitChangesWithHandler(
    traits: string[],
    handler: (view: UIKitView, previous: UIKitTraitCollection) => void
  ): UIKitTraitChangeRegistration

  unregisterForTraitChanges(registration: UIKitTraitChangeRegistration): this

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitView<M extends Record<keyof M, unknown[]> = UIKitView.Events> {
  /** `init`, which is `initWithFrame:` with a zero frame. */
  constructor()

  /** `initWithFrame:`. */
  constructor(x: number, y: number, width: number, height: number)

  static readonly ContentMode: {
    readonly ScaleToFill: number
    readonly ScaleAspectFit: number
    readonly ScaleAspectFill: number
    readonly Redraw: number
    readonly Center: number
    readonly Top: number
    readonly Bottom: number
    readonly Left: number
    readonly Right: number
    readonly TopLeft: number
    readonly TopRight: number
    readonly BottomLeft: number
    readonly BottomRight: number
  }
}

declare namespace UIKitView {
  export interface Rect {
    x: number
    y: number
    width: number
    height: number
  }

  export interface Insets {
    top: number
    left: number
    bottom: number
    right: number
  }

  export interface Events {
    touchesBegan: [touches: UIKitTouch[], event: UIKitEvent]
    touchesMoved: [touches: UIKitTouch[], event: UIKitEvent]
    touchesEnded: [touches: UIKitTouch[], event: UIKitEvent]
    touchesCancelled: [touches: UIKitTouch[], event: UIKitEvent]
  }
}

export = UIKitView
