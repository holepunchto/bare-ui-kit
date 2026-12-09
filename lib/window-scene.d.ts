import UIKitScene = require('./scene')
import UIKitScreen = require('./screen')

/** A scene the app shows its windows in, as a `UIWindowScene`. */
interface UIKitWindowScene extends UIKitScene {
  readonly screen: UIKitScreen
}

declare class UIKitWindowScene extends UIKitScene {}

export = UIKitWindowScene
