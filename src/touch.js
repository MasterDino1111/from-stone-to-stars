// Touch controls for phones and tablets: left joystick to walk, drag on the right to turn the camera,
// buttons for use (E), jump, sprint, build, emotes and menu.
export function setupTouch({ keys, cam, press }) {
  if (!('ontouchstart' in window) && !navigator.maxTouchPoints) return false;
  document.body.classList.add('touch');
  const ui = document.createElement('div'); ui.id = 'touchui';
  ui.innerHTML = `<div id="joy"><div id="knob"></div></div>
    <div id="tbtns"><button data-k="KeyE">E</button><button data-k="Space">⤒</button><button data-k="ShiftLeft" data-hold="1">🏃</button>
    <button data-k="F4">👁</button><button data-k="KeyB">🔨</button><button data-k="KeyT">😀</button><button data-k="KeyF">🏹</button><button data-k="KeyH">🍖</button><button data-k="KeyQ">↻</button><button data-k="Escape">☰</button></div>`;
  document.body.appendChild(ui);
  const joy = ui.querySelector('#joy'), knob = ui.querySelector('#knob');
  let jid = null, cx = 0, cy = 0, lid = null, lx = 0, ly = 0;
  const setDir = (dx, dy) => { const d = Math.hypot(dx, dy), m = Math.min(1, d / 50);
    knob.style.transform = `translate(${dx / Math.max(1, d) * m * 50}px, ${dy / Math.max(1, d) * m * 50}px)`;
    keys.KeyW = dy < -15; keys.KeyS = dy > 15; keys.KeyA = dx < -15; keys.KeyD = dx > 15; };
  joy.addEventListener('touchstart', e => { const t = e.changedTouches[0]; jid = t.identifier; const r = joy.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; setDir(t.clientX - cx, t.clientY - cy); e.preventDefault(); }, { passive: false });
  window.addEventListener('touchmove', e => { for (const t of e.changedTouches) {
    if (t.identifier === jid) setDir(t.clientX - cx, t.clientY - cy);
    if (t.identifier === lid) { cam.yaw -= (t.clientX - lx) * 0.008; cam.pitch = Math.max(cam.dist===0?-1.38:.1, Math.min(1.4, cam.pitch + (t.clientY - ly) * 0.006)); lx = t.clientX; ly = t.clientY; } } }, { passive: true });
  window.addEventListener('touchend', e => { for (const t of e.changedTouches) { if (t.identifier === jid) { jid = null; setDir(0, 0); knob.style.transform = ''; } if (t.identifier === lid) lid = null; } });
  document.querySelector('canvas').addEventListener('touchstart', e => { const t = e.changedTouches[0]; if (t.clientX > innerWidth * 0.35 && lid === null) { lid = t.identifier; lx = t.clientX; ly = t.clientY; } }, { passive: true });
  ui.querySelectorAll('[data-k]').forEach(b => {
    const k = b.dataset.k;
    b.addEventListener('touchstart', e => { e.preventDefault(); if (b.dataset.hold) { keys[k] = !keys[k]; b.classList.toggle('on', keys[k]); return; }
      keys[k] = true; press(k); setTimeout(() => keys[k] = false, 150); }, { passive: false });
  });
  return true;
}
