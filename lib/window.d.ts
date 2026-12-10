import { tag, handle, Handle, Wrapper } from 'bare-foundation-registry'
import UIKitView = require('./view')
import UIKitWindowScene = require('./window-scene')
import UIKitViewController = require('./view-controller')

/** A window, as a `UIWindow`. */
interface UIKitWindow extends UIKitView {
  get rootViewController(): UIKitViewController | null
  set rootViewController(viewController: Wrapper | null)

  get windowScene(): UIKitWindowScene | null
  set windowScene(scene: Wrapper | null)

  /** Whether the window gets keyboard input. */
  readonly keyWindow: boolean

  makeKeyWindow(): this

  /** Show the window and make it get keyboard input. The window is kept alive from then on. */
  makeKeyAndVisible(): this
}

declare class UIKitWindow {
  /** `initWithWindowScene:`. The window fills its scene. */
  constructor(windowScene: UIKitWindowScene)
}

export = UIKitWindow
