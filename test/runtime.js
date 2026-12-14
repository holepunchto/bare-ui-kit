require.asset = require('require-asset')

// The runtime of the end-to-end worklet test: the app runtime plus the host
// in `test/host.m`.
const prebuilds = {}

exports.prebuilds = prebuilds

for (const host of ['ios-arm64', 'ios-arm64-simulator', 'ios-x64-simulator']) {
  prebuilds[host] = () => {
    return {
      type: 'executable',
      path: require.asset(`./prebuilds/${host}/bare-test`, __filename),
      dependencies: []
    }
  }
}
