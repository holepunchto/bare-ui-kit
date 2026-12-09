const binding = require('../binding')
const { adopt } = require('./handle')
const wrap = require('./wrap')
const UIKitImage = require('./image')
const UIKitView = require('./view')

module.exports = exports = class UIKitImageView extends UIKitView {
  // `initWithFrame:`, or `init`, which is `initWithFrame:` with a zero frame.
  _init(...args) {
    const [x, y, width, height] = args.length === 0 ? [0, 0, 0, 0] : args

    return binding.imageViewInit(x, y, width, height)
  }

  get image() {
    return wrap(UIKitImage, binding.imageViewImage(this._tag))
  }

  set image(image) {
    binding.imageViewImage(this._tag, adopt(image))
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: UIKitImageView }
    }
  }
}
