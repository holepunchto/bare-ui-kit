const { test } = require('bare-tap')
const fs = require('bare-fs')
const os = require('bare-os')
const path = require('bare-path')

// Ships the worklet bundle with the test app; `fixtures/host.m` starts it.
require.asset('./fixtures/worklet.bundle')

const markers = ['worklet-init-refused', 'worklet-ran', 'worklet-exited', 'worklet-terminated']

test('worklet runs its bundle, exits, and exits when terminated', async (t) => {
  t.teardown(() => {
    for (const name of markers) fs.rmSync(path.join(os.tmpdir(), name), { force: true })
  })

  await marker('worklet-init-refused')
  t.pass('init refuses a platform option it cannot apply')
  t.ok((await marker('worklet-ran')).endsWith('worklet.bundle'), 'argv[0] is the bundle')
  await marker('worklet-exited')
  await marker('worklet-terminated')
  t.pass('exit fired for both worklets')
})

async function marker(name) {
  const file = path.join(os.tmpdir(), name)

  for (let i = 0; i < 100; i++) {
    try {
      return fs.readFileSync(file, 'utf8')
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
  }

  throw new Error(`No marker '${name}' after 10 s`)
}
