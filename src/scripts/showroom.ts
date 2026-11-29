/**
 * 360° showroom: Photo Sphere Viewer with custom controls and material hotspots.
 *
 * - Photo Sphere Viewer and Three.js are loaded with dynamic imports, only here.
 * - States on #viewer[data-state]: idle → loading → ready | error | unsupported.
 * - Keyboard (while the viewer has focus): arrow keys look around, +/- zoom, Home resets.
 * - Lifecycle: the viewer (WebGL context) is destroyed on `pagehide` and recreated on
 *   `pageshow` when the page comes back from the back-forward cache.
 */
import type { Viewer } from '@photo-sphere-viewer/core';
import type { Hotspot, ViewAngle } from '../data/showroom';
import {
  choosePanoramaVariant,
  panoramaCandidates,
  readDeviceProfile,
  type PanoramaSources,
  type PanoramaVariant,
} from './panorama-source';

interface ShowroomConfig {
  sources: PanoramaSources;
  start: ViewAngle & { zoom: number };
  verticalRange: [number, number];
  hotspots: Hotspot[];
}

type State = 'idle' | 'loading' | 'ready' | 'error' | 'unsupported';

const toRad = (degrees: number) => (degrees * Math.PI) / 180;
const toDeg = (radians: number) => (radians * 180) / Math.PI;
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Keyboard steps. */
const YAW_STEP = 15;
const PITCH_STEP = 10;
const ZOOM_STEP = 15;

/**
 * Hotspot button placed in the panorama as a marker (keyboard and screen reader friendly).
 * Returns a wrapper: the markers plugin sets inline `display: block` on the element it receives.
 */
function createHotspotButton(spot: Hotspot, onOpen: (spot: Hotspot, button: HTMLElement) => void) {
  const wrapper = document.createElement('div');
  wrapper.className = 'hs-marker';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'hs';
  button.dataset['hotspot'] = spot.id;
  button.setAttribute('aria-haspopup', 'dialog');
  const dot = document.createElement('span');
  dot.className = 'hs-dot';
  dot.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  label.className = 'hs-label';
  label.textContent = spot.label;
  button.append(dot, label);
  button.addEventListener('click', () => onOpen(spot, button));
  wrapper.append(button);
  return wrapper;
}

/** Fills and opens the material dialog. */
function openMaterialDialog(dialog: HTMLDialogElement, spot: Hotspot) {
  const field = (name: string) => dialog.querySelector<HTMLElement>(`[data-field="${name}"]`);
  const set = (name: string, text: string) => {
    const element = field(name);
    if (element) element.textContent = text;
  };
  set('category', spot.category);
  set('material', spot.material);
  set('description', spot.description);
  const specs = field('specs');
  specs?.replaceChildren(
    ...spot.specs.map(({ term, value }) => {
      const row = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = term;
      dd.textContent = value;
      row.append(dt, dd);
      return row;
    }),
  );
  dialog.dataset['hotspot'] = spot.id;
  if (!dialog.open) dialog.showModal();
}

/** WebGL 2 probe context (Photo Sphere Viewer 5 requires WebGL 2), or null. */
function probeWebGL2(): WebGL2RenderingContext | null {
  try {
    return document.createElement('canvas').getContext('webgl2');
  } catch {
    return null;
  }
}

