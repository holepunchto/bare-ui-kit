const { test } = require('bare-tap')
const { AttributedString } = require('bare-foundation')
const {
  ActivityIndicatorView,
  AlertAction,
  AlertController,
  AttributedStringKey,
  Color,
  Label,
  Switch,
  TextField,
  TextView
} = require('..')
const { open, Pointer } = require('./helpers')

test('toggles a switch', (t) => {
  const control = new Switch()

  t.equal(control.isOn, false, 'off')

  control.isOn = true

  t.equal(control.isOn, true, 'on')

  control.enabled = false

  t.equal(control.enabled, false, 'disabled')
})

test('toggles a switch with the pointer', async (t) => {
  const { controller } = open(t)
  const root = controller.view
  const pointer = new Pointer()

  t.teardown(() => pointer.destroy())

  const control = new Switch(40, 100, 0, 0)

  root.addSubview(control)

  let changes = 0

  control.on('change', () => changes++)

  await pointer.tap(control)

  t.equal(changes, 1, 'changed')
  t.equal(control.isOn, true, 'on')
})

test('does not toggle a disabled switch with the pointer', async (t) => {
  const { controller } = open(t)
  const root = controller.view
  const pointer = new Pointer()

  t.teardown(() => pointer.destroy())

  const control = new Switch(40, 100, 0, 0)

  control.enabled = false

  root.addSubview(control)

  let changes = 0

  control.on('change', () => changes++)

  await pointer.tap(control)

  t.equal(changes, 0, 'not changed')
  t.equal(control.isOn, false, 'off')
})

test('round trips the text of a field', (t) => {
  const field = new TextField()

  t.equal(field.placeholder, null, 'no placeholder')

  field.placeholder = 'Name'
  field.text = 'Grüße 👋'

  t.equal(field.placeholder, 'Name', 'placeholder')
  t.equal(field.text, 'Grüße 👋', 'text')
})

test('sets an attributed placeholder of a field', (t) => {
  const field = new TextField()
  const color = Color.systemRedColor

  field.attributedPlaceholder = new AttributedString('Name', {
    [AttributedStringKey.ForegroundColor]: color
  })

  const placeholder = field.attributedPlaceholder

  t.equal(placeholder.string, 'Name', 'string')
  t.ok(
    placeholder.attributesAtIndexEffectiveRange(0).result[AttributedStringKey.ForegroundColor] ===
      color,
    'colour'
  )
})

test('selects text in a field', (t) => {
  const field = new TextField()

  field.text = 'Hello world'

  const start = field.positionFromPositionOffset(field.beginningOfDocument, 6)

  field.selectedTextRange = field.textRangeFromPosition(start, field.endOfDocument)

  const range = field.selectedTextRange

  t.equal(field.offsetFromPosition(field.beginningOfDocument, range.start), 6, 'start')
  t.equal(field.offsetFromPosition(range.start, range.end), 5, 'length')
  t.equal(field.positionFromPositionOffset(field.endOfDocument, 1), null, 'past the end')
})

test('focuses a text field with the pointer', async (t) => {
  const { controller } = open(t)
  const root = controller.view
  const pointer = new Pointer()

  t.teardown(() => pointer.destroy())

  const field = new TextField(40, 100, 200, 40)

  root.addSubview(field)

  let edits = 0

  field.on('didBeginEditing', () => edits++)

  await pointer.tap(field)

  t.equal(edits, 1)
})

test('round trips the text of a text view', (t) => {
  const view = new TextView()

  view.text = 'One\nTwo'
  view.editable = false

  t.equal(view.text, 'One\nTwo', 'text')
  t.equal(view.editable, false, 'not editable')
})

test('grows a label with its text', (t) => {
  const label = new Label()

  label.text = 'A'
  label.sizeToFit()

  const short = label.frame.width

  label.text = 'A much longer string'
  label.sizeToFit()

  t.ok(short > 0, 'sized')
  t.ok(label.frame.width > short, 'grown')
})

test('animates an activity indicator', (t) => {
  const indicator = new ActivityIndicatorView()

  indicator.hidesWhenStopped = true

  t.equal(indicator.hidden, true, 'hidden while stopped')

  indicator.startAnimating()

  t.equal(indicator.animating, true, 'animating')
  t.equal(indicator.hidden, false, 'shown while animating')
})

test('makes an alert with actions', (t) => {
  const action = AlertAction.actionWithTitle('OK', AlertAction.Style.Cancel, null)

  t.equal(action.title, 'OK', 'title')
  t.equal(action.style, AlertAction.Style.Cancel, 'style')

  const alert = AlertController.alertControllerWithTitle('Title', null, AlertController.Style.Alert)

  alert.addAction(action)

  t.ok(alert instanceof AlertController, 'controller')
  t.throws(() => AlertAction.actionWithTitle('OK', AlertAction.Style.Default, 'handler'), TypeError)
})
