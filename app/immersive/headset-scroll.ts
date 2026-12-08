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

  function warm(angle: number, ahead: number) {
    const next = Math.floor(angle / 4);
    const sign = ahead >= angle ? 1 : -1;
    if (next === group && sign === direction) return;
    group = next; direction = sign;
    wanted = [next, next + sign, next - sign, next + 2 * sign];
    for (const key of detailed.keys()) if (Math.abs(key - next) > 2) detailed.delete(key);
    fill();
  }

  function paint(angle: number) {
    if (!ctx) return false;
    if (angle < .001) { delete canvas.dataset.angle; return true; }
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
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  if (!stage || !mount || !product || !phrase || !intro || !header) return;
  const parts = { stage, mount, product, phrase, intro, header };
  const phone = matchMedia("(max-width: 700px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const device = navigator as Device;
  let compact = phone.matches, disposed = false;
  let player: ReturnType<typeof createPlayer> = null;
  let raf = 0, last = 0, position = 0, angle = 0;
  let inset = 0, travel = 1;
  let layout = { w: 0, h: 0, pad: 0, cx: 0, cy: 0, size: 0, shiftX: 0, shiftY: 0, tw: 0, th: 0, endY: 0 };

  function reset() {
    cancelAnimationFrame(raf); raf = 0;
    player?.dispose(); player = null; angle = 0;
    delete track.dataset.motion;
    [parts.product, parts.phrase, parts.intro].forEach(el => el.removeAttribute("style"));
  }
  function schedule() {
    if (!disposed && player && !raf && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }
  function compose(p: number) {
    const { w,h,pad,cx,cy,size,tw,th,shiftX,shiftY,endY } = layout;
    const move = ease(.045,.96,p), exit = ease(.73,.995,p);
    const scale = 1 - .14 * move - .12 * exit;
    const dx = Math.max(0, Math.min(shiftX * move, w - cx - size * scale / 2 - 6));
    const dy = Math.max(0, Math.min(shiftY * move, h - cy - size * scale / 2 - 6));
    parts.product.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${scale})`;
    parts.product.style.opacity = String(1 - exit);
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
    if (!player || disposed) return;
    const dt = Math.min(.064, Math.max(.001,(now - last)/1000));
    last = now;
    const top = track.getBoundingClientRect().top;
    const target = clamp((inset - top) / travel);
    const outside = top + track.offsetHeight <= inset || top > innerHeight;
    position = outside ? target : target + (position - target) * Math.exp(-dt / .082);
    if (Math.abs(position - target) < .00025) position = target;
    compose(position);
    const goal = ease(0,.98,position) * (frames-1);
    const next = outside ? goal : angle + clamp(goal-angle,-100*dt,100*dt);
    player.warm(next,goal);
    const painted = player.paint(next);
    if (painted) angle = next;
    if (!outside && (position !== target || (painted && Math.abs(angle - goal) > .001))) raf = requestAnimationFrame(tick);
  }
  function configure() {
    if (disposed) return;
    inset = parts.header.offsetHeight;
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
    const size = Math.max(1,Math.min(cradle.width*(compact ? 1 : .50),cradle.height-(compact ? 4 : 12),928));
    parts.product.style.width = size + "px";
    const cx = cradle.left-box.left+cradle.width/2, cy = cradle.top-box.top+cradle.height/2;
    const pad = parseFloat(getComputedStyle(parts.stage).paddingLeft);
    const th = parts.phrase.offsetHeight;
    layout = {w:box.width,h:box.height,pad,cx,cy,size,shiftX:size*(compact ? .12 : .40),shiftY:size*(compact ? .09 : .12),
      tw:parts.phrase.offsetWidth,th,endY:compact ? parts.intro.offsetTop + th/2 : box.height*.51};
    if (starting) position = clamp((inset-track.getBoundingClientRect().top)/travel);
    schedule();
  }

  const observer = new ResizeObserver(configure);
  [parts.header,screen,parts.stage,parts.phrase].forEach(el=>observer.observe(el));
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
