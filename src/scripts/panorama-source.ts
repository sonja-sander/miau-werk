/**
 * Chooses one panorama variant per visit (no progressive streaming): only the chosen
 * file is downloaded. If it fails to load, the viewer falls back to the next smaller one.
 *
 *   high      7096 × 3548  ~1.7 MB   GPU ≈ 100 MB (+ mipmaps)
 *   standard  4096 × 2048  ~0.6 MB   GPU ≈  34 MB (+ mipmaps)
 *   preview   1024 ×  512  ~0.04 MB  GPU ≈   2 MB
 *
 * - preview:  Save-Data or 2G connections, or GPUs below 4096px textures
 * - high:     fine pointer (desktop), texture limit ≥ 8192px, ≥ 8 GB device memory when
 *             reported, no slow connection, and a viewport that benefits from the extra
 *             detail (≥ 1400 device pixels wide); the standard variant already exceeds
 *             the screen's pixel density on phones and small screens
 * - standard: everything else
 */
export type PanoramaVariant = 'preview' | 'standard' | 'high';

export interface PanoramaSources {
  preview: string;
  standard: string;
  high: string;
}

export interface DeviceProfile {
  maxTextureSize: number;
  viewportWidth: number;
  devicePixelRatio: number;
  finePointer: boolean;
  /** navigator.deviceMemory in GB (Chromium only). */
  deviceMemory?: number | undefined;
  /** navigator.connection.effectiveType (Chromium only). */
  effectiveType?: string | undefined;
  saveData?: boolean | undefined;
}

const ORDER: PanoramaVariant[] = ['high', 'standard', 'preview'];

export function choosePanoramaVariant(device: DeviceProfile): PanoramaVariant {
  const slow = device.effectiveType === 'slow-2g' || device.effectiveType === '2g';
  if (device.saveData || slow || device.maxTextureSize < 4096) return 'preview';
  const enoughMemory = device.deviceMemory === undefined || device.deviceMemory >= 8;
  const largeViewport = device.viewportWidth * device.devicePixelRatio >= 1400;
  if (
    device.finePointer &&
    device.maxTextureSize >= 8192 &&
    enoughMemory &&
    largeViewport &&
    device.effectiveType !== '3g'
  ) {
    return 'high';
  }
  return 'standard';
}

/** The chosen variant followed by the smaller fallbacks. */
export function panoramaCandidates(chosen: PanoramaVariant): PanoramaVariant[] {
  return ORDER.slice(ORDER.indexOf(chosen));
}

/** Reads the device profile in the browser; `gl` is a WebGL 2 context used for the probe. */
export function readDeviceProfile(gl: WebGL2RenderingContext): DeviceProfile {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { effectiveType?: string; saveData?: boolean };
  };
  return {
    maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE) as number,
    viewportWidth: window.innerWidth,
    devicePixelRatio: window.devicePixelRatio || 1,
    finePointer: window.matchMedia('(pointer: fine)').matches,
    deviceMemory: nav.deviceMemory,
    effectiveType: nav.connection?.effectiveType,
    saveData: nav.connection?.saveData,
  };
}
