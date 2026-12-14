const frames = 48;
const sheets = frames / 4;
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
function ease(start: number, end: number, n: number) {
  const x = clamp((n - start) / (end - start));
  return x * x * (3 - 2 * x);
}
function curve(a: number, middle: number, b: number, t: number) {
  // A single quadratic through the three positions. It has no stop at the headset.
  const control = 2 * middle - (a + b) / 2;
  return (1 - t) ** 2 * a + 2 * (1 - t) * t * control + t ** 2 * b;
}

type Network = EventTarget & { saveData?: boolean; effectiveType?: string };
type Device = Navigator & { deviceMemory?: number; connection?: Network };

function createPlayer(canvas: HTMLCanvasElement, compact: boolean, wake: () => void) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return null;
  const size = compact ? 448 : 704;
  canvas.width = canvas.height = size;
  const small = new Image();
  const detailed = new Map<number, HTMLImageElement>();
  const loading = new Map<number, HTMLImageElement>();
  const failed = new Set<number>();
  let wanted: number[] = [];
  let group = -1;
  let direction = 1;
  let active = true;
  let lowReady = false;

  small.decoding = "async";
  small.fetchPriority = "high";
  small.onload = () => { lowReady = true; wake(); };
  small.src = "/immersive/rotation.webp";

  function fill() {
    if (!active) return;
    for (const index of wanted) {
      if (loading.size >= 2) return;
      if (index < 0 || index >= sheets || loading.has(index) || detailed.has(index) || failed.has(index)) continue;
      const image = new Image();
      loading.set(index, image);
      image.decoding = "async";
      image.fetchPriority = "low";
      const finish = (success: boolean) => {
        if (!active) return;
        loading.delete(index);
        if (success && Math.abs(group - index) <= 2) detailed.set(index, image);
        if (!success) failed.add(index);
        fill();
        wake();
      };
      image.onload = () => { image.decode().then(() => finish(true), () => finish(false)); };
      image.onerror = () => finish(false);
      image.src = `/immersive/${compact ? "compact" : "wide"}/${String(index).padStart(2,"0")}.webp`;
    }
  }

  function warm(angle: number, previous: number) {
    const next = Math.floor(angle / 4);
    const sign = angle >= previous ? 1 : -1;
    if (next === group && sign === direction) return;
    group = next; direction = sign;
    wanted = [next, next + sign, next - sign, next + 2 * sign];
    for (const key of detailed.keys()) if (Math.abs(key - next) > 2) detailed.delete(key);
    fill();
  }

  function paint(angle: number) {
    if (!ctx) return false;
    const a = Math.floor(angle), b = Math.min(a + 1, frames - 1);
    const highA = detailed.get(Math.floor(a / 4)), highB = detailed.get(Math.floor(b / 4));
    const useHigh = Boolean(highA && highB);
    if (!useHigh && !lowReady) return false;
    const columns = useHigh ? 2 : 8;
    const tile = useHigh ? size : small.naturalWidth / columns;
    const draw = (image: HTMLImageElement, frame: number, alpha: number) => {
      const i = useHigh ? frame % 4 : frame;
      ctx.globalAlpha = alpha;
      ctx.drawImage(image, (i % columns) * tile, Math.floor(i / columns) * tile, tile, tile, 0, 0, size, size);
    };
    const fraction = angle - a;
    ctx.clearRect(0, 0, size, size);
    draw(useHigh ? highA! : small, a, 1 - fraction);
    if (fraction > 0) {
      // Weighted premultiplied pixels preserve opaque hardware between physical poses.
      ctx.globalCompositeOperation = "lighter";
      draw(useHigh ? highB! : small, b, fraction);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.globalAlpha = 1;
    canvas.dataset.angle = angle.toFixed(3);
    return true;
  }

  return { warm, paint, dispose() {
    active = false;
    small.onload = null;
    for (const img of loading.values()) img.onload = img.onerror = null;
    detailed.clear(); loading.clear();
    delete canvas.dataset.angle;
  } };
}

