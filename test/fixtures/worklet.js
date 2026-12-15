const fs = require('bare-fs')
const os = require('bare-os')
const path = require('bare-path')

// The worklet of the end-to-end test: leave a marker and exit.
fs.writeFileSync(path.join(os.tmpdir(), 'worklet-ran'), Bare.argv[0])
