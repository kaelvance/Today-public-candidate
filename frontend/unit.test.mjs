import assert from 'node:assert/strict';
import test from 'node:test';
import { sheetHeights, snapSheet } from './sheet.mjs';
import { bindMapTouch } from './map-touch.mjs';

test('four accessible stops remain ordered in portrait and landscape', () => {
  for (const viewport of [[760, 150], [330, 172], [200, 120]]) {
    const heights = sheetHeights(...viewport);
    const positions = Object.values(heights);
    assert.deepEqual(positions, [...new Set(positions)].sort((a, b) => a - b));
    assert.equal(snapSheet('peek', heights, -170, -1.1), 'stowed');
    assert.equal(snapSheet('stowed', heights, 28, 0), 'collapsed');
    assert.equal(snapSheet('collapsed', heights, -4, 0), 'collapsed');
    assert.equal(snapSheet('expanded', heights, heights.peek - heights.expanded, 0), 'peek');
  }
});

test('touch ownership is limited to a two-finger sequence on the canvas', () => {
  const inside = {};
  const outside = {};
  const surface = new EventTarget();
  surface.contains = target => target === inside;
  const remove = bindMapTouch({ getCanvasContainer: () => surface });
  globalThis.cancelAnimationFrame = () => {};
  function wasClaimed(...targets) {
    const event = new Event('touchstart', { cancelable: true });
    event.touches = targets.map(target => ({ target }));
    surface.dispatchEvent(event);
    return event.defaultPrevented;
  }
  assert.equal(wasClaimed(inside), false);
  assert.equal(wasClaimed(inside, outside), false);
  assert.equal(wasClaimed(inside, inside), true);
  remove();
  assert.equal(wasClaimed(inside, inside), false);
});
