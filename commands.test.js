// Run: node commands.test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const sandbox = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'commands.js'), 'utf8'), sandbox);
const run = (command, tool, isOriginal = true) => JSON.parse(JSON.stringify(
  sandbox.onBeforeCommand([{ command, isOriginal }], { machineState: { tool } }, {})));

assert.deepEqual(JSON.parse(JSON.stringify(sandbox.buildInitialConfig({}))), {});

const expected = ['G65 P508', 'G65 P110', 'G65 P160 Q7', 'G65 P500 Q7', '$#'];
for (const spelling of ['$TLS', ' $tls ']) {
  const out = run(spelling, 7);
  assert.deepEqual(out.map(c => c.command), expected);
  assert(out.every(c => c.isOriginal === false));
}

for (const other of ['M6 T3', 'T0 M6', '$H', '$TPW', 'G0 X1', '(MSG, $TLS)']) {
  assert.deepEqual(run(other, 7), [{ command: other, isOriginal: true }]);
}
assert.equal(run('$TLS', 7, false).length, 1);

for (const tool of [0, -1, undefined, null, NaN, 1.5, 'x']) {
  assert.throws(() => run('$TLS', tool), /no tool in the spindle/);
}
assert.throws(() => sandbox.onBeforeCommand([{ command: '$TLS', isOriginal: true }], undefined, {}), /no tool/);

console.log('ok');
