import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { MODE_CHANGED_TRIGGER, OPERATING_STATE_CHANGED_TRIGGER } from '../src/devices/index.js';
import { FEATURE, commandToChanges, parseData } from '../src/devices/thermostat.js';
import { config, setup, RAW } from './helpers.js';

test('Gladys accepts the discovery payload, with every mandatory column', async () => {
  const { device } = await setup();
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices([device]);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  assert.equal(device.name, 'Living room');
  for (const feature of device.features) {
    assert.ok(feature.name, `${feature.external_id}: name`);
    assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
    assert.ok(feature.min <= feature.max);
    assert.equal(typeof feature.read_only, 'boolean');
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
});

test('the external id comes from the Skyport device id', async () => {
  const { gladys, device } = await setup();
  assert.equal(device.external_id, gladys.externalIds('thermostat', 'abc123').device);
});

test('parseData maps the Skyport fields and treats emergency heat as heat', () => {
  const parsed = parseData({ ...RAW, mode: 4, equipmentStatus: 1 });
  assert.equal(parsed[FEATURE.MODE], 1);
  assert.equal(parsed[FEATURE.SETPOINT], RAW.hspHome);
  assert.equal(parsed[FEATURE.OPERATING_STATE], 2);
  assert.equal(parseData({ mode: 2, cspHome: 24 })[FEATURE.SETPOINT], 24);
  assert.deepEqual(parseData({}), {});
});

test('polling publishes every state', async () => {
  const { gladys, service, device } = await setup();
  assert.equal(await service.poll(gladys, device, config), true);
  const id = (key) => gladys.externalIds('thermostat', 'abc123').feature(key);
  assert.equal(gladys.fake.lastState(id(FEATURE.TEMPERATURE)), 21.5);
  assert.equal(gladys.fake.lastState(id(FEATURE.SETPOINT)), 20);
  assert.equal(gladys.fake.lastState(id(FEATURE.OPERATING_STATE)), 1);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no trigger on the first read');
});

test('the poller applies the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const { gladys, service, device } = await setup();
  assert.equal(await service.poll(gladys, device, config), true);
  for (let minute = 1; minute < 5; minute += 1) {
    t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    assert.equal(await service.poll(gladys, device, config), false);
  }
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await service.poll(gladys, device, config), true);
});

test('triggers fire when the mode or the operating state changes', async () => {
  const { gladys, client, service, device } = await setup();
  await service.poll(gladys, device, config);
  Object.assign(client.raw, { mode: 2, equipmentStatus: 1 });
  await service.refresh(gladys, 'abc123');
  const [modeEvent, stateEvent] = gladys.fake.sceneEvents;
  assert.equal(modeEvent.key, MODE_CHANGED_TRIGGER);
  assert.deepEqual(modeEvent.data, {
    device: device.external_id,
    temperature: 21.5,
    mode: 'cool',
    previous_mode: 'heat',
  });
  assert.equal(stateEvent.key, OPERATING_STATE_CHANGED_TRIGGER);
  assert.equal(stateEvent.data.state, 'cooling');
  await service.refresh(gladys, 'abc123');
  assert.equal(gladys.fake.sceneEvents.length, 2, 'unchanged: no new event');
});

test('commandToChanges targets the setpoint of the running mode and validates', () => {
  assert.deepEqual(commandToChanges(FEATURE.SETPOINT, 22, { [FEATURE.MODE]: 1 }), {
    hspHome: 22,
    schedOverride: 1,
  });
  assert.deepEqual(commandToChanges(FEATURE.SETPOINT, 24, { [FEATURE.MODE]: 2 }), {
    cspHome: 24,
    schedOverride: 1,
  });
  assert.deepEqual(commandToChanges(FEATURE.MODE, 3), { mode: 3 });
  assert.deepEqual(commandToChanges(FEATURE.FAN_MODE, 1), { fanCirculate: 1 });
  assert.deepEqual(commandToChanges(FEATURE.FAN_SPEED, 2), { fanCirculateSpeed: 2 });
  assert.throws(() => commandToChanges(FEATURE.SETPOINT, 50));
  assert.throws(() => commandToChanges(FEATURE.MODE, 9));
  assert.throws(() => commandToChanges(FEATURE.TEMPERATURE, 1), /cannot be controlled/);
});

test('onSetValue sends the change to the cloud and publishes the confirmed state', async () => {
  const { gladys, client, service, device } = await setup();
  await service.poll(gladys, device, config);
  const ids = gladys.externalIds('thermostat', 'abc123');
  const feature = { external_id: ids.feature(FEATURE.SETPOINT) };
  await service.setValue(gladys, device, feature, 23);
  assert.deepEqual(client.calls.puts, [
    { id: 'abc123', changes: { hspHome: 23, schedOverride: 1 } },
  ]);
  assert.equal(gladys.fake.lastState(feature.external_id), 23);
});

test('a command for an unknown device is refused', async () => {
  const { gladys, service } = await setup();
  await assert.rejects(
    service.setValue(gladys, { external_id: 'nope' }, { external_id: 'x' }, 1),
    /Unknown thermostat/,
  );
});
