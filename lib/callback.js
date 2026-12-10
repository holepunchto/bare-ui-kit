// Converts the arguments of a function that native code calls. Anything that is
// not a function is passed on as it is, so that native code rejects it.
module.exports = function callback(fn, convert) {
  if (typeof fn !== 'function') return fn

  return (...args) => fn(...convert(...args))
}
