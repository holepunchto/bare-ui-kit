const { test } = require('bare-tap')
const { Application, Screen, View, ViewController, WindowScene } = require('..')
const { open, afterAnimationFrame } = require('./helpers')

test('fills its scene', (t) => {
  const { window } = open(t)

  t.equal(window.keyWindow, true, 'key')
  t.ok(window.windowScene === Application.sharedApplication.connectedScenes[0], 'scene')
  t.deepStrictEqual(window.frame, Screen.mainScreen.bounds, 'frame')
})

test('wraps a connected scene as the class it is', (t) => {
  const [scene] = Application.sharedApplication.connectedScenes

  t.ok(scene instanceof WindowScene, 'window scene')
  t.ok(scene.screen === Screen.mainScreen, 'screen')
})

test('cannot create the application', (t) => {
  t.throws(() => new Application(), TypeError)
})

test('replaces its root view controller', async (t) => {
  const { window, controller } = open(t)

  t.ok(window.rootViewController === controller, 'same wrapper')

  await afterAnimationFrame()

  const other = new ViewController()

  window.rootViewController = other

  t.ok(window.rootViewController === other, 'replaced')
})

test('is the window of the views in it', (t) => {
  const { window, controller } = open(t)

  const view = new View()

  t.equal(view.window, null, 'none before')

  controller.view.addSubview(view)

  t.ok(view.window === window, 'same wrapper')

  view.removeFromSuperview()

  t.equal(view.window, null, 'none after')
})

test('a timer set from a display link callback fires on time', async (t) => {
  // The frame resolves from a display link, outside the loop of the runtime.
  await afterAnimationFrame()

  const start = Date.now()

  await new Promise((resolve) => setTimeout(resolve, 100))

  t.ok(Date.now() - start < 1000, `fired after ${Date.now() - start} ms`)
})
