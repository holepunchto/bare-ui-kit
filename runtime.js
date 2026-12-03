require.asset = require('require-asset')

const prebuilds = {}

exports.prebuilds = prebuilds

prebuilds['ios-arm64'] = () => {
  return {
    type: 'executable',
    path: require.asset('./prebuilds/ios-arm64/bare', __filename),
    dependencies: []
  }
}

prebuilds['ios-arm64-simulator'] = () => {
  return {
    type: 'executable',
    path: require.asset('./prebuilds/ios-arm64-simulator/bare', __filename),
    dependencies: []
  }
}

prebuilds['ios-x64-simulator'] = () => {
  return {
    type: 'executable',
    path: require.asset('./prebuilds/ios-x64-simulator/bare', __filename),
    dependencies: []
  }
}
