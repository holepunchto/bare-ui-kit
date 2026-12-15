const fs = require('bare-fs')
const os = require('bare-os')
const path = require('bare-path')

// The worklet of the end-to-end test: say hello, leave a marker and exit.
console.log('worklet-hello')

fs.writeFileSync(path.join(os.tmpdir(), 'worklet-ran'), Bare.argv[0])
