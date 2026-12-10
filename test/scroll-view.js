const { test } = require('bare-tap')
const { ScrollView } = require('..')
const { open, Pointer } = require('./helpers')

function scroll(t) {
  const { controller } = open(t)

  const scrollView = new ScrollView(0, 0, 200, 100)
  scrollView.contentInsetAdjustmentBehavior = ScrollView.ContentInsetAdjustmentBehavior.Never
  scrollView.contentSize = { width: 200, height: 1000 }

  controller.view.addSubview(scrollView)

  return scrollView
}

test('sets the content size', (t) => {
  const scrollView = scroll(t)

  t.deepStrictEqual(scrollView.contentSize, { width: 200, height: 1000 })
})

test('emits when scrolled', (t) => {
  const scrollView = scroll(t)

  const offsets = []

  scrollView.on('didScroll', () => offsets.push(scrollView.contentOffset))
  scrollView.contentOffset = { x: 0, y: 300 }

  t.deepStrictEqual(offsets, [{ x: 0, y: 300 }], 'offset')
  t.deepStrictEqual(scrollView.contentOffset, { x: 0, y: 300 }, 'content offset')
  t.equal(scrollView.bounds.y, 300, 'bounds')
})

test('emits to a listener added after removing every listener', (t) => {
  const scrollView = scroll(t)

  let scrolls = 0

  scrollView.removeAllListeners()
  scrollView.on('didScroll', () => scrolls++)
  scrollView.contentOffset = { x: 0, y: 300 }

  t.equal(scrolls, 1)
})

test('scrolls a scroll view with the pointer', async (t) => {
  const { controller } = open(t)
  const root = controller.view
  const pointer = new Pointer()

  t.teardown(() => pointer.destroy())

  const scrollView = new ScrollView(40, 100, 200, 300)

  scrollView.contentInsetAdjustmentBehavior = ScrollView.ContentInsetAdjustmentBehavior.Never
  scrollView.contentSize = { width: 200, height: 1000 }

  root.addSubview(scrollView)

  let scrolls = 0

  scrollView.on('didScroll', () => scrolls++)

  // The content moves with the touch, so the touch is placed relative to the root.
  await pointer.down(root, 140, 350)

  for (let y = 330; y >= 150; y -= 20) await pointer.move(root, 140, y)

  await pointer.up()

  t.ok(scrolls > 0, 'scrolled')
  t.ok(scrollView.contentOffset.y > 100, 'down the content')
})
