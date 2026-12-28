import test from 'node:test';
import assert from 'node:assert/strict';
import { readRoute, routeFor, workspaceTabs } from '../src/routes.js';

test('public pages and workspace tabs have reloadable URLs', () => {
  for (const page of ['shop','grower','buyers','story','workspace','terms','privacy','refunds'])
    assert.equal(readRoute(routeFor(page)).view,page);
  assert.deepEqual(readRoute(routeFor('workspace','listings')), {view:'workspace',tab:'listings'});
  assert.deepEqual(readRoute('/workspace/orders/'), {view:'workspace',tab:'orders'});
  assert.equal(readRoute('/unknown').view,'not-found');
});

test('workspace tabs follow account roles', () => {
  assert.ok(workspaceTabs('FARMER').includes('listings'));
  assert.ok(!workspaceTabs('CUSTOMER').includes('listings'));
  assert.ok(!workspaceTabs('CUSTOMER').includes('sourcing'));
  for (const role of ['RETAILER','WHOLESALER']) assert.ok(workspaceTabs(role).includes('sourcing'));
});
