(() => {
  const hero = document.querySelector('.hero');
  const background = hero.querySelector('.hero-background');
  const canvas = hero.querySelector('.hero-log');
  const counter = hero.querySelector('.hero-progress');
  const context = canvas.getContext('2d');
  if (!context) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const transitionMs = 1000;
  const fadeMs = 1100;
  const mask = document.createElement('canvas');
  const layer = document.createElement('canvas');
  const pixels = document.createElement('canvas');
  const brush = document.createElement('canvas');
  const maskContext = mask.getContext('2d');
  const layerContext = layer.getContext('2d');
  const pixelContext = pixels.getContext('2d');
  const brushContext = brush.getContext('2d');
  if (!maskContext || !layerContext || !pixelContext || !brushContext) return;

  let bare;
  let moss;
  let width = 0;
  let height = 0;
  let ratio = 1;
  let radius = 0;
  let frame = 0;
  let introStart = null;
  let pointer = null;
  let lastStamp = 0;
  let remainder = 0;
  let stamps = [];

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function resize() {
    const bounds = hero.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    if (!width || !height) return;

    ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    layer.width = canvas.width;
    layer.height = canvas.height;
    mask.width = Math.max(1, Math.ceil(width / 2));
    mask.height = Math.max(1, Math.ceil(height / 2));
    radius = Math.min(240, Math.max(76, width * .17));
    brush.width = brush.height = Math.ceil(radius);
    const center = brush.width / 2;
    const gradient = brushContext.createRadialGradient(center, center, 0, center, center, center);
    gradient.addColorStop(0, '#000');
    gradient.addColorStop(.45, '#000d');
    gradient.addColorStop(1, 'transparent');
    brushContext.fillStyle = gradient;
    brushContext.fillRect(0, 0, brush.width, brush.height);
    schedule();
  }

  function render(now) {
    frame = 0;
    if (!bare || !moss || !width || !height) return;

    const progress = introStart === null ? 1 : Math.min(1, (now - introStart) / transitionMs);
    const mobile = width < 760;
    const unit = Math.min(width / (mobile ? 415 : 1440), height / 760);
    const baseWidth = Math.max(width * 1.03, (mobile ? 826 : 1482) * unit);
    const zoom = 1 + 1.6 * Math.pow(1 - progress, 5);
    const logWidth = baseWidth * zoom;
    const logHeight = logWidth * bare.naturalHeight / bare.naturalWidth;
    const x = (width - logWidth) / 2;
    const centerY = height / 2 + (mobile ? 19 : 78) * unit;
    const y = centerY - logHeight / 2;

    if (pointer && now - lastStamp >= 50) {
      stamps.push({ ...pointer, born: now, strength: .25 });
      lastStamp = now;
    }
    stamps = stamps.filter((stamp) => now - stamp.born < 5 * fadeMs);

    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.drawImage(hover.matches ? bare : moss, x, y, logWidth, logHeight);

    if (hover.matches && stamps.length) {
      maskContext.clearRect(0, 0, mask.width, mask.height);
      for (const stamp of stamps) {
        maskContext.globalAlpha = stamp.strength * Math.exp(-(now - stamp.born) / fadeMs);
        maskContext.drawImage(brush, (stamp.x - radius) / 2, (stamp.y - radius) / 2);
      }
      maskContext.globalAlpha = 1;

      layerContext.setTransform(ratio, 0, 0, ratio, 0, 0);
      layerContext.clearRect(0, 0, width, height);
      layerContext.drawImage(moss, x, y, logWidth, logHeight);
      layerContext.globalCompositeOperation = 'destination-in';
      layerContext.drawImage(mask, 0, 0, width, height);
      layerContext.globalCompositeOperation = 'source-over';
      context.drawImage(layer, 0, 0, width, height);
    }

    if (progress < 1) {
      const block = Math.pow(2, 6 * (1 - progress));
      pixels.width = Math.max(1, Math.ceil(width / block));
      pixels.height = Math.max(1, Math.ceil(height / block));
      pixelContext.drawImage(canvas, 0, 0, pixels.width, pixels.height);
      context.clearRect(0, 0, width, height);
      context.imageSmoothingEnabled = false;
      context.drawImage(pixels, 0, 0, width, height);
      context.imageSmoothingEnabled = true;
      counter.textContent = String(Math.round(progress * 10 + 90)) + '%';
    } else if (introStart !== null) {
      introStart = null;
      counter.textContent = '100%';
      hero.classList.remove('hero-loading');
      if (!motion.matches) hero.classList.add('hero-intro');
    }

    background.classList.add('is-drawn');
    if (progress < 1 || pointer || stamps.length) schedule();
  }

  hero.addEventListener('pointermove', (event) => {
    if (!hover.matches || event.pointerType === 'touch' || !bare) return;

    const bounds = hero.getBoundingClientRect();
    const next = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    const now = performance.now();
    if (pointer) {
      const dx = next.x - pointer.x;
      const dy = next.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      const step = radius * .12;
      for (let offset = step - remainder; offset <= distance; offset += step) {
        stamps.push({ x: pointer.x + dx * offset / distance, y: pointer.y + dy * offset / distance, born: now, strength: .5 });
      }
      remainder = (remainder + distance) % step;
    } else {
      stamps.push({ ...next, born: now, strength: .5 });
    }
    pointer = next;
    lastStamp = now;
    schedule();
  }, { passive: true });

  function clearPointer() {
    pointer = null;
    remainder = 0;
    schedule();
  }

  hero.addEventListener('pointerleave', clearPointer);
  hero.addEventListener('pointercancel', clearPointer);
  window.addEventListener('blur', clearPointer);
  hover.addEventListener('change', clearPointer);
  motion.addEventListener('change', () => {
    if (!motion.matches) return;
    introStart = null;
    counter.hidden = true;
    hero.classList.remove('hero-loading');
    schedule();
  });

  new ResizeObserver(resize).observe(hero);
  let loaded = 0;
  function loadImage(source) {
    const image = new Image();
    image.src = source;
    return image.decode().then(() => {
      loaded++;
      counter.textContent = String(loaded * 45) + '%';
      return image;
    });
  }

  counter.hidden = motion.matches;
  counter.addEventListener('animationend', () => { counter.hidden = true; });
  if (!motion.matches) hero.classList.add('hero-loading');
  Promise.all([loadImage('hero-log-bare.webp'), loadImage('hero-log-moss.webp')])
    .then(([bareImage, mossImage]) => {
      bare = bareImage;
      moss = mossImage;
      if (!motion.matches) introStart = performance.now();
      resize();
    })
    .catch(() => {
      counter.hidden = true;
      hero.classList.remove('hero-loading');
    });
})();
