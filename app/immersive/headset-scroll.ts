const frameCount = 48;
const tilesPerSheet = 4;
const sheetCount = frameCount / tilesPerSheet;
const clamp = (value: number) => Math.max(0, Math.min(1, value));

function ease(start: number, end: number, value: number) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

type NetworkPreference = EventTarget & { saveData?: boolean; effectiveType?: string };
type DeviceHints = Navigator & { deviceMemory?: number; connection?: NetworkPreference };

/** Cache a small window around the scrub position. A slow transfer never clears the last painted pose. */
function createPlayer(canvas: HTMLCanvasElement, near: HTMLCanvasElement, compact: boolean) {
  const context = canvas.getContext("2d", { alpha: true });
  const foreground = near.getContext("2d", { alpha: true });
  if (!context) return null;

  const tile = compact ? 448 : 704;
  const prefix = compact ? "compact" : "wide";
  const cache = new Map<number, HTMLImageElement>();
  const pending = new Map<number, HTMLImageElement>();
  const failed = new Set<number>();
  let active = true;
  let target = 0;
  let painted = -1;
  let paintedNear = -1;
  let direction = 1;
  let desiredSheets: number[] = [];
  canvas.width = canvas.height = near.width = near.height = tile;
  const depth = new Image();
  depth.decoding = "async";
  depth.onload = () => show();

  function show() {
    if (!active || !context) return;
    if (target === 0) {
      delete canvas.dataset.painted;
      delete near.dataset.painted;
      painted = paintedNear = -1;
      return;
    }
    const sheet = cache.get(Math.floor(target / tilesPerSheet));
    if (!sheet) return;
    const index = target % tilesPerSheet;
    if (painted !== target) {
      context.clearRect(0, 0, tile, tile);
      context.drawImage(sheet, (index % 2) * tile, Math.floor(index / 2) * tile, tile, tile, 0, 0, tile, tile);
      canvas.dataset.painted = String(target);
      painted = target;
    }
    if (!foreground || !depth.naturalWidth || paintedNear === target) return;
    const maskTile = depth.naturalWidth / 8;
    foreground.clearRect(0, 0, tile, tile);
    foreground.drawImage(canvas, 0, 0);
    foreground.globalCompositeOperation = "destination-in";
    foreground.drawImage(depth, (target % 8) * maskTile, Math.floor(target / 8) * maskTile, maskTile, maskTile, 0, 0, tile, tile);
    foreground.globalCompositeOperation = "source-over";
    near.dataset.painted = String(target);
    paintedNear = target;
  }

  function loadWindow() {
    if (!active) return;
    for (const key of desiredSheets) {
      if (pending.size >= 2) break;
      if (key < 0 || key >= sheetCount || pending.has(key) || failed.has(key) || cache.has(key)) continue;
      const image = new Image();
      image.decoding = "async";
      image.fetchPriority = key === desiredSheets[0] && target > 0 ? "high" : "low";
      pending.set(key, image);
      image.onload = async () => {
        try {
          await image.decode();
          if (!active) return;
          cache.set(key, image);
          for (const old of cache.keys()) {
            if (Math.abs(old - desiredSheets[0]) > 2) cache.delete(old);
          }
          show();
        } catch {
          failed.add(key);
        } finally {
          pending.delete(key);
          loadWindow();
        }
      };
      image.onerror = () => { failed.add(key); pending.delete(key); loadWindow(); };
      image.src = `/immersive/${prefix}/${String(key).padStart(2, "0")}.webp`;
    }
  }

  return {
    seek(frame: number) {
      if (foreground && !depth.src) depth.src = "/immersive/near-depth.webp";
      if (frame !== target) direction = frame > target ? 1 : -1;
      target = frame;
      const center = Math.floor(frame / tilesPerSheet);
      desiredSheets = target === 0 ? [0] : [center, center + direction, center - direction];
      show();
      loadWindow();
    },
    dispose() {
      active = false;
      for (const img of pending.values()) { img.onload = img.onerror = null; }
      pending.clear();
      cache.clear();
      depth.onload = null;
      delete canvas.dataset.painted;
      delete near.dataset.painted;
    },
  };
}

