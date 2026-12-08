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

// `points` stays empty here: an extension point and its principal class ship
// with the feature package that owns them.
const extension = {
  prebuilds: {},
  points: {}
}

exports.extension = extension

extension.prebuilds['ios-arm64'] = () => {
  return {
    type: 'executable',
    path: require.asset('./prebuilds/ios-arm64/bare-extension', __filename),
    dependencies: []
  }
}

extension.prebuilds['ios-arm64-simulator'] = () => {
  return {
    type: 'executable',
    path: require.asset('./prebuilds/ios-arm64-simulator/bare-extension', __filename),
    dependencies: []
  }
}

extension.prebuilds['ios-x64-simulator'] = () => {
  return {
    type: 'executable',
    path: require.asset('./prebuilds/ios-x64-simulator/bare-extension', __filename),
    dependencies: []
  }
}
