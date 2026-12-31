import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { normalize, financials, anomalies, overview, toLakh, story } from '../src/data.js';
const records = normalize(JSON.parse(fs.readFileSync(new URL('../src/filings.json', import.meta.url))));
const rows = financials(records);
test('keeps all 19 records', () => assert.equal(records.length, 19));
test('converts units', () => { assert.equal(toLakh(1840000, 'rupees'), 18.4); assert.equal(toLakh(6.38, 'crores'), 638); });
test('matches every yearly figure', () => assert.deepEqual(rows.map(r => [r.revenue, r.profit]),
  [[18.4,-3.1],[96.4,4.1],[214.7,18.2],[198.3,-22.6],[null,null],[412.9,29.8],[638,54],[8.91,0.77],[1124.6,102.3]]));
test('keeps the original FY22 values', () => assert.equal(rows[5].original.revenue, 402.9));
test('no growth across a gap', () => assert.equal(rows[5].revenueGrowth, null));
test('finds the six anomalies', () => assert.equal(anomalies(records, rows).length, 6));
test('current directors and age', () => { const o = overview(records, rows, new Date('2026-12-31')); assert.deepEqual(o.directors, ['Meera Joshi','Farah Khan']); assert.equal(o.age, 10); });
test('story follows the data', () => assert.deepEqual(story(rows).map(c => c.fy), ['2016-17','2019-20','2020-21','2021-22','2023-24','2024-25']));
