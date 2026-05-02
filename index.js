// This file intentionally left as a no-op shim.
//
// The project entrypoint is src/index.ts (compiled to dist/index.js by `npm run build`).
// `package.json` "main" points to dist/index.js directly. This file exists only to
// avoid breaking any external tooling that may still reference `index.js` at the
// repo root; it lazily re-exports the compiled output if it exists.
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  module.exports = require('./dist/index.js');
} catch (err) {
  if (!err || err.code !== 'MODULE_NOT_FOUND') {
    throw err;
  }
  // dist/ has not been built yet. Export an empty object so requiring this file
  // does not crash; consumers should run `npm run build` first or use src/index.ts.
  module.exports = {};
}
