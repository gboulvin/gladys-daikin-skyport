import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createSceneActions } from '../src/scenes.js';
import { setup } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const outputKeys = (key) =>
  manifest.scene_actions.find((action) => action.key === key).outputs.map((o) => o.key);

test('set_mode switches the thermostat and returns the declared outputs', async () => {
  const { gladys, client, service, device } = await setup();
  const actions = createSceneActions(service);
  const outputs = await actions.set_mode(gladys, {
    fields: { device: device.external_id, mode: 'cool' },
  });
  assert.deepEqual(outputs, { mode: 'cool' });
  assert.deepEqual(client.calls.puts[0].changes, { mode: 2 });
  assert.deepEqual(Object.keys(outputs), outputKeys('set_mode'));
});

test('set_mode refuses an unknown mode', async () => {
  const { gladys, service, device } = await setup();
  await assert.rejects(
    createSceneActions(service).set_mode(gladys, {
      fields: { device: device.external_id, mode: 'turbo' },
    }),
    /Unknown mode/,
  );
});

test('set_temperature holds the setpoint', async () => {
  const { gladys, client, service, device } = await setup();
  const outputs = await createSceneActions(service).set_temperature(gladys, {
    fields: { device: device.external_id, temperature: 21 },
  });
  assert.deepEqual(outputs, { temperature: 21 });
  assert.deepEqual(client.calls.puts[0].changes, { hspHome: 21, schedOverride: 1 });
  assert.deepEqual(Object.keys(outputs), outputKeys('set_temperature'));
});

test('refresh_thermostats reads every thermostat', async () => {
  const { gladys, service } = await setup();
  const outputs = await createSceneActions(service).refresh_thermostats(gladys, { fields: {} });
  assert.deepEqual(outputs, { count: 1 });
  assert.deepEqual(Object.keys(outputs), outputKeys('refresh_thermostats'));
});

test('the trigger events only carry declared keys', async () => {
  const { gladys, client, service, device } = await setup();
  await service.refresh(gladys, 'abc123');
  Object.assign(client.raw, { mode: 3, equipmentStatus: 5 });
  await service.refresh(gladys, 'abc123');
  assert.equal(gladys.fake.sceneEvents.length, 2);
  for (const { key, data } of gladys.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((entry) => entry.key === key);
    const declared = [...trigger.fields, ...trigger.variables].map((entry) => entry.key);
    for (const name of Object.keys(data)) assert.ok(declared.includes(name), `${key}.${name}`);
    assert.equal(data.device, device.external_id);
  }
});
