import UIKitViewController = require('./view-controller')
import UIKitAlertAction = require('./alert-action')

/**
 * An alert or action sheet, as a `UIAlertController`. Show it with `presentViewController()`.
 */
interface UIKitAlertController extends UIKitViewController {
  addAction(action: UIKitAlertAction): this
}

declare class UIKitAlertController extends UIKitViewController {
  protected constructor()

  /** `alertControllerWithTitle:message:preferredStyle:`, with a `Style` constant. */
  static alertControllerWithTitle(
    title: string | null,
    message: string | null,
    preferredStyle: number
  ): UIKitAlertController

  static readonly Style: {
    readonly ActionSheet: number
    readonly Alert: number
  }
}

export = UIKitAlertController
