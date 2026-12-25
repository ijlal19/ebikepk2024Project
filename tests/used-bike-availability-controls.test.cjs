const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const availabilityModule = { exports: {} };
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/ebikeWeb/utils/usedBikeAvailability.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { module: availabilityModule, exports: availabilityModule.exports, Date });
function mount({ admin = true, sold = false, confirm = true, fail = false } = {}) {
  const states = []; let cursor = 0; const calls = [];
  let ad = { id: 91, is_sold: sold, lastConfirmedAt: null, expiresAt: '2020-01-01' };
  const saved = { id: 91, is_sold: false, lastConfirmedAt: '2026-12-25', expiresAt: '2027-03-25' };
  const module = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync('src/ebikeWeb/sharedComponents/marketplaceActions/index.tsx', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX }
  }).outputText;
  vm.runInNewContext(source, {
    module, exports: module.exports, Date, Error, window: { confirm: () => confirm },
    require: name => name.endsWith('.scss') ? { default: {} } : name === 'react' ? { ...React, useState(initial) {
      const index = cursor++;
      if (!(index in states)) states[index] = initial;
      return [states[index], value => { states[index] = value; }];
    } } : name === 'react/jsx-runtime' ? require(name)
      : name.includes('marketplaceClient') ? { marketplaceClient: async (...args) => {
        calls.push(args); if (fail) throw new Error('Session expired. Please sign in again.');
        return { ...saved, is_sold: !args[2].available };
      } } : name.includes('usedBikeAvailability') ? availabilityModule.exports : name.includes('usedBikeDate') ? { formatUsedBikeLastUpdate: value => value ? new Date(value).toISOString().slice(0, 10) : 'Not available' } : {}
  });
  function render() { cursor = 0; return module.exports.RenewAd({ ad, admin, onRenew: changes => { ad = { ...ad, ...changes }; } }); }
  return { render, calls, get ad() { return ad; } };
}
function elements(tree) {
  if (Array.isArray(tree)) return tree.flatMap(elements);
  if (!tree || typeof tree !== 'object') return [];
  return [tree, ...elements(tree.props?.children)];
}
function text(tree) {
  if (Array.isArray(tree)) return tree.map(text).join(' ');
  if (!tree || typeof tree === 'boolean') return '';
  return typeof tree === 'object' ? text(tree.props?.children) : String(tree);
}
const buttons = tree => elements(tree).filter(node => node.type === 'button');
test('admin can confirm an old ad; server dates and sold status are reflected immediately', async () => {
  const app = mount(); const controls = buttons(app.render());
  assert.equal(controls.length, 2); assert.ok(controls.every(button => button.props.type === 'button'));
  const request = controls[0].props.onClick();
  assert.ok(buttons(app.render()).every(button => button.props.disabled));
  await request;
  assert.equal(app.calls[0][0], 'admin/used-bike-listings/91/availability');
  assert.equal(app.calls[0][1], 'POST'); assert.equal(app.calls[0][2].available, true); assert.equal(app.calls[0][3], true);
  assert.equal(app.ad.lastConfirmedAt, '2026-12-25'); assert.match(text(app.render()), /Active until 2027-03-25/);
});
test('marking sold updates status and disables repeated sold action; staff can explicitly reactivate', async () => {
  const app = mount(); await buttons(app.render())[1].props.onClick();
  assert.equal(app.calls[0][2].available, false); assert.equal(app.ad.is_sold, true);
  assert.equal(buttons(app.render())[1].props.disabled, true);
  assert.match(text(app.render()), /Confirm available again/);
  await buttons(app.render())[0].props.onClick(); assert.equal(app.ad.is_sold, false);
});
test('cancelled confirmation sends no request and changes no ad data', async () => {
  const app = mount({ confirm: false }); await buttons(app.render())[0].props.onClick();
  assert.equal(app.calls.length, 0); assert.equal(app.ad.lastConfirmedAt, null);
});
test('failed requests preserve status, expose the error and allow retry', async () => {
  const app = mount({ fail: true }); await buttons(app.render())[0].props.onClick();
  assert.equal(app.ad.lastConfirmedAt, null); assert.equal(app.ad.expiresAt, '2020-01-01');
  assert.match(text(app.render()), /Session expired/); assert.ok(buttons(app.render()).every(button => !button.props.disabled));
});
test('My Ads shows status without a seller self-confirmation button', () => {
  const app = mount({ admin: false }); assert.equal(buttons(app.render()).length, 0);
  assert.match(text(app.render()), /Our team confirms availability/);
});
