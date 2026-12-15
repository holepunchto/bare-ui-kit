// Runs on this machine before the app launches: the moment the system log
// is read from afterwards, so an earlier run's lines do not count.
module.exports = function before() {
  const now = new Date()

  const pad = (n) => String(n).padStart(2, '0')

  return (
    `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ` +
    `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
  )
}
