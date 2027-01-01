import { createRenderer, sheetCount, views } from "./headset-renderer";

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

function createPlayer(canvas: HTMLCanvasElement, fallback: HTMLCanvasElement, compact: boolean, wake: () => void) {
  const size = compact ? 448 : 704;
  const renderer = createRenderer(canvas, fallback, size);
  let active = true, ready = false;
  let next = 0;
  const urls = ["/immersive/turn-vectors.webp", ...Array.from({ length: sheetCount }, (_, i) =>
    `/immersive/${compact ? "compact" : "wide"}/${String(i).padStart(2, "0")}.webp`
  )];

  // Decode once, in a small queue. The full-resolution poster stays visible
  // until the entire sweep is resident, including the return trip.
  async function decode(url: string) {
    const image = new Image();
    image.decoding = "async";
    image.src = url;
    await image.decode();
    return image;
  }
  const load = async () => {
    while (active && next < urls.length) {
      const i = next++;
      if (i === 0 && !renderer.accelerated) continue;
      const image = await decode(urls[i]).catch(() => {
        if (!active) return null;
        if (i === 0) {
          renderer.switchTo2D();
          return null;
        }
        const alternate = compact ? urls[i].replace("/compact/", "/wide/") : urls[i].replace("/wide/", "/compact/");
        return decode(alternate);
      });
      if (active && image) renderer.add(i === 0 ? sheetCount : i - 1, image);
    }
  };
  const dispose = () => {
    if (!active) return;
    active = ready = false;
    renderer.dispose();
  };
  Promise.all([load(), load(), load()]).then(() => {
    if (!active) return;
    ready = true;
    wake();
  }).catch(dispose);

  return {
    get ready() { return ready; },
    get accelerated() { return renderer.accelerated; },
    switchTo2D: renderer.switchTo2D,
    paint: renderer.paint,
    dispose,
  };
}

