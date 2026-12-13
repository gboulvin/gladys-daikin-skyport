import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createWidgets, refreshWidgets, THERMOSTATS_WIDGET } from '../src/widgets.js';
import { FEATURE } from '../src/devices/thermostat.js';
import { setup, config } from './helpers.js';

const get = (widget, gladys) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

test('the content is valid with no thermostat, and with one', async () => {
  const { gladys, service, device } = await setup();
  const widget = createWidgets(service)[THERMOSTATS_WIDGET];
  assert.deepEqual(validateWidgetContent(await get(widget, gladys)), []);
  await service.poll(gladys, device, config);
  const content = await get(widget, gladys);
  assert.deepEqual(validateWidgetContent(content), []);
  const tiles = content.components.filter((component) => component.type === 'value');
  assert.equal(
    tiles[0].device_feature,
    gladys.externalIds('thermostat', 'abc123').feature(FEATURE.TEMPERATURE),
  );
});

test('the live tiles reference published features', async () => {
  const { gladys, service, device } = await setup();
  const content = await get(createWidgets(service)[THERMOSTATS_WIDGET], gladys);
  const featureIds = new Set(device.features.map((feature) => feature.external_id));
  for (const tile of content.components.filter((c) => c.type === 'value')) {
    assert.ok(featureIds.has(tile.device_feature));
  }
});

test('the refresh button reads the thermostats', async () => {
  const { gladys, service } = await setup();
  const widget = createWidgets(service)[THERMOSTATS_WIDGET];
  const toast = await widget.action(gladys, { actionKey: 'refresh', params: {}, config });
  assert.match(toast.en, /1 thermostat/);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, config }));
});

test('refreshWidgets nudges the widget', () => {
  const calls = [];
  refreshWidgets({ requestWidgetRefresh: (key) => calls.push(key) });
  assert.deepEqual(calls, [THERMOSTATS_WIDGET]);
});
