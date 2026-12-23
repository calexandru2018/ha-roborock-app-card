// A made-up home and a pretend robot, so the card runs without Home Assistant. Used by the tests and for the README pictures.
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RGB = { 1: [240, 178, 122], 2: [133, 193, 233], 3: [217, 136, 128], 4: [52, 152, 219], 5: [205, 97, 85], 12: [133, 193, 233] }, WALL = '#5d6d7e';
export const ROOMS = { 1: 'Lounge', 2: 'Bedroom', 3: 'Bath', 4: 'Kitchen', 5: 'Studio' };
// Grid cell (50 mm) of the picture's top left corner in the robot's coordinates.
export const ORIGIN = { x: 20000, y: 32000 }, SIZE = { w: 640, h: 480 }, DOCK = { x: 60 * 4, y: 40 * 4 };
export function drawMap(robot = DOCK) {
  const c = document.createElement('canvas'); c.width = SIZE.w; c.height = SIZE.h; const x = c.getContext('2d');
  const room = (n, a, b, w, h) => { x.fillStyle = WALL; x.fillRect(a - 4, b - 4, w + 8, h + 8); x.fillStyle = `rgb(${RGB[n]})`; x.fillRect(a, b, w, h); };
  room(1, 40, 40, 260, 220); room(4, 308, 40, 180, 140); room(2, 40, 268, 180, 160); room(3, 228, 268, 72, 160); room(5, 308, 188, 180, 240);
  for (const [n, a, b, w, h] of [[1, 296, 90, 16, 44], [1, 110, 256, 48, 16], [1, 250, 256, 34, 16], [5, 370, 176, 48, 16]]) { x.fillStyle = `rgb(${RGB[n]})`; x.fillRect(a, b, w, h); }
  x.fillStyle = 'rgb(169,247,169)'; x.fillRect(100, 120, 80, 60);
  x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 1; x.beginPath(); x.arc(robot.x, robot.y, 9, 0, 7); x.fill(); x.stroke();
  return c.toDataURL();
}
const V = 'vacuum.demo';
const ENTITIES = [
  [V, 'roborock', 'docked', { friendly_name: 'Demo robot', fan_speed: 'balanced', fan_speed_list: ['quiet', 'balanced', 'turbo', 'max', 'off', 'custom'] }],
  ['sensor.a1', 'status', 'charging'], ['sensor.a2', 'vacuum_error', 'none'], ['sensor.a3', 'clean_percent', '0'], ['sensor.a4', 'current_room', 'Kitchen'], ['sensor.a5', 'cleaning_area', '42.5'], ['sensor.a6', 'cleaning_time', '51'],
  ['sensor.a7', 'total_cleaning_area', '5230'], ['sensor.a8', 'total_cleaning_time', '96'], ['sensor.a9', 'total_cleaning_count', '118'], ['sensor.b1', null, '87', { device_class: 'battery' }], ['binary_sensor.c1', 'in_cleaning', 'off'],
  ['select.d1', 'selected_map', 'Ground floor', { options: ['Ground floor'] }], ['select.d2', 'cleaning_mode', 'vac_and_mop', { options: ['vacuum', 'vac_and_mop', 'mop'] }], ['select.d3', 'mop_intensity', 'medium', { options: ['off', 'low', 'medium', 'high', 'custom'] }],
  ['number.e1', 'volume', '40'], ['switch.f1', 'dnd_switch', 'off', { friendly_name: 'Demo robot Do not disturb' }], ['image.g1', null, 't0', { friendly_name: 'Demo robot Ground floor', entity_picture: '/map' }],
  ['button.h1', null, 'unknown', { friendly_name: 'Demo robot After dinner' }], ['button.h2', 'reset_main_brush_consumable', 'unknown'], ['button.h3', 'reset_side_brush_consumable', 'unknown'], ['button.h4', 'reset_air_filter_consumable', 'unknown'], ['button.h5', 'reset_sensor_consumable', 'unknown'],
  ['sensor.i1', 'main_brush_time_left', '212'], ['sensor.i2', 'side_brush_time_left', '96'], ['sensor.i3', 'filter_time_left', '9'], ['sensor.i4', 'sensor_time_left', '21'],
  ['switch.j1', 'dust_emptying', 'off', {}, 'dock'], ['switch.j2', 'mop_washing', 'off', {}, 'dock'], ['switch.j3', 'mop_drying', 'on', {}, 'dock'], ['sensor.j4', 'mop_drying_remaining_time', '1.5', {}, 'dock'], ['binary_sensor.j5', 'clean_box_empty', 'off', {}, 'dock'], ['binary_sensor.j6', 'dirty_box_full', 'on', {}, 'dock'],
  ['switch.j7', 'child_lock', 'off', { friendly_name: 'Demo robot Dock Child lock' }, 'dock'], ['sensor.z9', 'status', 'error', {}, 'other'],
];
export class Robot {
  constructor({ language = 'en', only, rooms = ROOMS } = {}) {
    Object.assign(this, { log: [], lag: 100, broken: false, rooms, language, states: {}, entities: {}, position: { x: ORIGIN.x + (DOCK.x / 4) * 50, y: ORIGIN.y - (DOCK.y / 4) * 50 } }); this.picture = drawMap();
    for (const [id, key, state, attributes = {}, device = 'main'] of ENTITIES) if (!only || only.includes(id)) { this.states[id] = { entity_id: id, state, attributes }; this.entities[id] = { entity_id: id, platform: 'roborock', translation_key: key, device_id: device }; }
    this.devices = { main: { name: 'Demo robot', identifiers: [['roborock', 'abc']] }, dock: { name: 'Demo robot Dock', identifiers: [['roborock', 'abc_dock']] }, other: { name: 'Second robot', identifiers: [['roborock', 'xyz']] } };
  }
  set(changes) { for (const [id, state] of Object.entries(changes)) this.states = { ...this.states, [id]: { ...this.states[id], state } }; this.push(); }
  status(vacuum, status) { this.set({ [V]: vacuum, 'sensor.a1': status }); }
  push() {
    const nice = (s) => { const w = String(s).replaceAll('_', ' '); return w[0].toUpperCase() + w.slice(1); };
    this.card.hass = { language: this.language, states: this.states, entities: this.entities, devices: this.devices, hassUrl: () => this.picture, formatEntityState: (s, v) => nice(v ?? s.state), formatEntityAttributeValue: (s, a, v) => nice(v ?? s.attributes[a]), callService: (...a) => this.call(...a) };
  }
  async call(domain, service, data) {
    if (service === 'get_maps') return { response: { [V]: { maps: [{ flag: 0, name: 'Ground floor', rooms: this.rooms }] } } };
    if (service === 'get_vacuum_current_position') return { response: { [V]: this.position } };
    this.log.push([service, data.command || '', data.params, data]); await sleep(this.lag); if (this.broken) throw new Error('no answer');
    if (data.command === 'app_rc_start') setTimeout(() => this.status('cleaning', 'manual_mode'), 300);
    if (data.command === 'app_rc_end') setTimeout(() => this.status('idle', 'idle'), 300);
    if (service === 'return_to_base') this.status('returning', 'returning_home');
    if (service === 'clean_spot') this.status('cleaning', 'spot_cleaning');
    return {};
  }
  async mount(host, config = {}) {
    this.card = document.createElement('roborock-app-card'); this.card.setConfig({ entity: V, remote_control: true, ...config }); host.append(this.card); this.push(); await sleep(400); return this;
  }
  $(q) { return this.card.shadowRoot.querySelector(q); }
  click(a, v) { const b = this.$(`button[data-a="${a}"]${v === undefined ? '' : `[data-v="${v}"]`}`); if (!b) return null; const was = !b.disabled; b.click(); return was; }
  has(name) { return this.log.some((l) => l[0] === name || l[1] === name); }
}
