const binding = require('../binding')

// The mask follows the listeners and the answers, so native code only calls
// into JavaScript when something listens or answers. The maps are inherited, so
// a subclass keeps the events and answers of its parent.
module.exports = exports = function observe(target) {
  const events = target.constructor._events

  target._mask = 0

  update(target, target.constructor._always || 0)

  if (events === undefined) return

  target.on('newListener', (name) => {
    const bit = events[name]

    if (bit === undefined) return

    update(target, target._mask | bit)
  })

  target.on('removeListener', (name) => {
    const bit = events[name]

    if (bit === undefined || target.listenerCount(name) > 0) return

    update(target, target._mask & ~bit)
  })
}

exports.answer = function answer(target, name, answers) {
  const bit = target.constructor._answers[name]

  update(target, answers ? target._mask | bit : target._mask & ~bit)
}

function update(target, mask) {
  if (mask === target._mask) return

  target._mask = mask

  binding.eventMask(target._tag, mask)
}
