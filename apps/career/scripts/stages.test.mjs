// Stage pages' logic. Run: pnpm --filter @applyfields/career test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { firstStepTitle, groupByField, stageRoadmaps } from '../src/lib/stages.ts';

const list = [
  { slug: 'ca', for_stage: 'school', category_name: 'Commerce' },
  { slug: 'swe', for_stage: 'college', category_name: 'Software' },
  { slug: 'ds', for_stage: 'college', category_name: 'Software' },
  { slug: 'x', for_stage: 'college', category_name: null },
];

test('stageRoadmaps filters school/college and keeps all for working', () => {
  assert.deepEqual(stageRoadmaps(list, 'school').map((r) => r.slug), ['ca']);
  assert.deepEqual(stageRoadmaps(list, 'college').map((r) => r.slug), ['swe', 'ds', 'x']);
  assert.equal(stageRoadmaps(list, 'working').length, 4);
});

test('firstStepTitle picks the lowest sort_order step of the stage', () => {
  const steps = [
    { stage: 'early_career', sort_order: 9, title: 'Later job' },
    { stage: 'school', sort_order: 2, title: 'Pick PCB' },
    { stage: 'early_career', sort_order: 7, title: 'First job' },
  ];
  assert.equal(firstStepTitle({ steps }, 'working'), 'First job');
  assert.equal(firstStepTitle({ steps }, 'school'), 'Pick PCB');
  assert.equal(firstStepTitle({ steps }, 'college'), null);
  assert.equal(firstStepTitle(null, 'school'), null);
});

test('groupByField orders by size, missing field goes to Other', () => {
  const groups = groupByField(list);
  assert.deepEqual(groups.map(([name, items]) => [name, items.length]), [['Software', 2], ['Commerce', 1], ['Other', 1]]);
});
