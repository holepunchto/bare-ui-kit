const { execFileSync } = require('child_process')

// Runs on this machine after the run: the worklet's console goes to the
// system log of the device, which the app cannot read, so it is checked here.
module.exports = function after({ device }, start) {
  const log = execFileSync(
    'xcrun',
    [
      'simctl',
      'spawn',
      device.id,
      'log',
      'show',
      '--start',
      start,
      '--info',
      '--predicate',
      'eventMessage == "worklet-hello"',
      '--style',
      'compact'
    ],
    { encoding: 'utf8' }
  )

  if (!log.includes('worklet-hello')) {
    throw new Error('The worklet did not log to the system log')
  }
}