export function bindHeadsetScroll(track: HTMLElement, screen: HTMLDivElement, canvas: HTMLCanvasElement, near: HTMLCanvasElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const phone = matchMedia("(max-width: 700px)");
  const device = navigator as DeviceHints;
  let player: ReturnType<typeof createPlayer> = null;
  let compact = phone.matches;
  let raf = 0;
  let posterReady = false;
  let travel = 0;
  const poster = screen.querySelector<HTMLImageElement>("picture img");

  function reset() {
    player?.dispose();
    player = null;
    delete track.dataset.motion;
    screen.removeAttribute("style");
  }

  function paint() {
    raf = 0;
    if (!player || travel <= 0) return;
    // Sticky progress follows the document, including keyboard scroll, touch, history restoration and upward scroll.
    const p = clamp(-track.getBoundingClientRect().top / travel);
    const departure = ease(.66, .995, p);
    const move = ease(.08, .90, p);
    const first = ease(.10, .29, p);
    const second = ease(.65, .81, p);
    const pass = ease(.21, .33, p) * (1 - ease(.58, .70, p));
    const cross = ease(.21, .70, p);
    const style = screen.style;
    style.setProperty("--progress", String(p));
    style.setProperty("--intro-opacity", String(1 - first));
    style.setProperty("--intro-y", `-${first * (compact ? 12 : 28)}px`);
    style.setProperty("--next-opacity", String(second));
    style.setProperty("--next-y", `${(1 - second) * 22}px`);
    style.setProperty("--type-opacity", String(pass));
    style.setProperty("--type-x", `${(1 - 2 * cross) * (compact ? 46 : 58)}%`);
    style.setProperty("--object-x", `${move * (compact ? 6 : 29)}%`);
    style.setProperty("--object-y", `${move * (compact ? 5 : 8)}%`);
    style.setProperty("--object-scale", String(1 - move * .13 - departure * .14));
    style.setProperty("--object-opacity", String(1 - departure));
    // Preserve the sharper static first angle until scroll begins; all other angles are physically rendered poses.
    if (posterReady || p > 0) player.seek(Math.round(ease(0, .93, p) * (frameCount - 1)));
  }

  function schedule() {
    if (player && !raf) raf = requestAnimationFrame(paint);
  }
  function configure() {
    const economical = device.connection?.saveData || /(^|-)2g$/.test(device.connection?.effectiveType || "");
    const limitedMemory = device.deviceMemory !== undefined && device.deviceMemory <= 2;
    if (reduced.matches || economical || limitedMemory || screen.offsetHeight > innerHeight + 4) {
      reset();
      return;
    }
    if (player && compact !== phone.matches) reset();
    compact = phone.matches;
    player ??= createPlayer(canvas, near, compact);
    if (!player) return;
    track.dataset.motion = "on";
    travel = track.offsetHeight - screen.offsetHeight;
    schedule();
  }
  function onPoster() { posterReady = true; schedule(); }
  function restored() { configure(); schedule(); }
  posterReady = Boolean(poster?.complete && poster.naturalWidth);
  poster?.addEventListener("load", onPoster);
  const observer = new ResizeObserver(configure);
  observer.observe(screen);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", configure);
  window.addEventListener("pageshow", restored);
  phone.addEventListener("change", configure);
  reduced.addEventListener("change", configure);
  device.connection?.addEventListener("change", configure);
  configure();
  return () => {
    observer.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", configure);
    window.removeEventListener("pageshow", restored);
    reduced.removeEventListener("change", configure);
    phone.removeEventListener("change", configure);
    device.connection?.removeEventListener("change", configure);
    poster?.removeEventListener("load", onPoster);
    cancelAnimationFrame(raf);
    reset();
  };
}
