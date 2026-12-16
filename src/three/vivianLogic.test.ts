import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UI_COPY,
  VIVIAN_COMMAND_GROUPS,
  VIVIAN_COMMANDS,
  VIVIAN_FEATURES,
  VIVIAN_SYSTEM_LAYERS,
  computeCoreKinematics,
  computeLayerExplosion,
  computeScrollStage,
  dampValue,
} from './vivianLogic';

test('computeScrollStage frames hero right, architecture 100% exploded centered, and commands clear on right', () => {
  const hero = computeScrollStage(0, false);
  assert.equal(hero.section, 'hero');
  assert.ok(hero.modelX > 1.2);
  assert.equal(hero.scrollExplode, 0);

  const arch = computeScrollStage(0.58, false);
  assert.equal(arch.section, 'architecture');
  assert.equal(arch.modelX, 0);
  assert.equal(arch.scrollExplode, 1.0);

  const cmds = computeScrollStage(0.92, false);
  assert.equal(cmds.section, 'commands');
  assert.ok(cmds.modelX >= 1.7);
});

test('computeLayerExplosion returns zero at rest and fans 5 system layers symmetrically', () => {
  const rest = computeLayerExplosion(0, 5, 0);
  assert.equal(rest.y, 0);
  assert.equal(rest.z, 0);

  const back = computeLayerExplosion(0, 5, 1);
  const front = computeLayerExplosion(4, 5, 1);
  assert.ok(back.z < -1.5 && front.z > 1.5);
  assert.ok(Math.abs(back.z + front.z) < 1e-6);
});

test('computeCoreKinematics accelerates smoothly during boost', () => {
  const base = computeCoreKinematics(2.0, false);
  const boosted = computeCoreKinematics(2.0, true);
  assert.ok(boosted.innerPrismAngle > base.innerPrismAngle);
  assert.ok(boosted.pulseStrength >= 0.1 && boosted.pulseStrength <= 1.0);
});

test('Vivian system layers, features, 50 official commands, and requested hero copy are complete', () => {
  assert.equal(VIVIAN_SYSTEM_LAYERS.length, 5);
  assert.equal(VIVIAN_FEATURES.length, 4);
  assert.equal(VIVIAN_COMMAND_GROUPS.length, 5);
  assert.equal(VIVIAN_COMMANDS.length, 50);
  assert.ok(VIVIAN_COMMANDS.some((c) => c.command === '/play'));
  assert.ok(VIVIAN_COMMANDS.some((c) => c.command === '/stay_247'));
  assert.ok(VIVIAN_COMMANDS.some((c) => c.command === '@Vivian'));
  assert.ok(!VIVIAN_COMMANDS.some((c) => c.command.includes('!play')));
  assert.ok(UI_COPY.ru.heroLine1.includes('Vivian — мультитул для Discord'));
  assert.ok(UI_COPY.ru.heroLine2.includes('без аналогов'));
  assert.ok(UI_COPY.ru.heroSubtitle.includes('Чат-бот на все руки'));
  assert.ok(dampValue(0, 10, 6, 0.1) > 0);
});