export function bindHeadsetScroll(track: HTMLElement, screen: HTMLDivElement, canvas: HTMLCanvasElement, fallback: HTMLCanvasElement) {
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
  let compact = phone.matches, disposed = false, pinned = false;
  let player: ReturnType<typeof createPlayer> | null = null;
  let raf = 0, last = 0, position = 0, angle = 0, phase = 0;
  let origin = 0, travel = 1, tail = 1;
  let layout = {
    w: 0, h: 0, pad: 0, cx: 0, cy: 0, size: 0, shiftX: 0, shiftY: 0,
    tw: 0, th: 0, endY: 0, landingX: 0, landingY: 0, depth: 0, deckLift: 0, crowded: false,
  };
  let enabled = false, dirty = true;
  let frameBudget = 0, frames = 0;

  function reset() {
    enabled = false;
    frames = frameBudget = 0;
    cancelAnimationFrame(raf); raf = 0;
    player?.dispose(); player = null; angle = 0; phase = 0;
    delete track.dataset.motion;
    delete parts.product.dataset.fading;
    delete screen.dataset.leaving;
    [parts.product, parts.phrase, parts.intro, parts.deck].forEach(el => el.removeAttribute("style"));
  }
  function schedule() {
    if (!disposed && enabled && !raf && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }
  // The first section starts directly under the sticky header. A restored
  // page may report a fractional scroll offset, even at the very top.
  function offsetFromStart() {
    const y = window.scrollY;
    return y <= 1 ? 0 : Math.max(0, y - origin);
  }
  function syncScroll() {
    if (!enabled || disposed) return;
    // A jump to the top must restore the DOM even when the browser has
    // stopped the animation clock or suspended the WebGL context.
    if (pinned && offsetFromStart() === 0 && (position !== 0 || dirty)) {
      position = 0;
      compose(0, 0, 0);
      dirty = false;
    }
    schedule();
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
    const startX = Math.min(w - pad - tw*.31, cx + size*.73);
    const textX = clamp(curve(startX, cx + shiftX*.35, pad + tw/2, t), tw*typeScale/2, w - tw*typeScale/2);
    const textY = curve(cy - size*.16, cy - size*.10 + shiftY*.25, endY, t);
    parts.phrase.style.transform = `translate3d(${textX - tw*typeScale/2}px,${textY - th*typeScale/2}px,0) scale(${typeScale})`;
    // These same two lines travel through the opening and settle at the margin.
    parts.phrase.style.opacity = String(opening);
  }

  function tick(now: number) {
    raf = 0;
    if (!enabled || disposed || document.hidden) return;
    const offset = offsetFromStart();
    if (!pinned && offset >= travel) return;
    const target = pinned ? clamp(offset, 0, travel + tail) : 0;
    const moving = position !== target;
    if (!dirty && !moving && position === travel + tail) return;
    const dt = clamp((now - last) / 1000, 0, .1);
    last = now;
    position += (target - position) * (1 - Math.exp(-dt / .078));
    if (Math.abs(position - target) < .15 || offset >= travel + tail + layout.depth) position = target;
    const fall = ease(travel * .79, travel + tail, position);
    if (pinned && (moving || dirty)) {
      compose(clamp(position / travel), fall, Math.max(0, target - travel));
      dirty = false;
    }
    if (position >= travel + tail || !player?.ready) {
      // On re-entry the first frame can have dt = 0, leaving the headset
      // fully faded even though the scroll target has moved back up.
      // Keep advancing the whole scene until it catches up with the scroll.
      if (position !== target) raf = requestAnimationFrame(tick);
      return;
    }

    // If interpolation is too expensive, keep turning with the same
    // phase and angle on a smaller canvas instead of stopping the player.
    if (player.accelerated && dt > 0) {
      frameBudget += dt;
      if (++frames === 12) {
        if (frameBudget > frames / 24) player.switchTo2D();
        frames = frameBudget = 0;
      }
    }
    // The rendered views form an arc. A cosine turns at each end without
    // jumping between the two profiles or restarting when the scroll stops.
    // Follow the display clock. A long task should not fling the microphone
    // across the screen on the first frame after the interruption.
    phase = (phase + Math.min(dt, .075) * Math.PI / 5) % (Math.PI * 2);
    const turn = phase + Math.PI * (.88 * position / travel + .7 * fall);
    const goal = (views - 1) * (1 - Math.cos(turn)) / 2;
    angle += clamp(goal - angle, -105 * dt, 105 * dt);
    player.paint(angle);
    raf = requestAnimationFrame(tick);
  }
  function configure() {
    if (disposed) return;
    const inset = parts.header.offsetHeight;
    origin = track.getBoundingClientRect().top + window.scrollY - inset;
    const slow = device.connection?.saveData || /(^|-)2g$/.test(device.connection?.effectiveType || "");
    if (reduced.matches) {
      if (enabled) reset();
      return;
    }
    // Only the sticky scroll sequence needs the entire hero to fit.
    const fits = screen.offsetHeight <= innerHeight - inset + 5;
    if (enabled && (compact !== phone.matches || pinned !== fits)) reset();
    pinned = fits;
    compact = phone.matches;
    const starting = !enabled;
    const small = compact || slow || (device.deviceMemory ?? 8) <= 4;
    player ??= createPlayer(canvas, fallback, small, schedule);
    enabled = true;
    if (!pinned) {
      position = 0;
      travel = Math.max(1, screen.offsetHeight);
      syncScroll();
      return;
    }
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
    if (starting) position = clamp(offsetFromStart(), 0, travel + tail);
    syncScroll();
  }

  function visibility() {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else syncScroll();
  }
  function contextLost(event: Event) {
    event.preventDefault();
    player?.switchTo2D();
    syncScroll();
  }
  canvas.addEventListener("webglcontextlost", contextLost);
  const observer = new ResizeObserver(configure);
  [parts.header,screen,parts.stage,parts.phrase,parts.deck].forEach(el=>observer.observe(el));
  window.addEventListener("scroll",syncScroll,{passive:true});
  window.addEventListener("scrollend",syncScroll);
  window.addEventListener("resize",configure);
  window.addEventListener("pageshow",configure);
  document.addEventListener("visibilitychange",visibility);
  reduced.addEventListener("change",configure);
  phone.addEventListener("change",configure);
  device.connection?.addEventListener("change",configure);
  document.fonts?.ready.then(configure);
  configure();
  return () => {
    disposed = true;
    observer.disconnect();
    canvas.removeEventListener("webglcontextlost", contextLost);
    window.removeEventListener("scroll",syncScroll);
    window.removeEventListener("scrollend",syncScroll);
    window.removeEventListener("resize",configure);
    window.removeEventListener("pageshow",configure);
    document.removeEventListener("visibilitychange",visibility);
    reduced.removeEventListener("change",configure);
    phone.removeEventListener("change",configure);
    device.connection?.removeEventListener("change",configure);
    reset();
  };
}
