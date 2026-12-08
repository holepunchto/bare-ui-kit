const binding = require('../binding')

const errors = {
  ERR_WORKLET_FINISHED() {
    const err = new Error('Worklet already finished')
    err.code = 'ERR_WORKLET_FINISHED'
    return err
  },
  ERR_WORKLET_RESULT() {
    const err = new Error('Worklet result is not JSON-compatible')
    err.code = 'ERR_WORKLET_RESULT'
    return err
  }
}

// The worklet object is initialized at require time, so it exists before any
// user code runs and a plain app instance fails loudly instead of silently
// lacking a worklet.
exports.trigger = JSON.parse(binding.workletTrigger())

let finished = false

exports.finish = function finish(result) {
  if (finished) throw errors.ERR_WORKLET_FINISHED()

  if (result !== undefined) check(result)

  binding.workletFinish(result === undefined ? null : JSON.stringify(result))

  finished = true

  Bare.exit(0)
}

exports.storage = {
  get path() {
    return binding.workletStoragePath()
  }
}

// The runner shape of a wrapped bundle: user code runs through here, so
// synchronous failures, uncaught errors and an exit without finish() are
// reported and fail the instance instead of aborting or succeeding quietly.
exports._run = function _run(load) {
  Bare.on('uncaughtException', onerror).on('unhandledRejection', onerror).on('exit', onexit)

  try {
    load()
  } catch (err) {
    onerror(err)
  }
}

function onerror(err) {
  console.error('Worklet error: %o', err)

  Bare.exit(1)
}

function onexit() {
  if (!finished) Bare.exitCode = 1
}

// JSON.stringify silently drops or rewrites what it cannot represent. The rule
// is that non-convertible values fail loudly instead of disappearing.
function check(value) {
  switch (typeof value) {
    case 'boolean':
    case 'string':
      return
    case 'number':
      if (Number.isFinite(value)) return
      break
    case 'object': {
      if (value === null) return

      if (Array.isArray(value)) {
        for (const element of value) check(element)
        return
      }

      const prototype = Object.getPrototypeOf(value)

      if (prototype === Object.prototype || prototype === null) {
        for (const key of Object.keys(value)) check(value[key])
        return
      }

      break
    }
  }

  throw errors.ERR_WORKLET_RESULT()
}
