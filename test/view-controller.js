const { test } = require('bare-tap')
const { View, ViewController } = require('..')
const { open, afterAnimationFrame } = require('./helpers')

test('keeps its view', (t) => {
  const controller = new ViewController()

  t.ok(controller.view !== null, 'has a view')
  t.ok(controller.view === controller.view, 'same wrapper')

  const view = new View()

  controller.view = view

  t.ok(controller.view === view, 'replaced')
})

test('presents and dismisses a controller', async (t) => {
  const { controller } = open(t)

  await afterAnimationFrame()

  const presented = new ViewController()

  await new Promise((resolve) => controller.presentViewController(presented, false, resolve))

  t.ok(controller.presentedViewController === presented, 'presented')

  await new Promise((resolve) => controller.dismissViewControllerAnimated(false, resolve))

  t.equal(controller.presentedViewController, null, 'dismissed')
})

test('emits after laying out its view', async (t) => {
  const { controller } = open(t)

  await afterAnimationFrame()

  let layouts = 0

  controller.on('viewDidLayoutSubviews', () => layouts++)
  controller.view.setNeedsLayout()

  t.equal(layouts, 0, 'not before')

  await afterAnimationFrame()

  t.equal(layouts, 1, 'after')
})
