// Only the CPU world and film are copied. Preserve identity inside the
// copy (pollen borrows pool arrays, each brush has a well), prototypes,
// typed views and the present position of each random stream.
export function fork(source) {
  const seen = new Map();
  function copy(x, key = 'root') {
    if (!x || (typeof x !== 'object' && typeof x !== 'function')) return x;
    if (seen.has(x)) return seen.get(x);
    let value;
    if (typeof x === 'function') {
      if (typeof x.fork !== 'function') throw Error('Cannot copy callback at ' + key);
      value = x.fork();
    } else if (x instanceof ArrayBuffer) value = x.slice(0);
    else if (ArrayBuffer.isView(x)) value = new x.constructor(copy(x.buffer), x.byteOffset, x.length);
    else {
      if (Object.prototype.toString.call(x) !== '[object Object]' && !Array.isArray(x)) {
        throw Error('Unsupported ' + x.constructor.name + ' at ' + key);
      }
      value = Array.isArray(x) ? [] : Object.create(Object.getPrototypeOf(x));
      seen.set(x, value);
      for (const key of Object.keys(x)) value[key] = copy(x[key], key);
      return value;
    }
    seen.set(x, value);
    return value;
  }
  return typeof source?.fork === 'function' ? source.fork(copy) : copy(source);
}
