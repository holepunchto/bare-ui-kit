# Conventions

Each API maps to one UIKit API, under the same name, and does not combine calls or invent names. This document describes how UIKit's API is translated to JavaScript, and where it diverges.

## Classes

A class keeps its name without the `UI` or `NS` prefix, so `UITextField` is `TextField` and `NSMutableParagraphStyle` is `MutableParagraphStyle`.

```js
const { Application, TextField } = require('bare-ui-kit')
```

A class property is a static property under its UIKit name, and so is an object that a class shares, such as the shared application.

```js
Application.sharedApplication.connectedScenes
Screen.mainScreen
Pasteboard.generalPasteboard
Color.systemRedColor
```

A class that UIKit has in an immutable and a mutable form is bound as both, and the mutable one extends the immutable one. What UIKit hands back is wrapped as the immutable class, unless it is an object that already has a wrapper.

```js
const style = new MutableParagraphStyle()

style.alignment = TextAlignment.Center
```

An object lives as long as its wrapper, or as long as UIKit holds it, so nothing that manages memory is exposed. There is no `retain`, `release` or `autorelease`.

## Extensions

An addon that exposes a principal class for an app extension exposes the current extension instance as a static `current` property.

```js
const { NotificationServiceExtension } = require('bare-user-notifications')

const extension = NotificationServiceExtension.current
```

## Initializers

The constructor of a class is its designated initializer, such as `initWithFrame:` for a view, with its arguments flattened as for a method. An initializer that is the designated one with trailing arguments left out is the same constructor with fewer arguments, as for a method, and where UIKit also has `init`, the constructor takes no arguments for it.

```js
// initWithFrame:
const view = new View(0, 0, 100, 100)

// init, which for a view is initWithFrame: with a zero frame
const label = new Label()

// initWithWindowScene:
const window = new Window(Application.sharedApplication.connectedScenes[0])
```

A class with no initializer bound, or one that UIKit only makes itself, such as `UIApplication` or `UITouch`, throws a `TypeError` when constructed. So does a class that UIKit only makes through a factory method, such as `UIAlertController`.

Any other initializer is a static method under its own name, which returns a new instance.

A factory method is a static method named after the first part of its selector, as any other method is.

```js
// colorWithRed:green:blue:alpha:
Color.colorWithRed(1, 0, 0, 1)

// imageNamed:
Image.imageNamed('icon')

// alertControllerWithTitle:message:preferredStyle:
AlertController.alertControllerWithTitle('Title', 'Message', AlertController.Style.Alert)
```

## Properties

A property keeps its name and is a JavaScript property. A property whose getter UIKit names with `is`, such as `isEnabled`, keeps the name of the property, not of the getter. Where UIKit names the property itself with `is`, as it does `isFirstResponder`, that is its name. Where the name of the property collides with a member the wrapper inherits, such as `on` from `EventEmitter`, the property takes the name of its getter instead, so a switch has `isOn`.

```js
field.enabled = false
field.placeholder = 'Name'
view.isFirstResponder // `true` or `false`
```

A property that UIKit only reads is only read.

```js
window.keyWindow // `true` or `false`
```

A property that holds a struct, such as a `CGRect`, takes and returns a plain object with the same field names. Every field must be given, as UIKit has no partial struct.

```js
const { x, y, width, height } = view.frame

view.frame = { x: 0, y: 0, width: 100, height: 100 }
```

## Methods

A method is named after the first part of its selector, and its arguments keep their order. The labels of the other parts are dropped.

```js
// addSubview:
view.addSubview(child)
```

Selectors that share a first part share its name only where each extends the one before it, so the shorter ones are the longer ones with trailing arguments left out. Where they branch, each branch adds the label at which it leaves the others, and the selectors along a branch share that name in the same way. Selectors count across the class, its superclasses, its subclasses and the protocols it adopts, so a binding added later never renames a method. Selectors UIKit has deprecated do not count, and nor do the accessors of a property, as a property is not a method.

