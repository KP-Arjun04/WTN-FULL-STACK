import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from './calculator.js';
test('calculates total and average', () => assert.deepEqual(calculate(['80','60']), { total: 140, average: 70, result: 'Pass' }));
test('rejects invalid marks', () => assert.throws(() => calculate(['101'])));
