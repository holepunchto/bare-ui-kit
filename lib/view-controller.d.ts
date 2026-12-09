import EventEmitter from 'bare-events'
import { tag, handle, Handle, Wrapper } from 'bare-foundation-registry'
import UIKitView = require('./view')

/** Manages a view, as a `UIViewController`. */
interface UIKitViewController<
  M extends Record<keyof M, unknown[]> = UIKitViewController.Events
> extends EventEmitter<M> {
  get view(): UIKitView | null
  set view(view: Wrapper | null)

  readonly presentedViewController: UIKitViewController | null

  /** Show `viewControllerToPresent` over this one. */
  presentViewController(
    viewControllerToPresent: Wrapper,
    animated: boolean,
    completion: (() => void) | null
  ): this

  /** Close the controller this one presented, or this one if it was presented. */
  dismissViewControllerAnimated(animated: boolean, completion: (() => void) | null): this

  readonly [tag]: number

  readonly [handle]: Handle
}

declare class UIKitViewController<
  M extends Record<keyof M, unknown[]> = UIKitViewController.Events
> {
  constructor()
}

declare namespace UIKitViewController {
  export interface Events {
    /** The view was laid out, for example because the window changed size. */
    viewDidLayoutSubviews: []
    viewSafeAreaInsetsDidChange: []
  }
}

export = UIKitViewController