```js
// systemFontOfSize: and systemFontOfSize:weight:
Font.systemFontOfSize(17)
Font.systemFontOfSize(17, Font.Weight.Bold)

// insertSubview:atIndex:, insertSubview:belowSubview: and
// insertSubview:aboveSubview:
view.insertSubviewAtIndex(child, 0)
view.insertSubviewBelowSubview(child, sibling)

// positionFromPosition:offset: and positionFromPosition:inDirection:offset:
field.positionFromPositionOffset(field.beginningOfDocument, 5)

// registerForTraitChanges:withHandler:, registerForTraitChanges:withTarget:action:
// and registerForTraitChanges:withAction:
view.registerForTraitChangesWithHandler(['UITraitUserInterfaceStyle'], (view, previous) => {})
```

A struct argument is flattened into its fields, unless that is ambiguous. Flattening changes the arguments and never the name, so a selector that names the struct keeps that name.

```js
// moveToPoint:
path.moveToPoint(10, 10)

// convertPoint:toView:
view.convertPointToView(10, 10, null)
```

An argument can be left out only where UIKit has a method without it, as above. UIKit has no `endEditing` without its argument, so `endEditing(true)` always takes it.

A method with out parameters returns an object keyed by their names, with what the method returns, if anything, as `result`. Where the return value only says whether the out parameters were filled, the object holds the out parameters alone, and the method returns `null` instead when it fails.

```js
// getRed:green:blue:alpha:
const { red, green, blue, alpha } = color.getRed()
```

A completion handler that UIKit calls once, when the work is done, is not an argument. The method returns a promise instead, which resolves with the argument of the handler, and rejects with its `NSError` where it has one. A handler that UIKit calls more than once stays a function argument.

```js
// presentViewController:animated:completion:
await controller.presentViewController(alert, true)

// actionWithTitle:style:handler:
AlertAction.actionWithTitle('OK', AlertAction.Style.Default, (action) => {})
```

An instance method that returns nothing in UIKit returns the object it was called on, so calls can be chained.

```js
label.sizeToFit().setNeedsDisplay()
```

An argument of the wrong type throws a `TypeError` before UIKit is called. That includes an object of the wrong class, and `null` where UIKit does not take `nil`, which is wherever Swift's type for it is not optional. Only `null` stands for `nil`, so `undefined` throws.

```js
view.addSubview(Color.systemRedColor) // throws
```

A method that needs a newer iOS than the one the app runs on throws. A call throws when UIKit raises an exception for a reason that correct code can meet. Any other exception that UIKit raises, such as for an index out of range, is a bug, as in UIKit, and ends the process.

## Events

A delegate method that returns nothing becomes an event, named after the method without the name of the object that sends it. `scrollViewDidScroll:` is `didScroll` on a scroll view.

| Delegate method                | Event                |
| ------------------------------ | -------------------- |
| `scrollViewDidScroll:`         | `didScroll`          |
| `textFieldDidBeginEditing:`    | `didBeginEditing`    |
| `textFieldDidChangeSelection:` | `didChangeSelection` |
| `textViewDidChange:`           | `didChange`          |

An event passes every argument of the method except the object that sends it, as that is the object the listener is on. A struct is flattened as it is for a method.

An object whose delegate methods become events and answers is its own delegate, so it has no `delegate` property.

A method that a subclass overrides to be told of something, such as `viewDidLayoutSubviews`, becomes an event under the name of the method. The override still calls `super`, so UIKit behaves as it would without a listener.

A responder method that handles touches, such as `touchesBegan:withEvent:`, becomes an event too, named after the first part of its selector, and passes the touches and the `Event`. While something listens, the override does not call `super`, as an override that handles the touches would not, so they stop at that view.

```js
controller.on('viewDidLayoutSubviews', () => {})
view.on('touchesBegan', (touches, event) => touches[0].locationInView(view))
```

The action of a control is its `change` event, or its `click` event for a button, as the control events that UIKit sends it, such as `UIControlEventValueChanged`, say little about what happened. A text field sends `UIControlEventEditingChanged`, which is its `change` event too.

```js
toggle.on('change', () => toggle.isOn)
field.on('change', () => field.text)
```

UIKit is only asked to report an event while something listens to it.

A listener that throws is reported as an uncaught exception, which Bare's `uncaughtException` event can catch.