export function initShowroom(): void {
  const root = document.querySelector<HTMLElement>('#viewer');
  const tour = root?.closest('section');
  if (!root || !tour || !root.dataset['config']) return;
  const viewerRoot = root;
  const config = JSON.parse(root.dataset['config']) as ShowroomConfig;

  let viewer: Viewer | null = null;
  let generation = 0;

  const dialog = tour.querySelector<HTMLDialogElement>('dialog.material');
  /** Hotspot that opened the dialog; the viewer prevents it from taking focus on click. */
  let opener: HTMLElement | null = null;
  // Close via the close button or a click on the backdrop; Escape is native.
  dialog?.querySelector('[data-action="close"]')?.addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog?.addEventListener('close', () => {
    if (opener?.isConnected) opener.focus();
    opener = null;
  });

  const resetButton = tour.querySelector<HTMLButtonElement>('[data-action="reset"]');
  const zoomInButton = tour.querySelector<HTMLButtonElement>('[data-action="zoom-in"]');
  const zoomOutButton = tour.querySelector<HTMLButtonElement>('[data-action="zoom-out"]');

  /** Controls work only with a ready viewer; zoom buttons stop at the limits. */
  function updateControls() {
    const ready = viewerRoot.dataset['state'] === 'ready' && viewer !== null;
    const zoom = ready && viewer ? viewer.getZoomLevel() : 0;
    if (resetButton) resetButton.disabled = !ready;
    // Animated zooms end a fraction short of the limits (e.g. 99.9).
    if (zoomInButton) zoomInButton.disabled = !ready || zoom >= 99.5;
    if (zoomOutButton) zoomOutButton.disabled = !ready || zoom <= 0.5;
  }

  function setState(state: State, message?: string) {
    viewerRoot.dataset['state'] = state;
    updateControls();
    for (const panel of tour?.querySelectorAll<HTMLElement>('[data-status]') ?? []) {
      panel.hidden = panel.dataset['status'] !== state;
    }
    if (message) {
      const text = tour?.querySelector('[data-error-text]');
      if (text) text.textContent = message;
    }
    tour?.dispatchEvent(new CustomEvent('showroom:state', { detail: state }));
  }

  /** Mirrors the camera on the element (used by the controls and by tests). */
  function syncCamera() {
    if (!viewer) return;
    const { yaw, pitch } = viewer.getPosition();
    viewerRoot.dataset['yaw'] = toDeg(yaw).toFixed(1);
    viewerRoot.dataset['pitch'] = toDeg(pitch).toFixed(1);
    viewerRoot.dataset['zoom'] = String(Math.round(viewer.getZoomLevel()));
  }

  /** Moves the camera, animated unless reduced motion is requested. */
  function moveTo(target: { yaw?: number; pitch?: number; zoom?: number }, speed = 400) {
    if (!viewer) return;
    if (prefersReducedMotion()) {
      if (target.yaw !== undefined || target.pitch !== undefined) {
        const current = viewer.getPosition();
        viewer.rotate({ yaw: target.yaw ?? current.yaw, pitch: target.pitch ?? current.pitch });
      }
      if (target.zoom !== undefined) viewer.zoom(target.zoom);
      return;
    }
    // animate() needs a complete position: fill in the axis that does not change.
    const current = viewer.getPosition();
    const position =
      target.yaw !== undefined || target.pitch !== undefined
        ? { yaw: target.yaw ?? current.yaw, pitch: target.pitch ?? current.pitch }
        : {};
    void viewer.animate({ ...position, zoom: target.zoom ?? viewer.getZoomLevel(), speed });
  }

  type Modules = [
    typeof import('@photo-sphere-viewer/core'),
    typeof import('@photo-sphere-viewer/markers-plugin'),
    typeof import('@photo-sphere-viewer/visible-range-plugin'),
  ];
  let modules: Modules | null = null;
  /** Chosen panorama variant followed by smaller fallbacks. */
  let candidates: PanoramaVariant[] = [];

  async function start() {
    if (viewer || viewerRoot.dataset['state'] === 'loading') return;
    const gl = probeWebGL2();
    if (!gl) {
      setState('unsupported');
      return;
    }
    candidates = panoramaCandidates(choosePanoramaVariant(readDeviceProfile(gl)));
    // Release the probe context right away; browsers limit the number of live contexts.
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    setState('loading');
    const run = ++generation;
    try {
      modules ??= await Promise.all([
        import('@photo-sphere-viewer/core'),
        import('@photo-sphere-viewer/markers-plugin'),
        import('@photo-sphere-viewer/visible-range-plugin'),
      ]);
      if (run !== generation) return; // destroyed while loading
      createViewer(candidates[0] ?? 'standard');
    } catch (error) {
      destroy();
      const unsupported = error instanceof Error && /webgl/i.test(error.message);
      setState(unsupported ? 'unsupported' : 'error');
    }
  }

  /** Releases the current viewer without changing the visible state. */
  function teardownViewer() {
    viewer?.destroy();
    viewer = null;
    viewerRoot.replaceChildren();
  }

  function createViewer(variant: PanoramaVariant) {
    if (!modules) return;
    const [{ Viewer: PhotoSphereViewer }, { MarkersPlugin }, { VisibleRangePlugin }] = modules;
    viewerRoot.dataset['variant'] = variant;
    const markers = config.hotspots.map((spot) => ({
      id: spot.id,
      position: { yaw: toRad(spot.yaw), pitch: toRad(spot.pitch) },
      element: createHotspotButton(spot, (selected, button) => {
        if (!dialog) return;
        opener = button;
        openMaterialDialog(dialog, selected);
      }),
      // The dot (first child) sits on the material; the label extends to the right.
      anchor: 'left center',
    }));
    const instance = new PhotoSphereViewer({
      container: viewerRoot,
      panorama: config.sources[variant],
      navbar: false,
      loadingTxt: '',
      keyboard: false,
      mousewheel: true,
      mousewheelCtrlKey: false,
      touchmoveTwoFingers: false,
      defaultYaw: toRad(config.start.yaw),
      defaultPitch: toRad(config.start.pitch),
      defaultZoomLvl: config.start.zoom,
      minFov: 30,
      maxFov: 90,
      plugins: [
        MarkersPlugin.withConfig({ markers }),
        // Keeps the visible area away from the distorted poles; yaw stays unlimited.
        VisibleRangePlugin.withConfig({
          verticalRange: [`${config.verticalRange[0]}deg`, `${config.verticalRange[1]}deg`],
        }),
      ],
    });
    viewer = instance;
    instance.addEventListener(
      'ready',
      () => {
        syncCamera();
        setState('ready');
        watchContextLoss();
      },
      { once: true },
    );
    instance.addEventListener('panorama-error', () => {
      // Fall back to the next smaller variant before giving up.
      const next = candidates[candidates.indexOf(variant) + 1];
      teardownViewer();
      if (next) createViewer(next);
      else {
        generation++;
        setState('error', 'Das Panorama konnte nicht geladen werden.');
      }
    });
    instance.addEventListener('position-updated', syncCamera);
    instance.addEventListener('zoom-updated', () => {
      syncCamera();
      updateControls();
    });
  }

  /** The browser may drop the WebGL context (GPU reset, memory pressure): offer a restart. */
  function watchContextLoss() {
    viewerRoot.querySelector('canvas')?.addEventListener(
      'webglcontextlost',
      () => {
        destroy();
        setState('error', 'Die 3D-Darstellung wurde vom Browser unterbrochen.');
      },
      { once: true },
    );
  }

  function destroy() {
    generation++;
    if (dialog?.open) dialog.close();
    teardownViewer();
    if (viewerRoot.dataset['state'] !== 'error' && viewerRoot.dataset['state'] !== 'unsupported') {
      setState('idle');
    }
  }

  // Keyboard navigation while the viewer itself has focus.
  viewerRoot.addEventListener('keydown', (event) => {
    if (!viewer || event.target !== viewerRoot) return;
    const { yaw, pitch } = viewer.getPosition();
    const zoom = viewer.getZoomLevel();
    const actions: Record<string, () => void> = {
      ArrowLeft: () => moveTo({ yaw: yaw - toRad(YAW_STEP) }, 250),
      ArrowRight: () => moveTo({ yaw: yaw + toRad(YAW_STEP) }, 250),
      ArrowUp: () => moveTo({ pitch: pitch + toRad(PITCH_STEP) }, 250),
      ArrowDown: () => moveTo({ pitch: pitch - toRad(PITCH_STEP) }, 250),
      '+': () => moveTo({ zoom: Math.min(100, zoom + ZOOM_STEP) }, 250),
      '=': () => moveTo({ zoom: Math.min(100, zoom + ZOOM_STEP) }, 250),
      '-': () => moveTo({ zoom: Math.max(0, zoom - ZOOM_STEP) }, 250),
      Home: () => reset(),
    };
    const action = actions[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  });

  function reset() {
    moveTo(
      { yaw: toRad(config.start.yaw), pitch: toRad(config.start.pitch), zoom: config.start.zoom },
      600,
    );
  }

  // Custom controls (the viewer's own navbar is disabled).
  resetButton?.addEventListener('click', () => reset());
  zoomInButton?.addEventListener('click', () => {
    if (viewer) moveTo({ zoom: Math.min(100, viewer.getZoomLevel() + ZOOM_STEP) }, 300);
  });
  zoomOutButton?.addEventListener('click', () => {
    if (viewer) moveTo({ zoom: Math.max(0, viewer.getZoomLevel() - ZOOM_STEP) }, 300);
  });

  tour.querySelector('[data-action="retry"]')?.addEventListener('click', () => {
    destroy();
    setState('idle');
    void start();
  });

  // Back-forward cache: release WebGL on leave, rebuild when the page is restored.
  window.addEventListener('pagehide', () => destroy());
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) void start();
  });

  void start();
}
