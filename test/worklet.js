const { test } = require('bare-tap')

// Runs inside a worklet started by `fixtures/host.m`.
test('a worklet runs its bundle', (t) => {
  t.ok(Bare.argv[0].endsWith('app.bundle'), 'argv[0] is the bundle')
})
