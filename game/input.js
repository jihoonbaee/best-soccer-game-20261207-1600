import { VIEW, FIELD } from './field.js';

const BLOCK_DEFAULT = new Set([
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'Space', 'Tab', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ',
  'KeyP', 'Escape', 'Enter', 'ShiftLeft', 'ShiftRight',
]);

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const pointer = {
    x: VIEW.width * 0.84,
    y: FIELD.midY,
    inside: false,
    down: false,
    clicked: false,
  };

  const toGamePoint = (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * VIEW.width;
    const y = ((event.clientY - rect.top) / rect.height) * VIEW.height;
    return { x, y };
  };

  window.addEventListener('keydown', (event) => {
    if (BLOCK_DEFAULT.has(event.code)) event.preventDefault();
    if (!keys.has(event.code)) pressed.add(event.code);
    keys.add(event.code);
  });

  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
  });

  window.addEventListener('blur', () => {
    keys.clear();
    pointer.down = false;
  });

  canvas.addEventListener('mousemove', (event) => {
    const p = toGamePoint(event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = true;
  });

  canvas.addEventListener('mouseleave', () => {
    pointer.inside = false;
  });

  canvas.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    const p = toGamePoint(event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.down = true;
    pointer.clicked = true;
    pointer.inside = true;
  });

  window.addEventListener('mouseup', () => {
    pointer.down = false;
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    keys,
    pressed,
    pointer,
    isDown(code) {
      return keys.has(code);
    },
    wasPressed(code) {
      return pressed.has(code);
    },
    sprinting() {
      return keys.has('ShiftLeft') || keys.has('ShiftRight');
    },
    axis() {
      let x = 0;
      let y = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
      return { x, y };
    },
    endFrame() {
      pressed.clear();
      pointer.clicked = false;
    },
  };
}
