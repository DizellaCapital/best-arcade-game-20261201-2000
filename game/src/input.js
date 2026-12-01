// Keyboard + mouse input for GLOWMOTH: the moth answers in the same frame,
// whether the player steers with keys, the mouse, or a click to dash.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    mouseX: 640,
    mouseY: 360,
    mouseSeen: false,
    mouseMovedAt: -Infinity,
    pressedKeys: new Set(),
  };

  function canvasPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (!event.repeat) input.pressedKeys.add(event.key.toLowerCase());
    input.keys.add(event.key.toLowerCase());
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
  });

  canvas.addEventListener('pointermove', (event) => {
    const point = canvasPoint(event.clientX, event.clientY);
    input.mouseX = point.x;
    input.mouseY = point.y;
    input.mouseSeen = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = canvasPoint(event.clientX, event.clientY);
    input.mouseX = point.x;
    input.mouseY = point.y;
    input.mouseSeen = true;
    input.pressedKeys.add('pointer');
  });

  return input;
}

export function keyIsDown(input, key) {
  return input.keys.has(key);
}

export function keyWasPressed(input, key) {
  return input.pressedKeys.has(key);
}

export function consumePressedKeys(input) {
  input.pressedKeys.clear();
}

export function axisFromKeys(input, negativeKey, positiveKey) {
  let axis = 0;
  if (keyIsDown(input, negativeKey)) axis -= 1;
  if (keyIsDown(input, positiveKey)) axis += 1;
  return axis;
}