Only an object that this module creates can report events. One that UIKit creates, such as the view of a view controller before one is assigned, has nothing to report, so listening to it does nothing.

A notification is not an event. It is observed through the notification center of `bare-foundation`, and the names and `userInfo` keys of notifications that belong to classes this module does not wrap, such as `UIResponder`, are exported as constants.

```js
const { NotificationCenter } = require('bare-foundation')
const { KeyboardWillChangeFrameNotification } = require('bare-ui-kit')

NotificationCenter.defaultCenter.addObserverForName(
  KeyboardWillChangeFrameNotification,
  null,
  null,
  (notification) => {}
)
```

## Answers

A delegate method whose return value is an answer, such as whether to allow an edit, becomes a property that holds a function, under the same name as an event would have. The function receives the arguments of the method, as an event would, and returns the answer. While the property is `null`, UIKit's own answer applies.

```js
// textField:shouldChangeCharactersInRange:replacementString:
field.shouldChangeCharactersInRange = (location, length, string) => string !== ' '

// textFieldShouldReturn:
field.shouldReturn = () => false
```

An answer is not an event, as only one function can give it.

An answer that throws, or that returns a value of the wrong type, cannot throw back into UIKit. Its error is reported as an uncaught exception, which Bare's `uncaughtException` event can catch, and UIKit's own answer applies.

## Overrides

UIKit never sees a method that a JavaScript subclass overrides, so overriding one changes only what JavaScript sees.

## Values

A string is a JavaScript string, and an `NSArray` is an array.

Other values cross like this:

- `nil` is `null`, both ways.
- A class is its name as a string, such as `'UITraitUserInterfaceStyle'`.
- An `NSRange` is a `{ location, length }` object, as any struct is.
- An offset into text, as `UITextInput` counts it, is in UTF-16 code units, as a JavaScript string index is.

A method that takes an object also takes the wrapper of the same object from another addon that uses `bare-foundation-registry`.

An attributed string is the wrapper of `bare-foundation`, which binds `NSAttributedString`, both ways. The attribute keys that UIKit declares are `AttributedStringKey`, and a UIKit object crosses as an attribute value like any other.

```js
const { AttributedString } = require('bare-foundation')

const string = new AttributedString('Hello', {
  [AttributedStringKey.Font]: Font.systemFontOfSize(17),
  [AttributedStringKey.UnderlineStyle]: UnderlineStyle.Single
})
```

A layer comes back as the wrapper of `bare-core-animation`. A path and a color of Core Graphics cross both ways as the wrappers of `bare-core-graphics`.

```js
view.layer.cornerRadius = 8
view.layer.backgroundColor = Color.systemRedColor.CGColor

const path = new BezierPath().moveToPoint(0, 0).addLineToPoint(100, 100).CGPath
```

A name keeps UIKit's casing, acronyms included: `URL` and `nativeBounds`.

## Constants

The values of an enum or a set of flags are grouped under the class that Swift nests it in, as `UIKit.apinotes` gives it. The group is named after the enum without its prefix and the class name, cased as UIKit cases it. A value is named as Swift imports it, with its first letter in upper case. For most enums, that is the Objective-C name of the value without the name of the enum. So `UIViewContentMode`, which Swift nests in `UIView`, is `View.ContentMode`, `UIFontTextStyle`, which Swift nests in `UIFont`, is `Font.TextStyle`, and `NSFontAttributeName`, which Swift names `font`, is `AttributedStringKey.Font`.

```js
// UIViewContentModeScaleAspectFit
view.contentMode = View.ContentMode.ScaleAspectFit
```

An enum that Swift does not nest in a class, such as `NSTextAlignment` or `UIKeyboardType`, is exported by the module under its name. So is one that Swift nests in a class this module does not wrap, such as `NSAttributedString.Key`, which is `AttributedStringKey`, and a constant that belongs to such a class, such as a notification name of `UIResponder`.

```js
const { TextAlignment, KeyboardType, UserInterfaceStyle } = require('bare-ui-kit')
```

## Divergences

Some parts of UIKit are left out:

- `initWithFrame:` of `UIWindow`, which iOS 26 deprecates. A window is made for a scene, and its frame is set through `frame`.
