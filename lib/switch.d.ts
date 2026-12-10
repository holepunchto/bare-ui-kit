import UIKitView = require('./view')

/** An on and off switch, as a `UISwitch`. */
interface UIKitSwitch extends UIKitView<UIKitSwitch.Events> {
  /** Whether the switch is on. Named so it does not hide the `on()` method of the emitter. */
  isOn: boolean

  enabled: boolean
}

declare class UIKitSwitch {
  /** `init`, which is `initWithFrame:` with a zero frame. */
  constructor()

  /** `initWithFrame:`. */
  constructor(x: number, y: number, width: number, height: number)
}

declare namespace UIKitSwitch {
  export interface Events {
    /** The user turned the switch on or off. Setting `isOn` does not emit this. */
    change: []
  }
}

export = UIKitSwitch