export function bindHeadsetScroll(track: HTMLElement, screen: HTMLDivElement, canvas: HTMLCanvasElement) {
  const stage = screen.querySelector<HTMLElement>("[data-stage]");
  const mount = screen.querySelector<HTMLElement>("[data-mount]");
  const product = screen.querySelector<HTMLElement>("[data-product]");
  const phrase = screen.querySelector<HTMLElement>("[data-through]");
  const intro = screen.querySelector<HTMLElement>("[data-intro]");
  const deck = screen.querySelector<HTMLElement>("[data-deck]");
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  if (!stage || !mount || !product || !phrase || !intro || !deck || !header) return;
  const parts = { stage, mount, product, phrase, intro, deck, header };
  const phone = matchMedia("(max-width: 700px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const device = navigator as Device;
  let compact = phone.matches, disposed = false;
  let player: ReturnType<typeof createPlayer> = null;
  let raf = 0, last = 0, position = 0, angle = 0, phase = 0;
  let origin = 0, travel = 1, tail = 1;
  let layout = {
    w: 0, h: 0, pad: 0, cx: 0, cy: 0, size: 0, shiftX: 0, shiftY: 0,
    tw: 0, th: 0, endY: 0, landingX: 0, landingY: 0, depth: 0, deckLift: 0, crowded: false,
  };
  let dirty = true;

  function reset() {
    cancelAnimationFrame(raf); raf = 0;
    player?.dispose(); player = null; angle = 0; phase = 0;
    delete track.dataset.motion;
    delete parts.product.dataset.fading;
    delete screen.dataset.leaving;
    [parts.product, parts.phrase, parts.intro, parts.deck].forEach(el => el.removeAttribute("style"));
  }
  function schedule() {
    if (!disposed && player && !raf && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }
  function compose(p: number, fall: number, release: number) {
    const { w, h, pad, cx, cy, size, tw, th, shiftX, shiftY, endY, landingX, landingY, depth, deckLift, crowded } = layout;
    const move = ease(.045, .96, p);
    const scale = 1 - .15 * move - .43 * fall;
    const drift = ease(.69 * travel, travel + .35 * tail, position);
    const dx = Math.min(shiftX * move * (1 - drift) + landingX * drift, w - cx - size * scale / 2 - 4);
    // Compensate for the sticky panel moving up as the gradient enters the viewport.
    const dy = shiftY * move * (1 - fall) + (landingY - cy) * fall + release;
    const bottom = h - cy - dy;
    const fade = ease(.04, 1, (position - travel) / tail);
    // On phones the copy settles beneath the headline, freeing the lower
    // part of the screen for the last turn and the fade into the next section.
    if (compact) {
      const lift = ease(.755, 1, p);
      parts.deck.style.transform = `translateY(${-deckLift * lift}px)`;
      parts.deck.style.setProperty("--crossing", String(Math.sin(Math.PI * lift)));
    }
    const behindCopy = !compact && crowded ? .56 * ease(.15, .54, fall) : 0;
    screen.toggleAttribute("data-leaving", p > .86);
    parts.product.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${scale})`;
    parts.product.style.opacity = String((1 - fade) * (1 - behindCopy));
    // The mask stays in page coordinates while the headphones move through it.
    if (bottom < size * scale / 2 + depth * .35) {
      parts.product.dataset.fading = "";
      parts.product.style.setProperty("--fade-start", (size / 2 + (bottom - depth * .35) / scale) + "px");
      parts.product.style.setProperty("--fade-end", (size / 2 + (bottom + depth) / scale) + "px");
    } else {
      delete parts.product.dataset.fading;
    }
    const opening = ease(.065,.245,p);
    parts.intro.style.opacity = String(1 - opening);
    parts.intro.style.transform = `translateY(${-opening*(compact ? 9 : 18)}px)`;

    const t = ease(.13,.91,p), typeScale = .62 + .38 * t;
    const startX = Math.min(w - pad*.5 - tw*.31, cx + size*.73);
    const textX = curve(startX, cx + shiftX*.35, pad + tw/2, t);
    const textY = curve(cy - size*.16, cy - size*.10 + shiftY*.25, endY, t);
    parts.phrase.style.transform = `translate3d(${textX - tw*typeScale/2}px,${textY - th*typeScale/2}px,0) scale(${typeScale})`;
    // These same two lines travel through the opening and settle at the margin.
    parts.phrase.style.opacity = String(ease(.145,.29,p));
  }

  function tick(now: number) {
    raf = 0;
    if (!player || disposed || document.hidden) return;
    const offset = window.scrollY - origin;
    const target = clamp(offset, 0, travel + tail);
    const moving = position !== target;
    if (!dirty && !moving && position === travel + tail) return;
    if (!dirty && !moving && now - last < 1000 / 36) {
      raf = requestAnimationFrame(tick);
      return;
    }
    const dt = clamp((now - last) / 1000, .001, .25);
    last = now;
    position += (target - position) * (1 - Math.exp(-dt / .078));
    if (Math.abs(position - target) < .15 || offset >= travel + tail + layout.depth) position = target;
    const fall = ease(travel * .79, travel + tail, position);
    if (moving || dirty) {
      compose(clamp(position / travel), fall, Math.max(0, target - travel));
      dirty = false;
    }
    if (position >= travel + tail || offset < -innerHeight) return;

    // The rendered views form an arc. A cosine turns at each end without
    // jumping between the two profiles or restarting when the scroll stops.
    phase = (phase + dt * Math.PI / 7) % (Math.PI * 2);
    const turn = phase + Math.PI * (.88 * position / travel + .7 * fall);
    const goal = (frames - 1) * (1 - Math.cos(turn)) / 2;
    const next = angle + clamp(goal - angle, -105 * dt, 105 * dt);
    player.warm(next, angle);
    if (player.paint(next)) angle = next;
    raf = requestAnimationFrame(tick);
  }
  function configure() {
    if (disposed) return;
    const inset = parts.header.offsetHeight;
    origin = track.getBoundingClientRect().top + window.scrollY - inset;
    const slow = device.connection?.saveData || /(^|-)2g$/.test(device.connection?.effectiveType || "");
    if (reduced.matches || slow || (device.deviceMemory ?? 4) <= 2 || screen.offsetHeight > innerHeight - inset + 5) {
      if (player) reset();
      return;
    }
    if (player && compact !== phone.matches) reset();
    compact = phone.matches;
    const starting = !player;
    player ??= createPlayer(canvas,compact,schedule);
    if (!player) return;
    track.dataset.motion = "on";
    travel = Math.max(1,track.offsetHeight - screen.offsetHeight);
    const box = parts.stage.getBoundingClientRect(), cradle = parts.mount.getBoundingClientRect();
    const copy = parts.deck.firstElementChild!.getBoundingClientRect();
    const actions = parts.deck.lastElementChild!.getBoundingClientRect();
    const size = Math.max(1,Math.min(cradle.width*(compact ? 1 : .50),cradle.height-(compact ? 4 : 12),928));
    parts.product.style.width = size + "px";
    const cx = cradle.left-box.left+cradle.width/2, cy = cradle.top-box.top+cradle.height/2;
    const pad = parseFloat(getComputedStyle(parts.stage).paddingLeft);
    const th = parts.phrase.offsetHeight;
    const h = screen.getBoundingClientRect().height;
    const depth = clamp(h * .28, 110, 240);
    tail = Math.min(h * .43, h - cy + depth * .22);
    const crowded = compact || actions.left - copy.right < size * .4;
    const landingX = crowded ? size * .1 : (copy.right + actions.left) / 2 - box.left - cx;
    const endY = compact ? Math.min(34, box.height * .06) + th / 2 : box.height * .51;
    layout = {
      w: box.width, h, pad, cx, cy, size, shiftX: size * (compact ? .12 : .40), shiftY: size * (compact ? .09 : .12),
      tw: parts.phrase.offsetWidth, th, endY, deckLift: Math.max(0, box.height - endY - th / 2 - box.height * .06),
      landingX, landingY: h + depth * .9 - tail, depth, crowded,
    };
    dirty = true;
    if (starting) position = clamp(window.scrollY - origin, 0, travel + tail);
    schedule();
  }

  const observer = new ResizeObserver(configure);
  [parts.header,screen,parts.stage,parts.phrase,parts.deck].forEach(el=>observer.observe(el));
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("resize",configure);
  window.addEventListener("pageshow",configure);
  document.addEventListener("visibilitychange",schedule);
  reduced.addEventListener("change",configure);
  phone.addEventListener("change",configure);
  device.connection?.addEventListener("change",configure);
  document.fonts?.ready.then(configure);
  configure();
  return () => {
    disposed = true;
    observer.disconnect();
    window.removeEventListener("scroll",schedule);
    window.removeEventListener("resize",configure);
    window.removeEventListener("pageshow",configure);
    document.removeEventListener("visibilitychange",schedule);
    reduced.removeEventListener("change",configure);
    phone.removeEventListener("change",configure);
    device.connection?.removeEventListener("change",configure);
    reset();
  };
}
