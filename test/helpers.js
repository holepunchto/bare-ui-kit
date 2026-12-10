const DisplayLink = require('bare-core-animation/display-link')
const RunLoop = require('bare-foundation/run-loop')
const Touch = require('bare-ui-kit-touch')
const { Application, ViewController, Window } = require('..')

exports.open = function open(t) {
  const window = new Window(Application.sharedApplication.connectedScenes[0])
  const controller = new ViewController()

  window.rootViewController = controller
  window.makeKeyAndVisible()

  t.teardown(() => {
    window.hidden = true
  })

  return { window, controller }
}

// A display link is only reached weakly, so one that is still ticking is kept
// here.
const links = new Set()

// The frame after the next one only starts once the next one, which has every
// change made before the call, has been laid out and drawn. A display link
// ticks before the changes made since the last tick are committed, so they are
// part of the frame that follows.
exports.afterAnimationFrame = function afterAnimationFrame() {
  const link = DisplayLink.displayLinkWithTarget()

  let frames = 2

  links.add(link)

  return new Promise((resolve) => {
    link.on('tick', () => {
      if (--frames > 0) return

      links.delete(link)
      link.invalidate()

      resolve()
    })

    link.addToRunLoop(RunLoop.mainRunLoop, RunLoop.Mode.Common)
  })
}

// One simulated finger. Points are in the coordinates of the view they are
// given for, and default to its middle.
exports.Pointer = class Pointer {
  constructor() {
    this._touch = null
  }

  async down(view, x, y) {
    if (this._touch !== null) throw new Error('Pointer is already down')

    const point = convert(view, x, y)

    this._touch = Touch.begin(view.window, point.x, point.y)

    await exports.afterAnimationFrame()
  }

  async move(view, x, y) {
    if (this._touch === null) throw new Error('Pointer is not down')

    const point = convert(view, x, y)

    this._touch.move(point.x, point.y)

    await exports.afterAnimationFrame()
  }

  async up() {
    if (this._touch === null) throw new Error('Pointer is not down')

    this._touch.end()
    this._touch = null

    await exports.afterAnimationFrame()
  }

  // UIKit controls only see a press that lasts past a frame.
  async tap(view, x, y) {
    await this.down(view, x, y)
    await this.up()
  }

  destroy() {
    if (this._touch !== null) this._touch.end()

    this._touch = null
  }
}

function convert(view, x, y) {
  const { width, height } = view.bounds

  if (x === undefined) x = width / 2
  if (y === undefined) y = height / 2

  return view.convertPointToView(x, y, null)
}
