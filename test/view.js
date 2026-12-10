const { test } = require('bare-tap')
const { Color, View, UserInterfaceStyle } = require('..')
const { open, Pointer, afterAnimationFrame } = require('./helpers')

test('sets the frame and bounds', (t) => {
  const view = new View(10, 20, 30, 40)

  t.deepStrictEqual(view.frame, { x: 10, y: 20, width: 30, height: 40 }, 'initial frame')
  t.deepStrictEqual(view.bounds, { x: 0, y: 0, width: 30, height: 40 }, 'initial bounds')

  view.frame = { x: 1, y: 2, width: 3, height: 4 }

  t.deepStrictEqual(view.frame, { x: 1, y: 2, width: 3, height: 4 }, 'frame')

  view.bounds = { x: 5, y: 6, width: 3, height: 4 }

  t.deepStrictEqual(view.bounds, { x: 5, y: 6, width: 3, height: 4 }, 'bounds')
  t.deepStrictEqual(view.frame, { x: 1, y: 2, width: 3, height: 4 }, 'frame unchanged')
})

test('takes every field of a struct', (t) => {
  const view = new View()

  t.throws(() => {
    view.frame = { x: 1, y: 2, width: 3 }
  }, TypeError)

  t.throws(() => new View(1, 2), TypeError)
})

test('builds a hierarchy', (t) => {
  const parent = new View()
  const a = new View()
  const b = new View()

  t.equal(a.superview, null, 'no superview')
  t.deepStrictEqual(parent.subviews, [], 'no subviews')

  parent.addSubview(a)
  parent.addSubview(b)

  t.ok(a.superview === parent, 'same superview wrapper')
  t.equal(parent.subviews.length, 2, 'two subviews')
  t.ok(parent.subviews[0] === a, 'first subview')
  t.ok(parent.subviews[1] === b, 'second subview')

  a.removeFromSuperview()

  t.equal(a.superview, null, 'removed')
  t.equal(parent.subviews.length, 1, 'one subview')
  t.ok(parent.subviews[0] === b, 'remaining subview')
})

test('orders subviews', (t) => {
  const parent = new View()
  const a = new View()
  const b = new View()
  const c = new View()
  const d = new View()

  parent.addSubview(a)
  parent.insertSubviewAtIndex(b, 0)
  parent.insertSubviewAboveSubview(c, b)
  parent.insertSubviewBelowSubview(d, b)

  const subviews = parent.subviews

  t.ok(subviews[0] === d, 'below')
  t.ok(subviews[1] === b, 'at index')
  t.ok(subviews[2] === c, 'above')
  t.ok(subviews[3] === a, 'added')
})

test('moves a view to another superview', (t) => {
  const first = new View()
  const second = new View()
  const view = new View()

  first.addSubview(view)
  second.addSubview(view)

  t.ok(view.superview === second, 'new superview')
  t.deepStrictEqual(first.subviews, [], 'left the old superview')
  t.equal(second.subviews.length, 1, 'joined the new superview')
})

test('converts points between views', (t) => {
  const parent = new View(0, 0, 200, 200)
  const child = new View(30, 40, 50, 50)

  parent.addSubview(child)

  t.deepStrictEqual(child.convertPointToView(5, 5, parent), { x: 35, y: 45 }, 'to the parent')
  t.deepStrictEqual(child.convertPointFromView(35, 45, parent), { x: 5, y: 5 }, 'from the parent')
})

test('sizes a view to fit', (t) => {
  const view = new View(0, 0, 30, 40)

  t.deepStrictEqual(view.sizeThatFits(100, 100), { width: 30, height: 40 })
})

test('sets the appearance', (t) => {
  const view = new View()

  view.hidden = true
  view.alpha = 0.5
  view.clipsToBounds = true

  t.equal(view.hidden, true, 'hidden')
  t.equal(view.alpha, 0.5, 'alpha')
  t.equal(view.clipsToBounds, true, 'clips')

  const color = Color.systemRedColor

  view.backgroundColor = color

  t.ok(view.backgroundColor === color, 'same color wrapper')

  view.backgroundColor = null

  t.equal(view.backgroundColor, null, 'no color')
})

test('overrides the interface style', async (t) => {
  const { controller } = open(t)
  const view = controller.view

  const changes = []

  const registration = view.registerForTraitChangesWithHandler(
    ['UITraitUserInterfaceStyle'],
    (changed, previous) => changes.push([changed, previous.userInterfaceStyle])
  )

  view.overrideUserInterfaceStyle = UserInterfaceStyle.Dark

  t.equal(view.overrideUserInterfaceStyle, UserInterfaceStyle.Dark, 'override')

  await afterAnimationFrame()

  t.equal(view.traitCollection.userInterfaceStyle, UserInterfaceStyle.Dark, 'effective')
  t.equal(changes.length, 1, 'reported')
  t.ok(changes[0][0] === view, 'to the view')
  t.notEqual(changes[0][1], UserInterfaceStyle.Dark, 'with the previous traits')

  view.unregisterForTraitChanges(registration)
  view.overrideUserInterfaceStyle = UserInterfaceStyle.Light

  await afterAnimationFrame()

  t.equal(changes.length, 1, 'not after unregistering')
})

test('registers only for traits that exist', (t) => {
  const view = new View()

  t.throws(() => view.registerForTraitChangesWithHandler(['NoSuchTrait'], () => {}), TypeError)
})

test('touches a view with the pointer', async (t) => {
  const { controller } = open(t)
  const root = controller.view
  const pointer = new Pointer()

  t.teardown(() => pointer.destroy())

  const view = new View(40, 100, 100, 80)

  root.addSubview(view)

  const events = []
  const touches = new Set()

  for (const name of ['touchesBegan', 'touchesMoved', 'touchesEnded']) {
    view.on(name, (changed, event) => {
      t.equal(changed.length, 1, 'one changed touch')
      t.ok(event.allTouches.includes(changed[0]), 'in the event')

      const { x, y } = changed[0].locationInView(view)

      events.push([name, x, y])
      touches.add(changed[0])
    })
  }

  await pointer.down(view, 10, 10)
  await pointer.move(view, 50, 40)
  await pointer.move(view, 90, 70)
  await pointer.up()

  t.deepStrictEqual(
    events,
    [
      ['touchesBegan', 10, 10],
      ['touchesMoved', 50, 40],
      ['touchesMoved', 90, 70],
      ['touchesEnded', 90, 70]
    ],
    'events'
  )
  t.equal(touches.size, 1, 'the same touch throughout')
})
