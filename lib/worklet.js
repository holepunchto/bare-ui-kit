const SystemLog = require('bare-system-logger')
const Console = require('bare-console')

// A worklet has no stdout a host could read, so its console goes to the
// system log.
global.console = new Console(new SystemLog())
