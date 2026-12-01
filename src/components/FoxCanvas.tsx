import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: number;
  curlPhase: number;
  depth: number;
  trail: Array<{ x: number; y: number }>;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  size: number;
  alpha: number;
  phase: number;
  depth: number;
}

interface EchoFrame {
  x: number;
  y: number;
  tilt: number;
  facing: number;
  scaleX: number;
  scaleY: number;
  depthScale: number;
  alpha: number;
}

interface CursorStarDust {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  alpha: number;
  twinklePhase: number;
}

interface FlameWisp {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  width: number;
  height: number;
  alpha: number;
  phase: number;
  tint: 'white' | 'sapphire';
}

interface CosmicStar {
  nx: number;
  ny: number;
  size: number;
  alpha: number;
  depth: number;
  phase: number;
  hue: number;
  sat: number;
}

type PoseKey = 'idle' | 'crouch' | 'leapUp' | 'apex' | 'land';

interface PoseLayerSet {
  cutout: HTMLCanvasElement;
  magenta: HTMLCanvasElement;
  cyan: HTMLCanvasElement;
  gold: HTMLCanvasElement;
  crimson: HTMLCanvasElement;
  rimLight: HTMLCanvasElement;
  whiteFlame: HTMLCanvasElement;
  bufW: number;
  bufH: number;
  aspect: number;
  colW: number;
  colH: number;
  colField: Float32Array;
  tailRootU: number;
  tailRootV: number;
  baseTailCount: number;
}

interface FoxTailAsset {
  plume: HTMLCanvasElement;
  rim: HTMLCanvasElement;
  bufW: number;
  bufH: number;
  aspect: number;
  rootU: number;
  rootV: number;
}

const FOX_POSE_TAIL_META: Record<PoseKey, { rootX: number; rootY: number; baseTails: number }> = {
  idle: { rootX: 0.30, rootY: 0.61, baseTails: 2 },
  crouch: { rootX: 0.34, rootY: 0.65, baseTails: 1 },
  leapUp: { rootX: 0.29, rootY: 0.62, baseTails: 1 },
  apex: { rootX: 0.34, rootY: 0.62, baseTails: 2 },
  land: { rootX: 0.30, rootY: 0.49, baseTails: 2 },
};

const TAIL_FAN_SPECS = [
  { angle: -0.92, mirrorX: 1, scale: 0.84, swayAmp: 0.095, speed: 2.3, phase: 0.4, depthAlpha: 0.72, liftSign: 1 },
  { angle: -0.62, mirrorX: 1, scale: 0.90, swayAmp: 0.085, speed: 2.7, phase: 1.3, depthAlpha: 0.78, liftSign: 1 },
  { angle: -0.34, mirrorX: 1, scale: 0.96, swayAmp: 0.08, speed: 3.1, phase: 2.2, depthAlpha: 0.84, liftSign: 0.8 },
  { angle: -0.10, mirrorX: 1, scale: 1.0, swayAmp: 0.075, speed: 2.9, phase: 3.1, depthAlpha: 0.88, liftSign: 0.5 },
  { angle: 0.16, mirrorX: 1, scale: 0.95, swayAmp: 0.085, speed: 3.3, phase: 4.0, depthAlpha: 0.86, liftSign: 0.3 },
  { angle: 0.36, mirrorX: -1, scale: 0.86, swayAmp: 0.09, speed: 2.6, phase: 4.9, depthAlpha: 0.78, liftSign: -0.5 },
  { angle: 0.62, mirrorX: -1, scale: 0.82, swayAmp: 0.095, speed: 3.0, phase: 5.7, depthAlpha: 0.75, liftSign: -0.8 },
  { angle: -1.16, mirrorX: 1, scale: 0.78, swayAmp: 0.10, speed: 2.8, phase: 0.9, depthAlpha: 0.70, liftSign: 1.1 },
] as const;

const GODDESS_TAIL_FAN_SPECS = [
  { angle: -1.04, mirrorX: 1, scale: 0.78, swayAmp: 0.11, speed: 1.85, phase: 0.2, depthAlpha: 0.72 },
  { angle: -0.72, mirrorX: 1, scale: 0.86, swayAmp: 0.10, speed: 2.15, phase: 1.0, depthAlpha: 0.78 },
  { angle: -0.38, mirrorX: 1, scale: 0.94, swayAmp: 0.09, speed: 2.40, phase: 1.9, depthAlpha: 0.84 },
  { angle: -0.05, mirrorX: 1, scale: 0.98, swayAmp: 0.085, speed: 2.25, phase: 2.7, depthAlpha: 0.88 },
  { angle: 0.30, mirrorX: 1, scale: 0.92, swayAmp: 0.09, speed: 2.50, phase: 3.5, depthAlpha: 0.86 },
  { angle: -0.02, mirrorX: -1, scale: 0.96, swayAmp: 0.085, speed: 2.30, phase: 4.2, depthAlpha: 0.88 },
  { angle: 0.34, mirrorX: -1, scale: 0.90, swayAmp: 0.095, speed: 2.10, phase: 5.0, depthAlpha: 0.82 },
  { angle: 0.68, mirrorX: -1, scale: 0.84, swayAmp: 0.105, speed: 2.35, phase: 5.8, depthAlpha: 0.76 },
  { angle: 1.00, mirrorX: -1, scale: 0.76, swayAmp: 0.115, speed: 1.95, phase: 0.7, depthAlpha: 0.70 },
] as const;

const FOX_POSES: Record<PoseKey, string> = {
  idle: '/src/assets/images/fox_pose_idle_1795996941579.jpg',
  crouch: '/src/assets/images/fox_pose_crouch_1795996940426.jpg',
  leapUp: '/src/assets/images/fox_pose_leap_up_1795996940435.jpg',
  apex: '/assets/aistudio/image_989a5fba.png',
  land: '/src/assets/images/fox_pose_land_1795996941479.jpg',
};

const GODDESS2_FORM_SRC = '/assets/aistudio/75b4d0e49dc9a61a34c5d0ec72fc9f3b_41f03086.jpg';

function resolveAssetUrl(path: string): string {
  const base = (window as Window & { __FCA_ASSET_BASE__?: string }).__FCA_ASSET_BASE__;
  if (/^https?:\/\//i.test(path)) return path;
  const cleanPath = path.replace(/^\/+/, '');
  if (base) {
    return `${base.replace(/\/+$/, '')}/${cleanPath}`;
  }
  return new URL(cleanPath, document.baseURI).pathname;
}

type ActiveForm = 'fox' | 'goddess';

interface TrimResult {
  canvas: HTMLCanvasElement;
  cropX: number;
  cropY: number;
  cropW: number;
  cropH: number;
}

function trimTransparentBoundsWithMeta(source: HTMLCanvasElement, pad = 10): TrimResult {
  const sctx = source.getContext('2d');
  if (!sctx) {
    return { canvas: source, cropX: 0, cropY: 0, cropW: source.width, cropH: source.height };
  }
  const w = source.width;
  const h = source.height;
  const data = sctx.getImageData(0, 0, w, h).data;

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return { canvas: source, cropX: 0, cropY: 0, cropW: w, cropH: h };
  }

  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(w - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(h - cropY, maxY - minY + 1 + pad * 2);

  const trimmed = document.createElement('canvas');
  trimmed.width = cropW;
  trimmed.height = cropH;
  const tctx = trimmed.getContext('2d');
  if (!tctx) {
    return { canvas: source, cropX: 0, cropY: 0, cropW: w, cropH: h };
  }
  tctx.drawImage(source, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
  return { canvas: trimmed, cropX, cropY, cropW, cropH };
}

function trimTransparentBounds(source: HTMLCanvasElement, pad = 10): HTMLCanvasElement {
  return trimTransparentBoundsWithMeta(source, pad).canvas;
}

function extractTransparentFoxCutoutRaw(img: HTMLImageElement, w: number, h: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return off;

  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(img, 0, 0, w, h);
  const imgData = octx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const maxR = Math.min(w, h) * 0.5;
  const alphaBuf = new Uint8Array(w * h);

  const smoothstep = (t: number) => {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const idx = i * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const maxC = Math.max(r, g, b);

      const dist = Math.hypot(x - cx, y - cy) / maxR;
      const edgeMask = dist < 0.74 ? 1 : smoothstep(1 - (dist - 0.74) / 0.25);

      if (maxC <= 26 || edgeMask <= 0) {
        alphaBuf[i] = 0;
      } else {
        const normalized = smoothstep((maxC - 26) / 210);
        const alpha = Math.min(255, Math.round(Math.pow(normalized, 0.92) * edgeMask * 255));
        const boost = Math.min(1.85, 255 / Math.max(maxC, 58));
        data[idx] = Math.min(255, Math.round(r * boost));
        data[idx + 1] = Math.min(255, Math.round(g * boost));
        data[idx + 2] = Math.min(255, Math.round(b * boost));
        alphaBuf[i] = alpha;
      }
    }
  }

  // Prune isolated background star specks and softly anti-alias fox silhouette edges
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const a = alphaBuf[i];
      if (a === 0) {
        data[i * 4 + 3] = 0;
        continue;
      }
      let sum = 0;
      let weight = 0;
      let solidNeighbors = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= w) continue;
          const na = alphaBuf[ny * w + nx];
          if (na > 36 && (dx !== 0 || dy !== 0)) solidNeighbors++;
          const k = dx === 0 && dy === 0 ? 4 : dx === 0 || dy === 0 ? 2 : 1;
          sum += na * k;
          weight += k;
        }
      }
      data[i * 4 + 3] = solidNeighbors <= 1 && a < 150 ? 0 : Math.round(sum / Math.max(1, weight));
    }
  }

  octx.putImageData(imgData, 0, 0);
  return off;
}

function extractFoxTailPlume(crouchRawCutout: HTMLCanvasElement): FoxTailAsset {
  const w = crouchRawCutout.width;
  const h = crouchRawCutout.height;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) {
    return {
      plume: crouchRawCutout,
      rim: crouchRawCutout,
      bufW: w,
      bufH: h,
      aspect: w / Math.max(1, h),
      rootU: 0.85,
      rootV: 0.84,
    };
  }

  octx.drawImage(crouchRawCutout, 0, 0);
  const imgData = octx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const smoothstep = (t: number) => {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  };

  for (let y = 0; y < h; y++) {
    const ny = y / Math.max(1, h);
    const xCutoff = ny <= 0.34 ? 0.53 : 0.365;
    for (let x = 0; x < w; x++) {
      const nx = x / Math.max(1, w);
      const idx = (y * w + x) * 4;
      const a = data[idx + 3];
      if (a === 0) continue;

      const xFade = smoothstep((xCutoff - nx) / 0.048);
      const yFade = smoothstep((0.775 - ny) / 0.06);
      // Soft feather around the tail root join near (0.345, 0.65)
      const rootJoinDist = Math.hypot((nx - 0.345) / 0.055, (ny - 0.65) / 0.075);
      const rootFeather = nx > 0.29 && ny > 0.56 ? smoothstep(1.22 - rootJoinDist * 0.42) : 1;
      const mask = xFade * yFade * rootFeather;
      data[idx + 3] = Math.round(a * mask);
    }
  }

  octx.putImageData(imgData, 0, 0);
  const trimmed = trimTransparentBoundsWithMeta(off, 6);
  const rootU = Math.max(0.05, Math.min(0.95, (0.342 * w - trimmed.cropX) / Math.max(1, trimmed.cropW)));
  const rootV = Math.max(0.05, Math.min(0.95, (0.648 * h - trimmed.cropY) / Math.max(1, trimmed.cropH)));
  const rim = createDirectionalRimCutout(trimmed.canvas, [224, 245, 255], [96, 165, 250]);

  return {
    plume: trimmed.canvas,
    rim,
    bufW: trimmed.cropW,
    bufH: trimmed.cropH,
    aspect: trimmed.cropW / Math.max(1, trimmed.cropH),
    rootU,
    rootV,
  };
}

function refineCutoutAlphaAndEdges(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  keepMask: Uint8Array,
  bottomFadeStart: number,
  bottomFadeEnd: number,
  sideEdgeMargin: number
) {
  const total = w * h;
  const distFromBg = new Uint8Array(total);
  const PASS_MAX = 4;

  for (let i = 0; i < total; i++) {
    distFromBg[i] = keepMask[i] ? PASS_MAX : 0;
  }

  for (let pass = 1; pass <= 3; pass++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (distFromBg[i] !== PASS_MAX) continue;
        let touchesPrev = false;
        for (let dy = -1; dy <= 1 && !touchesPrev; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= h) {
            touchesPrev = true;
            break;
          }
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= w) {
              touchesPrev = true;
              break;
            }
            if (distFromBg[ny * w + nx] === pass - 1) {
              touchesPrev = true;
              break;
            }
          }
        }
        if (touchesPrev) {
          distFromBg[i] = pass;
        }
      }
    }
  }

  const smoothstep = (t: number) => {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  };

  const alphaBuf = new Uint8Array(total);

  for (let y = 0; y < h; y++) {
    const fy = y / h;
    const bottomFade =
      fy >= bottomFadeEnd
        ? 0
        : fy > bottomFadeStart
          ? smoothstep(1 - (fy - bottomFadeStart) / (bottomFadeEnd - bottomFadeStart))
          : 1;

    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const idx = i * 4;
      const dist = distFromBg[i];
      if (dist === 0) {
        alphaBuf[i] = 0;
        continue;
      }

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const lumaGate = smoothstep((luma - 28) / 115);

      let edgeAlpha = 1;
      if (dist === 1) {
        edgeAlpha = 0.08 + lumaGate * 0.42;
        if (luma < 125) {
          const lift = 1.18 + (1 - luma / 125) * 0.35;
          data[idx] = Math.min(255, Math.round(r * lift + 8));
          data[idx + 1] = Math.min(255, Math.round(g * lift + 12));
          data[idx + 2] = Math.min(255, Math.round(b * lift + 20));
        }
      } else if (dist === 2) {
        edgeAlpha = 0.52 + lumaGate * 0.42;
        if (luma < 105) {
          data[idx] = Math.min(255, Math.round(r * 1.12 + 4));
          data[idx + 1] = Math.min(255, Math.round(g * 1.12 + 6));
          data[idx + 2] = Math.min(255, Math.round(b * 1.12 + 10));
        }
      } else if (dist === 3) {
        edgeAlpha = 0.88 + lumaGate * 0.12;
      }

      const fx = x / w;
      const leftEdgeFade = fx < sideEdgeMargin ? smoothstep(fx / sideEdgeMargin) : 1;
      const rightEdgeFade = fx > 1 - sideEdgeMargin ? smoothstep((1 - fx) / sideEdgeMargin) : 1;

      alphaBuf[i] = Math.round(edgeAlpha * bottomFade * leftEdgeFade * rightEdgeFade * 255);
    }
  }

  // Soft 3x3 smoothing pass along silhouette edges for crisp anti-aliased contours
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const idx = i * 4;
      if (distFromBg[i] === PASS_MAX) {
        data[idx + 3] = alphaBuf[i];
        continue;
      }
      let sum = 0;
      let weight = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= w) continue;
          const k = dx === 0 && dy === 0 ? 4 : dx === 0 || dy === 0 ? 2 : 1;
          sum += alphaBuf[ny * w + nx] * k;
          weight += k;
        }
      }
      data[idx + 3] = weight > 0 ? Math.round(sum / weight) : alphaBuf[i];
    }
  }
}

function floodFillAndRetainCharacter(
  w: number,
  h: number,
  bgCandidate: Uint8Array,
  protectedMask: Uint8Array,
  interiorSeedMask: Uint8Array,
  bottomOpenLeftFrac: number,
  bottomOpenRightFrac: number,
  minSecondaryRatio: number
): Uint8Array {
  const total = w * h;
  const exteriorBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const pushIfBg = (x: number, y: number) => {
    const i = y * w + x;
    if (!exteriorBg[i] && bgCandidate[i] && !protectedMask[i]) {
      exteriorBg[i] = 1;
      queue[tail++] = i;
    }
  };

  for (let x = 0; x < w; x++) {
    pushIfBg(x, 0);
    if (x < w * bottomOpenLeftFrac || x > w * bottomOpenRightFrac) {
      pushIfBg(x, h - 1);
    }
  }
  for (let y = 0; y < h; y++) {
    pushIfBg(0, y);
    pushIfBg(w - 1, y);
  }

  // Also seed enclosed interior sky/shrine/water pockets so trapped background areas drain cleanly
  for (let i = 0; i < total; i++) {
    if (interiorSeedMask[i] && bgCandidate[i] && !protectedMask[i] && !exteriorBg[i]) {
      exteriorBg[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % w;
    const cy = (curr - cx) / w;

    if (cx > 0) pushIfBg(cx - 1, cy);
    if (cx < w - 1) pushIfBg(cx + 1, cy);
    if (cy > 0) pushIfBg(cx, cy - 1);
    if (cy < h - 1) pushIfBg(cx, cy + 1);
  }

  // Label connected foreground regions and compute centroids to prune isolated corner blossoms/lanterns
  const compId = new Int32Array(total);
  const compSizes: number[] = [0];
  const compSumX: number[] = [0];
  const compSumY: number[] = [0];
  const compHasProtected: boolean[] = [false];
  let currentComp = 0;

  for (let i = 0; i < total; i++) {
    if (exteriorBg[i] || compId[i] !== 0) continue;
    currentComp++;
    let size = 0;
    let sx = 0;
    let sy = 0;
    let hasProt = false;
    let qHead = 0;
    let qTail = 0;
    queue[qTail++] = i;
    compId[i] = currentComp;

    while (qHead < qTail) {
      const curr = queue[qHead++];
      const cx = curr % w;
      const cy = (curr - cx) / w;
      size++;
      sx += cx;
      sy += cy;
      if (protectedMask[curr]) hasProt = true;

      const neighbors = [
        cx > 0 ? curr - 1 : -1,
        cx < w - 1 ? curr + 1 : -1,
        cy > 0 ? curr - w : -1,
        cy < h - 1 ? curr + w : -1,
      ];
      for (const n of neighbors) {
        if (n >= 0 && !exteriorBg[n] && compId[n] === 0) {
          compId[n] = currentComp;
          queue[qTail++] = n;
        }
      }
    }
    compSizes[currentComp] = size;
    compSumX[currentComp] = sx;
    compSumY[currentComp] = sy;
    compHasProtected[currentComp] = hasProt;
  }

  let mainComp = 0;
  let maxSize = 0;
  for (let c = 1; c < compSizes.length; c++) {
    if (compSizes[c] > maxSize) {
      maxSize = compSizes[c];
      mainComp = c;
    }
  }

  const minKeepSize = Math.max(140, Math.round(total * minSecondaryRatio));
  const compKeep = new Uint8Array(compSizes.length);
  for (let c = 1; c < compSizes.length; c++) {
    if (c === mainComp || compHasProtected[c]) {
      compKeep[c] = 1;
      continue;
    }
    if (compSizes[c] >= minKeepSize) {
      const cx = compSumX[c] / compSizes[c] / w;
      const cy = compSumY[c] / compSizes[c] / h;
      const inTopCorner = cy < 0.16 && (cx < 0.25 || cx > 0.74);
      const inBottomCorner = cy > 0.85 && (cx < 0.26 || cx > 0.66);
      if (!inTopCorner && !inBottomCorner) {
        compKeep[c] = 1;
      }
    }
  }

  const keepMask = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    const cid = compId[i];
    if (cid > 0 && compKeep[cid]) {
      keepMask[i] = 1;
    }
  }
  return keepMask;
}

function extractGoddess2Cutout(img: HTMLImageElement, w: number, h: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return off;

  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(img, 0, 0, w, h);
  const imgData = octx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const total = w * h;

  const bgCandidate = new Uint8Array(total);
  const protectedMask = new Uint8Array(total);
  const interiorSeedMask = new Uint8Array(total);

  for (let y = 0; y < h; y++) {
    const fy = y / h;
    for (let x = 0; x < w; x++) {
      const fx = x / w;
      const i = y * w + x;
      const idx = i * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;

      // Tight surgical anchors on head/ears, kimono torso, bare skin, golden pipe & ribbon highlights
      const dxHead = (fx - 0.505) / 0.056;
      const dyHead = (fy - 0.215) / 0.068;
      const inHeadOval = dxHead * dxHead + dyHead * dyHead <= 1;
      const inLeftEar = fx > 0.44 && fx < 0.492 && fy > 0.076 && fy < 0.19 && (luma > 74 || r > 66);
      const inRightEar = fx > 0.518 && fx < 0.578 && fy > 0.105 && fy < 0.19 && (luma > 74 || r > 66);
      const inKimonoCore = fx > 0.415 && fx < 0.618 && fy >= 0.265 && fy < 0.64;
      const inLowerSkirtAndLegs = fx > 0.43 && fx < 0.585 && fy >= 0.64 && fy < 0.902;
      const isWarmSkin = fx > 0.36 && fx < 0.68 && fy > 0.18 && fy < 0.904 && r > b + 10 && r > 90;
      const inPipeZone = fx >= 0.52 && fx < 0.77 && fy > 0.212 && fy < 0.295 && r > b + 8 && luma > 82;
      const inRibbonGold = fx > 0.045 && fx < 0.43 && fy > 0.69 && fy < 0.892 && r > b - 6 && luma > 58;

      if (
        inHeadOval ||
        inLeftEar ||
        inRightEar ||
        inKimonoCore ||
        inLowerSkirtAndLegs ||
        isWarmSkin ||
        inPipeZone ||
        inRibbonGold
      ) {
        protectedMask[i] = 1;
        continue;
      }

      const inTopMoonBand = fy < 0.076 || (fy < 0.098 && (fx < 0.435 || fx > 0.495));
      const inTopWisteria = fy < 0.185 && (fx < 0.36 || fx > 0.72);
      const inShrineRoof = fy < 0.312 && luma < 114 && b - r < 24;
      const inSideColonnade = (fx < 0.14 || fx > 0.87) && fy < 0.65 && luma < 94;
      const inWaterPocket = fy > 0.74 && luma < 86 && b - r < 34;
      const inBottomWaterSide = fy > 0.894 && (fx < 0.42 || fx > 0.585);
      const inRibbonPath = fx > 0.04 && fx < 0.43 && fy > 0.69 && fy < 0.892;
      const darkThreshold = inRibbonPath ? 52 : 76;

      if (
        luma < darkThreshold ||
        inTopMoonBand ||
        inTopWisteria ||
        inShrineRoof ||
        inSideColonnade ||
        inWaterPocket ||
        inBottomWaterSide ||
        fy > 0.905
      ) {
        bgCandidate[i] = 1;
      }

      // Seed enclosed shrine roof pockets (around ears & under pipe) and water pocket between ribbon & ankles
      const isShrinePocketSeed = fy < 0.305 && luma < 98 && b - r < 20;
      const isWaterPocketSeed = fx > 0.22 && fx < 0.415 && fy > 0.755 && fy < 0.865 && luma < 72;
      if (isShrinePocketSeed || isWaterPocketSeed) {
        interiorSeedMask[i] = 1;
      }
    }
  }

  const keepMask = floodFillAndRetainCharacter(
    w,
    h,
    bgCandidate,
    protectedMask,
    interiorSeedMask,
    0.42,
    0.58,
    0.0014
  );
  refineCutoutAlphaAndEdges(data, w, h, keepMask, 0.885, 0.916, 0.035);

  octx.putImageData(imgData, 0, 0);
  return trimTransparentBounds(off, 10);
}

function createChromaticCutout(cutout: HTMLCanvasElement, tintColor: string): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = cutout.width;
  off.height = cutout.height;
  const octx = off.getContext('2d');
  if (!octx) return off;

  octx.drawImage(cutout, 0, 0);
  octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = tintColor;
  octx.fillRect(0, 0, off.width, off.height);
  octx.globalCompositeOperation = 'source-over';
  return off;
}

function createSoftHaloCutout(cutout: HTMLCanvasElement, tintColor: string): HTMLCanvasElement {
  const tinted = createChromaticCutout(cutout, tintColor);
  const smallW = Math.max(48, Math.round(cutout.width / 5));
  const smallH = Math.max(48, Math.round(cutout.height / 5));

  const small = document.createElement('canvas');
  small.width = smallW;
  small.height = smallH;
  const sctx = small.getContext('2d');
  if (sctx) {
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    if ('filter' in sctx) {
      sctx.filter = 'blur(4px)';
    }
    sctx.drawImage(tinted, 0, 0, smallW, smallH);
  }

  const blurred = document.createElement('canvas');
  blurred.width = cutout.width;
  blurred.height = cutout.height;
  const bctx = blurred.getContext('2d');
  if (bctx) {
    bctx.imageSmoothingEnabled = true;
    bctx.imageSmoothingQuality = 'high';
    if ('filter' in bctx) {
      bctx.filter = 'blur(8px)';
    }
    bctx.drawImage(small, 0, 0, cutout.width, cutout.height);
  }
  return blurred;
}

function createDirectionalRimCutout(
  cutout: HTMLCanvasElement,
  keyColor: [number, number, number],
  bounceColor: [number, number, number]
): HTMLCanvasElement {
  const w = cutout.width;
  const h = cutout.height;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return off;

  octx.drawImage(cutout, 0, 0);
  const srcData = octx.getImageData(0, 0, w, h).data;
  const outImg = octx.createImageData(w, h);
  const out = outImg.data;

  // Compute surface edge normals & specular luminance highlights for crisp Fresnel rim lighting
  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      const i = (y * w + x) * 4;
      const a = srcData[i + 3];
      if (a < 18) continue;

      const ax0 = srcData[((y * w + (x - 2)) * 4) + 3];
      const ax1 = srcData[((y * w + (x + 2)) * 4) + 3];
      const ay0 = srcData[(((y - 2) * w + x) * 4) + 3];
      const ay1 = srcData[(((y + 2) * w + x) * 4) + 3];

      const nx = (ax0 - ax1) / 255;
      const ny = (ay0 - ay1) / 255;
      const grad = Math.min(1, Math.hypot(nx, ny));

      // Upper-right key light direction (-0.56, -0.83) & opposite cool bounce
      const keyDot = Math.max(0, nx * -0.56 + ny * -0.83);
      const bounceDot = Math.max(0, nx * 0.56 + ny * 0.83);

      const r = srcData[i];
      const g = srcData[i + 1];
      const b = srcData[i + 2];
      const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const spec = Math.pow(Math.max(0, (luma - 0.58) / 0.42), 1.7) * 0.52;

      const keyWeight = Math.min(1, grad * keyDot * 1.65 + spec * 0.65);
      const bounceWeight = Math.min(0.65, grad * bounceDot * 0.95);
      const totalAlpha = Math.min(1, (keyWeight + bounceWeight * 0.6) * (a / 255));

      if (totalAlpha > 0.02) {
        const mixSum = Math.max(0.001, keyWeight + bounceWeight);
        out[i] = Math.min(255, Math.round((keyColor[0] * keyWeight + bounceColor[0] * bounceWeight) / mixSum));
        out[i + 1] = Math.min(255, Math.round((keyColor[1] * keyWeight + bounceColor[1] * bounceWeight) / mixSum));
        out[i + 2] = Math.min(255, Math.round((keyColor[2] * keyWeight + bounceColor[2] * bounceWeight) / mixSum));
        out[i + 3] = Math.round(totalAlpha * 255);
      }
    }
  }

  octx.putImageData(outImg, 0, 0);
  return off;
}

function buildSilhouetteField(cutout: HTMLCanvasElement, colW: number, colH: number): Float32Array {
  const off = document.createElement('canvas');
  off.width = colW;
  off.height = colH;
  const octx = off.getContext('2d');
  const len = colW * colH;
  let curr = new Float32Array(len);
  if (!octx) return curr;

  octx.drawImage(cutout, 0, 0, colW, colH);
  const data = octx.getImageData(0, 0, colW, colH).data;
  for (let i = 0; i < len; i++) {
    curr[i] = data[i * 4 + 3] / 255;
  }

  // Smooth the alpha occupancy field across 2 box-blur passes for clean edge normals
  let next = new Float32Array(len);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < colH; y++) {
      const y0 = Math.max(0, y - 1);
      const y2 = Math.min(colH - 1, y + 1);
      for (let x = 0; x < colW; x++) {
        const x0 = Math.max(0, x - 1);
        const x2 = Math.min(colW - 1, x + 1);
        let sum = 0;
        for (let yy = y0; yy <= y2; yy++) {
          const row = yy * colW;
          for (let xx = x0; xx <= x2; xx++) {
            sum += curr[row + xx];
          }
        }
        next[y * colW + x] = sum / ((y2 - y0 + 1) * (x2 - x0 + 1));
      }
    }
    const tmp = curr;
    curr = next;
    next = tmp;
  }

  return curr;
}

function sampleSilhouetteField(layer: PoseLayerSet, u: number, v: number): number {
  const fx = Math.max(0, Math.min(layer.colW - 1.001, u * (layer.colW - 1)));
  const fy = Math.max(0, Math.min(layer.colH - 1.001, v * (layer.colH - 1)));
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const row0 = y0 * layer.colW;
  const row1 = (y0 + 1) * layer.colW;
  const a = layer.colField[row0 + x0];
  const b = layer.colField[row0 + x0 + 1];
  const c = layer.colField[row1 + x0];
  const d = layer.colField[row1 + x0 + 1];
  return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
}

export function FoxCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Load all 5 cosmic fox poses & build transparent PNG cutouts + bloom buffers + isolated cosmic tail plume
    const poseMap: Partial<Record<PoseKey, PoseLayerSet>> = {};
    let fallbackPose: PoseLayerSet | null = null;
    let foxTailAsset: FoxTailAsset | null = null;
    let goddess2Layer: PoseLayerSet | null = null;

    (Object.entries(FOX_POSES) as Array<[PoseKey, string]>).forEach(([key, src]) => {
      const img = new Image();
      const resolvedSrc = resolveAssetUrl(src);
      if (/^https?:\/\//i.test(resolvedSrc)) {
        img.crossOrigin = 'anonymous';
      }
      img.src = resolvedSrc;
      img.onload = () => {
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          const rawAspect = img.naturalWidth / img.naturalHeight;
          const rawH = 540;
          const rawW = Math.round(rawH * rawAspect);
          const rawCutout = extractTransparentFoxCutoutRaw(img, rawW, rawH);
          if (key === 'crouch') {
            foxTailAsset = extractFoxTailPlume(rawCutout);
          }
          const trimmed = trimTransparentBoundsWithMeta(rawCutout, 10);
          const cutout = trimmed.canvas;
          const bufW = cutout.width;
          const bufH = cutout.height;
          const aspect = bufW / Math.max(1, bufH);
          const colH = 72;
          const colW = Math.max(16, Math.round(colH * aspect));
          const colField = buildSilhouetteField(cutout, colW, colH);
          const tailMeta = FOX_POSE_TAIL_META[key];
          const tailRootU = Math.max(0.05, Math.min(0.95, (tailMeta.rootX * rawW - trimmed.cropX) / Math.max(1, bufW)));
          const tailRootV = Math.max(0.05, Math.min(0.95, (tailMeta.rootY * rawH - trimmed.cropY) / Math.max(1, bufH)));
          const layerSet: PoseLayerSet = {
            cutout,
            magenta: createChromaticCutout(cutout, '#ff1ec8'),
            cyan: createChromaticCutout(cutout, '#00f0ff'),
            gold: createChromaticCutout(cutout, '#ffe638'),
            crimson: createChromaticCutout(cutout, '#ff2e1a'),
            rimLight: createDirectionalRimCutout(cutout, [224, 245, 255], [96, 165, 250]),
            whiteFlame: createChromaticCutout(cutout, '#ffffff'),
            bufW,
            bufH,
            aspect,
            colW,
            colH,
            colField,
            tailRootU,
            tailRootV,
            baseTailCount: tailMeta.baseTails,
          };
          poseMap[key] = layerSet;
          if (!fallbackPose || key === 'apex') {
            fallbackPose = layerSet;
          }
        }
      };
    });

    // Load right-side goddess form asset (Right Half-Screen) with clean background removal
    const goddess2Img = new Image();
    const resolvedGoddess2Src = resolveAssetUrl(GODDESS2_FORM_SRC);
    if (/^https?:\/\//i.test(resolvedGoddess2Src)) {
      goddess2Img.crossOrigin = 'anonymous';
    }
    goddess2Img.src = resolvedGoddess2Src;
    goddess2Img.onload = () => {
      if (goddess2Img.naturalWidth > 0 && goddess2Img.naturalHeight > 0) {
        const rawAspect = goddess2Img.naturalWidth / goddess2Img.naturalHeight;
        const rawH = Math.min(1280, goddess2Img.naturalHeight);
        const rawW = Math.round(rawH * rawAspect);
        const cutout = extractGoddess2Cutout(goddess2Img, rawW, rawH);
        const bufW = cutout.width;
        const bufH = cutout.height;
        const aspect = bufW / Math.max(1, bufH);
        const colH = 72;
        const colW = Math.max(16, Math.round(colH * aspect));
        const colField = buildSilhouetteField(cutout, colW, colH);
        goddess2Layer = {
          cutout,
          magenta: createSoftHaloCutout(cutout, '#c4b5fd'),
          cyan: createSoftHaloCutout(cutout, '#93c5fd'),
          gold: createChromaticCutout(cutout, '#fde68a'),
          crimson: createChromaticCutout(cutout, '#818cf8'),
          rimLight: createDirectionalRimCutout(cutout, [254, 243, 199], [147, 197, 253]),
          whiteFlame: createSoftHaloCutout(cutout, '#ffffff'),
          bufW,
          bufH,
          aspect,
          colW,
          colH,
          colField,
          tailRootU: 0.5,
          tailRootV: 0.5,
          baseTailCount: 0,
        };
      }
    };

    const resolvePose = (key: PoseKey): PoseLayerSet | null => poseMap[key] ?? fallbackPose;

    // Pointer state (for fox chasing & subtle background parallax only — no mouse starlight)
    const mouse = {
      x: width * 0.56,
      y: height * 0.44,
      smoothX: width * 0.56,
      smoothY: height * 0.44,
      active: false,
      lastMovedAt: 0,
    };

    const particles: Particle[] = [];
    const cursorStarDust: CursorStarDust[] = [];
    const flameWisps: FlameWisp[] = [];
    const shockwaves: Shockwave[] = [];
    const echoes: EchoFrame[] = [];
    let frameCounter = 0;
    let auraFlowPhase = 0;

    // 3-second looping Fox <-> Twin Half-Screen Goddesses transformation state
    const FORM_HOLD_SECONDS = 3.0;
    const MORPH_DURATION_SECONDS = 1.25;
    let formCycleTimer = 0;
    let prevForm: ActiveForm = 'fox';
    let targetForm: ActiveForm = 'fox';
    let morphProgress = 1; // 0 = prevForm, 1 = targetForm
    let morphAnchorX = width * 0.52;
    let morphAnchorY = height * 0.48;

    // Deep nocturnal cosmic starfield matching the moonlit fox & goddess environment
    const cosmicStars: CosmicStar[] = Array.from({ length: prefersReducedMotion ? 28 : 78 }, () => {
      const tintPick = Math.random();
      const hue = tintPick < 0.56 ? 204 + Math.random() * 18 : tintPick < 0.86 ? 232 + Math.random() * 16 : 42 + Math.random() * 6;
      const sat = tintPick < 0.86 ? 78 : 85;
      return {
        nx: Math.random(),
        ny: Math.random(),
        size: 0.45 + Math.random() * 1.15,
        alpha: 0.16 + Math.random() * 0.48,
        depth: 0.12 + Math.random() * 0.72,
        phase: Math.random() * Math.PI * 2,
        hue,
        sat,
      };
    });

    // Ambient bioluminescent motes across multiple depth planes
    const motes: AmbientMote[] = Array.from({ length: prefersReducedMotion ? 18 : 54 }, () => {
      const depth = 0.2 + Math.random() * 0.85;
      const baseVx = (Math.random() - 0.5) * 0.25;
      const baseVy = -0.15 - Math.random() * 0.28;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: baseVx,
        vy: baseVy,
        baseVx,
        baseVy,
        size: (0.85 + Math.random() * 1.65) * (0.75 + depth * 0.45),
        alpha: (0.18 + Math.random() * 0.44) * (0.7 + depth * 0.35),
        phase: Math.random() * Math.PI * 2,
        depth,
      };
    });

    const getPerspectiveScale = (z: number) => {
      const clampedZ = Math.max(-0.92, Math.min(0.65, z));
      return 1 / (1 - clampedZ * 0.52);
    };

    // 3D Fox jumping-around state (front/back Z + left/right X + vertical arc Y)
    const fox = {
      x: width * 0.52,
      y: height * 0.48,
      z: 0,
      startX: width * 0.52,
      startY: height * 0.48,
      startZ: 0,
      targetX: width * 0.52,
      targetY: height * 0.48,
      targetZ: 0,
      jumpProgress: 1,
      jumpDuration: 0.95,
      arcHeight: 140,
      restTimer: 0.22,
      restTotal: 0.42,
      facing: 1, // 1 = facing right, -1 = mirrored left
      tilt: 0,
      squashX: 1,
      squashY: 1,
      waypointIndex: 0,
    };

    const spawnParticles = (
      x: number,
      y: number,
      count: number,
      baseVx = 0,
      baseVy = 0,
      speed = 2.2,
      cosmicHueBase?: number
    ) => {
      if (prefersReducedMotion && particles.length > 30) return;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const mag = (0.25 + Math.random() * 0.85) * speed;
        const warmAccent = Math.random() < 0.14;
        const hue = warmAccent
          ? 40 + Math.random() * 8
          : cosmicHueBase !== undefined
            ? Math.max(194, Math.min(252, cosmicHueBase + (Math.random() - 0.5) * 26))
            : 202 + Math.random() * 42;
        particles.push({
          x,
          y,
          vx: baseVx + Math.cos(angle) * mag,
          vy: baseVy + Math.sin(angle) * mag,
          life: 0,
          maxLife: 34 + Math.random() * 44,
          size: 1.3 + Math.random() * 3.0,
          hue,
          curlPhase: Math.random() * Math.PI * 2,
          depth: 0.35 + Math.random() * 0.65,
          trail: [{ x, y }],
        });
      }
      if (particles.length > 340) {
        particles.splice(0, particles.length - 340);
      }
    };

    const launchFoxJump = (
      destX: number,
      destY: number,
      currentHue: number,
      energetic = false,
      destZ?: number
    ) => {
      const targetZ = Math.max(
        -0.84,
        Math.min(
          0.6,
          destZ !== undefined
            ? destZ
            : fox.z > 0.08
              ? -0.45 - Math.random() * 0.35
              : 0.32 + Math.random() * 0.26
        )
      );
      const targetScale = getPerspectiveScale(targetZ);
      const marginX = Math.max(110, Math.min(width * 0.28, 125 * targetScale));
      const marginY = Math.max(125, Math.min(height * 0.32, 135 * targetScale));
      const clampedX = Math.max(marginX, Math.min(width - marginX, destX));
      const clampedY = Math.max(marginY, Math.min(height - marginY, destY));

      fox.startX = fox.x;
      fox.startY = fox.y;
      fox.startZ = fox.z;
      fox.targetX = clampedX;
      fox.targetY = clampedY;
      fox.targetZ = targetZ;

      const dx = clampedX - fox.x;
      const dy = clampedY - fox.y;
      const dz = targetZ - fox.z;
      const dist = Math.hypot(dx, dy, dz * 320);

      if (Math.abs(dx) > 18) {
        fox.facing = dx >= 0 ? 1 : -1;
      }

      const startScale = getPerspectiveScale(fox.z);
      fox.jumpProgress = 0;
      fox.jumpDuration = Math.max(0.62, Math.min(1.22, 0.58 + dist / 860));
      fox.arcHeight = Math.max(72, Math.min(235, 68 + dist * 0.32));
      fox.squashX = 0.86;
      fox.squashY = 1.16;

      // Takeoff stardust burst at paws scaled by current 3D depth
      spawnParticles(
        fox.x,
        fox.y + 62 * startScale,
        energetic ? 20 : 12,
        -dx * 0.012,
        1.4,
        2.4 * Math.max(0.75, startScale),
        currentHue
      );
    };

    let lastSpawnPointerX: number | null = null;
    let lastSpawnPointerY: number | null = null;

    const handlePointerMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      mouse.lastMovedAt = performance.now();

      if (!prefersReducedMotion) {
        const prevX = lastSpawnPointerX ?? e.clientX;
        const prevY = lastSpawnPointerY ?? e.clientY;
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        const dist = Math.hypot(dx, dy);

        if (dist >= 3) {
          const steps = Math.min(4, Math.max(1, Math.floor(dist / 14)));
          for (let s = 0; s < steps; s++) {
            const t = (s + Math.random() * 0.7) / steps;
            const px = prevX + dx * t + (Math.random() - 0.5) * 8;
            const py = prevY + dy * t + (Math.random() - 0.5) * 8;
            cursorStarDust.push({
              x: px,
              y: py,
              vx: dx * 0.012 + (Math.random() - 0.5) * 0.35,
              vy: dy * 0.012 - 0.14 + (Math.random() - 0.5) * 0.35,
              life: 0,
              maxLife: 28 + Math.random() * 24,
              size: 0.7 + Math.random() * 1.25,
              alpha: 0.36 + Math.random() * 0.34,
              twinklePhase: Math.random() * Math.PI * 2,
            });
          }
          if (cursorStarDust.length > 110) {
            cursorStarDust.splice(0, cursorStarDust.length - 110);
          }
          lastSpawnPointerX = e.clientX;
          lastSpawnPointerY = e.clientY;
        } else if (lastSpawnPointerX === null) {
          lastSpawnPointerX = e.clientX;
          lastSpawnPointerY = e.clientY;
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      mouse.lastMovedAt = performance.now();

      if (targetForm === 'fox' && prevForm === 'fox') {
        const slowHue = ((performance.now() - startTime) * 0.012) % 360;
        const clickZ = Math.max(-0.8, Math.min(0.58, ((e.clientY / Math.max(1, height)) - 0.45) * 1.55));
        launchFoxJump(e.clientX, e.clientY, slowHue, true, clickZ);
      }
    };

    const handlePointerLeave = () => {
      mouse.active = false;
      lastSpawnPointerX = null;
      lastSpawnPointerY = null;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    let rafId = 0;
    const startTime = performance.now();
    let prevTime = startTime;

    const drawWavingFoxLayer = (
      source: HTMLCanvasElement,
      bufW: number,
      bufH: number,
      foxW: number,
      foxH: number,
      elapsed: number,
      airborne: number,
      motionFactor: number,
      extraShiftX: number,
      extraShiftY: number,
      phaseOffset: number
    ) => {
      const stripCount = prefersReducedMotion ? 8 : 26;
      const srcStripH = bufH / stripCount;
      const dstStripH = foxH / stripCount;

      for (let i = 0; i < stripCount; i++) {
        const frac = i / (stripCount - 1);
        // Upper galaxy tail wisps & lower tail curl wave gracefully while keeping face crisp
        const tailRippleMask =
          frac < 0.44
            ? Math.pow((0.44 - frac) / 0.44, 1.15) * 1.05
            : frac > 0.72
            ? Math.pow((frac - 0.72) / 0.28, 1.25) * 0.62
            : 0.06;

        const waveX =
          (Math.sin(elapsed * 4.6 - frac * 5.4 + phaseOffset) * (7.2 + airborne * 12) +
            Math.cos(elapsed * 2.6 + frac * 4.0 - phaseOffset) * 3.4) *
            tailRippleMask *
            motionFactor +
          extraShiftX;

        const sy = i * srcStripH;
        const sh = Math.min(srcStripH + 0.8, bufH - sy);
        const dy = -foxH / 2 + i * dstStripH + extraShiftY;

        ctx.drawImage(
          source,
          0,
          sy,
          bufW,
          sh,
          -foxW / 2 + waveX,
          dy,
          foxW,
          dstStripH + 0.9
        );
      }
    };

    const drawAnimatedTailPlume = (
      source: HTMLCanvasElement,
      bufW: number,
      bufH: number,
      plumeW: number,
      plumeH: number,
      rootU: number,
      rootV: number,
      elapsed: number,
      airborne: number,
      motionFactor: number,
      phase: number
    ) => {
      if (prefersReducedMotion) {
        ctx.drawImage(source, -rootU * plumeW, -rootV * plumeH, plumeW, plumeH);
        return;
      }

      const stripCount = 16;
      const srcStripH = bufH / stripCount;
      const dstStripH = plumeH / stripCount;
      const originX = -rootU * plumeW;
      const originY = -rootV * plumeH;

      for (let i = 0; i < stripCount; i++) {
        const v = (i + 0.5) / stripCount;
        const distFromRoot = Math.min(1, Math.abs(v - rootV) / Math.max(0.24, rootV));
        const flex = Math.pow(distFromRoot, 1.42);
        const waveX =
          (Math.sin(elapsed * 4.1 - distFromRoot * 4.9 + phase) * (5.2 + airborne * 9.5) +
            Math.cos(elapsed * 2.4 + distFromRoot * 3.2 + phase) * 2.6) *
          flex *
          motionFactor;

        const sy = i * srcStripH;
        const sh = Math.min(srcStripH + 0.9, bufH - sy);
        const dy = originY + i * dstStripH;

        ctx.drawImage(
          source,
          0,
          sy,
          bufW,
          sh,
          originX + waveX,
          dy,
          plumeW,
          dstStripH + 1.0
        );
      }
    };

    const drawFlowingGoddessLayer = (
      source: HTMLCanvasElement,
      bufW: number,
      bufH: number,
      gW: number,
      gH: number,
      elapsed: number,
      motionFactor: number,
      phaseOffset = 0
    ) => {
      if (prefersReducedMotion) {
        ctx.drawImage(source, -gW / 2, -gH / 2, gW, gH);
        return;
      }

      // Draw upper body (ears, crown, face, eyes, shoulders) as a single un-sliced crisp block
      const splitFrac = 0.36;
      const srcTopH = bufH * splitFrac;
      const dstTopH = gH * splitFrac;
      ctx.drawImage(source, 0, 0, bufW, srcTopH + 0.5, -gW / 2, -gH / 2, gW, dstTopH + 0.5);

      // Draw flowing gown, sleeves, ribbons, and tails with 64 fine silk-like strips, grounded near feet
      const stripCount = 64;
      const srcRemH = bufH - srcTopH;
      const dstRemH = gH - dstTopH;
      const srcStripH = srcRemH / stripCount;
      const dstStripH = dstRemH / stripCount;

      for (let i = 0; i < stripCount; i++) {
        const localT = (i + 0.5) / stripCount;
        const smoothT = localT * localT * (3 - 2 * localT);
        const anchorBase = localT > 0.8 ? 1 - Math.pow((localT - 0.8) / 0.2, 1.5) * 0.62 : 1;
        const waveX =
          (Math.sin(elapsed * 2.05 - localT * 3.8 + phaseOffset) * 2.9 +
            Math.cos(elapsed * 1.25 + localT * 2.4 - phaseOffset) * 1.2) *
          smoothT *
          anchorBase *
          motionFactor;

        const sy = srcTopH + i * srcStripH;
        const dy = -gH / 2 + dstTopH + i * dstStripH;

        ctx.drawImage(
          source,
          0,
          sy,
          bufW,
          srcStripH + 0.9,
          -gW / 2 + waveX,
          dy,
          gW,
          dstStripH + 0.9
        );
      }
    };

    const drawAnimatedFlameAura = (
      source: HTMLCanvasElement,
      bufW: number,
      bufH: number,
      gW: number,
      gH: number,
      flowPhase: number,
      motionFactor: number,
      phaseOffset: number,
      surge: number
    ) => {
      if (prefersReducedMotion) {
        ctx.drawImage(source, -gW * 1.045 / 2, -gH * 1.045 / 2 - 5, gW * 1.045, gH * 1.045);
        return;
      }

      const stripCount = 46;
      const srcStripH = bufH / stripCount;
      const dstStripH = gH / stripCount;
      const riseSpan = (9 + surge * 14.5) * motionFactor;

      for (let i = 0; i < stripCount; i++) {
        const t = (i + 0.5) / stripCount; // 0 = top crown/hair, 1 = bottom hem
        const topReach = 0.28 + (1 - t) * 0.72;
        const flareWidth = 1.032 + (1 - t) * (0.03 + surge * 0.026);
        const stripW = gW * flareWidth;

        // Continuous upward-flowing multi-harmonic aura wave (accelerates smoothly via flowPhase)
        const flowWave = flowPhase * 4.8 + t * 9.6 + phaseOffset;
        const swayX =
          (Math.sin(flowWave) * (4.2 + surge * 3.0) +
            Math.cos(flowPhase * 7.6 + t * 14.2 - phaseOffset * 1.3) * (2.0 + surge * 0.85)) *
          topReach *
          motionFactor;
        const riseY =
          -riseSpan * topReach -
          (0.45 + 0.55 * Math.sin(flowPhase * 5.8 + t * 8.2 + phaseOffset)) *
            (4.8 + surge * 3.2) *
            topReach *
            motionFactor;

        const sy = i * srcStripH;
        const sh = Math.min(srcStripH + 1.4, bufH - sy);
        const dy = -gH / 2 + i * dstStripH + riseY;

        ctx.drawImage(
          source,
          0,
          sy,
          bufW,
          sh,
          -stripW / 2 + swayX,
          dy,
          stripW,
          dstStripH + 1.6
        );
      }
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - prevTime) * 0.001);
      prevTime = now;
      const elapsed = (now - startTime) * 0.001;
      const motionFactor = prefersReducedMotion ? 0.25 : 1;
      frameCounter += 1;

      ctx.clearRect(0, 0, width, height);

      const damp = (rate: number) => 1 - Math.exp(-rate * dt);

      // Smooth cursor interpolation & normalized viewport-center parallax vector
      const mouseBlend = damp(12);
      mouse.smoothX += (mouse.x - mouse.smoothX) * mouseBlend;
      mouse.smoothY += (mouse.y - mouse.smoothY) * mouseBlend;

      const parallaxScale = prefersReducedMotion ? 0.2 : 1;
      const normMouseX = ((mouse.smoothX - width * 0.5) / Math.max(1, width * 0.5)) * parallaxScale;
      const normMouseY = ((mouse.smoothY - height * 0.5) / Math.max(1, height * 0.5)) * parallaxScale;

      const cursorRecentlyActive = mouse.active && now - mouse.lastMovedAt < 7500;
      const hasInteracted = mouse.lastMovedAt > 0;

      // Environment-matched nocturnal moonlit sapphire & twilight indigo harmonic drift
      const rainbowBaseHue = 208 + Math.sin(elapsed * 0.45) * 16;
      const slowParticleHueShift = 214 + Math.cos(elapsed * 0.32) * 18;

      // 0. Every 3s cycle through 3D Fox <-> Twin Full-Half-Screen Goddesses (Form 1 Left, Form 2 Right)
      formCycleTimer += dt;
      if (formCycleTimer >= FORM_HOLD_SECONDS) {
        formCycleTimer -= FORM_HOLD_SECONDS;
        prevForm = targetForm;
        targetForm = targetForm === 'fox' ? 'goddess' : 'fox';
        morphProgress = prefersReducedMotion ? 1 : 0;

        if (targetForm === 'goddess') {
          // Record smooth inner anchor without snapping current fox coordinates in 1 frame
          morphAnchorX = Math.max(150, Math.min(width - 150, fox.x));
          morphAnchorY = Math.max(170, Math.min(height - 160, fox.y));
          fox.startX = fox.x;
          fox.startY = fox.y;
          fox.startZ = fox.z;
          fox.targetX = morphAnchorX;
          fox.targetY = morphAnchorY;
          fox.targetZ = fox.z;
        } else {
          // Ease out gently before launching the next 3D jump
          fox.restTimer = 0.28;
          fox.restTotal = 0.45;
        }

        if (!prefersReducedMotion) {
          if (targetForm === 'goddess') {
            shockwaves.push({
              x: width * 0.75,
              y: height * 0.485,
              radius: 24,
              maxRadius: Math.min(width, height) * 0.42,
              alpha: 0.48,
            });
            spawnParticles(width * 0.75, height * 0.485, 26, 0, -0.4, 3.0, 240);
          } else {
            shockwaves.push({
              x: fox.x,
              y: fox.y,
              radius: 16,
              maxRadius: 195 * getPerspectiveScale(fox.z),
              alpha: 0.58,
            });
            spawnParticles(fox.x, fox.y, 26, 0, -0.4, 2.9, 208);
          }
        }
      }

      if (prefersReducedMotion) {
        morphProgress = 1;
      } else if (morphProgress < 1) {
        morphProgress = Math.min(1, morphProgress + dt / MORPH_DURATION_SECONDS);
      }

      // Quintic smootherstep for zero-acceleration, zero-jerk transitions at both endpoints
      const easedMorph =
        morphProgress *
        morphProgress *
        morphProgress *
        (morphProgress * (morphProgress * 6 - 15) + 10);

      const wGoddess =
        prevForm === targetForm
          ? targetForm === 'goddess'
            ? 1
            : 0
          : targetForm === 'goddess'
            ? easedMorph
            : 1 - easedMorph;
      const wFox = 1 - wGoddess;
      const morphT = wGoddess;
      const foxVisAlpha = Math.pow(Math.max(0, wFox), 0.78);
      const goddessVisAlpha = Math.pow(Math.max(0, wGoddess), 0.78);
      const morphPeak = morphProgress < 1 ? Math.sin(morphProgress * Math.PI) : 0;

      // Monotonic aura flow phase accumulator that accelerates smoothly as form hold & flow surge increase
      const goddessHoldFrac =
        targetForm === 'goddess'
          ? Math.min(1, formCycleTimer / FORM_HOLD_SECONDS)
          : Math.max(0, 1 - morphProgress);
      const foxHoldFrac =
        targetForm === 'fox'
          ? Math.min(1, formCycleTimer / FORM_HOLD_SECONDS)
          : Math.max(0, 1 - morphProgress);
      const activeHoldFrac = wGoddess * goddessHoldFrac + wFox * foxHoldFrac;
      const flameSurge = 0.82 + 0.88 * goddessHoldFrac;
      const foxFlowSurge = 0.84 + 0.64 * foxHoldFrac;
      auraFlowPhase += dt * (1.05 + activeHoldFrac * 0.9 + morphPeak * 0.45) * motionFactor;

      // 1. 3D Fox Jump-Around Parabolic Physics (front & back Z, left & right X, arc Y)
      const foxPrevX = fox.x;
      const foxPrevY = fox.y;
      let airborne = 0;
      const isGirlStationary = targetForm !== 'fox' || morphT > 0.12;

      if (isGirlStationary) {
        const settleBlend = damp(6.5);
        fox.x += (morphAnchorX - fox.x) * settleBlend;
        fox.y += (morphAnchorY - fox.y) * settleBlend;
        fox.jumpProgress = 1;
        fox.squashX += (1 - fox.squashX) * damp(9);
        fox.squashY += (1 - fox.squashY) * damp(9);
        fox.tilt += (0 - fox.tilt) * damp(9);
      } else if (fox.jumpProgress < 1) {
        fox.jumpProgress = Math.min(1, fox.jumpProgress + (dt / fox.jumpDuration) * motionFactor);
        const t = fox.jumpProgress;
        const ease = t * t * t * (t * (t * 6 - 15) + 10);
        const arc = Math.sin(t * Math.PI);
        airborne = arc;

        const prevX = fox.x;
        const prevY = fox.y;
        fox.z = fox.startZ + (fox.targetZ - fox.startZ) * ease;
        const airScale = getPerspectiveScale(fox.z);
        fox.x = fox.startX + (fox.targetX - fox.startX) * ease;
        fox.y =
          fox.startY +
          (fox.targetY - fox.startY) * ease -
          arc * fox.arcHeight * (0.62 + airScale * 0.38);

        const vx = fox.x - prevX;
        const vy = fox.y - prevY;
        const dzRate = Math.abs(fox.targetZ - fox.startZ);

        // Tilt nose up on launch, level at apex, dip gracefully toward landing
        const slopeTilt = Math.max(-0.34, Math.min(0.34, (vy / Math.max(4, Math.abs(vx) + 12)) * 0.55));
        fox.tilt += (slopeTilt * fox.facing - fox.tilt) * damp(10);

        // Elastic airborne stretch + subtle 3D Z-axis foreshortening
        const targetSquashX = 0.94 + arc * 0.1 - dzRate * 0.08 * arc;
        const targetSquashY = 1.06 - arc * 0.08 + dzRate * 0.05 * arc;
        fox.squashX += (targetSquashX - fox.squashX) * damp(11);
        fox.squashY += (targetSquashY - fox.squashY) * damp(11);

        // Emit depth-scaled stardust trail while leaping in 3D
        if (!prefersReducedMotion && Math.random() < 0.74) {
          spawnParticles(
            fox.x - fox.facing * 42 * airScale + (Math.random() - 0.5) * 60 * airScale,
            fox.y + 32 * airScale + (Math.random() - 0.5) * 42 * airScale,
            1,
            -vx * 0.2,
            -vy * 0.15 + 0.5,
            1.4 * Math.max(0.7, airScale),
            slowParticleHueShift
          );
        }

        // Landing impact squash + depth-scaled shockwave + stardust burst
        if (fox.jumpProgress >= 1) {
          fox.squashX = 1.15;
          fox.squashY = 0.87;
          const nextRest = cursorRecentlyActive ? 0.4 : 0.68;
          fox.restTimer = nextRest;
          fox.restTotal = nextRest;
          if (!prefersReducedMotion) {
            shockwaves.push({
              x: fox.x,
              y: fox.y + 70 * airScale,
              radius: 10 * airScale,
              maxRadius: 115 * airScale,
              alpha: 0.45,
            });
            spawnParticles(
              fox.x,
              fox.y + 62 * airScale,
              10,
              0,
              -0.6,
              2.1 * Math.max(0.75, airScale),
              slowParticleHueShift
            );
          }
        }
      } else {
        // Resting / subtle crouch anticipation between 3D jumps
        fox.squashX += (1 - fox.squashX) * damp(8.5);
        fox.squashY += (1 - fox.squashY) * damp(8.5);
        fox.tilt += (Math.sin(elapsed * 2.4) * 0.04 - fox.tilt) * damp(7.5);
        fox.restTimer -= dt * motionFactor;

        const cursorDist = Math.hypot(mouse.smoothX - fox.x, mouse.smoothY - fox.y);
        if (hasInteracted && cursorRecentlyActive && cursorDist > 125) {
          const chaseZ = fox.z > 0.05 ? -0.48 - Math.random() * 0.28 : 0.34 + Math.random() * 0.24;
          launchFoxJump(
            mouse.smoothX + (Math.random() - 0.5) * 60,
            mouse.smoothY + (Math.random() - 0.5) * 50,
            slowParticleHueShift,
            cursorDist > 260,
            chaseZ
          );
        } else if (fox.restTimer <= 0) {
          if (hasInteracted && cursorRecentlyActive) {
            // Playful 3D bounce around cursor (front/back + left/right)
            const hopAngle = Math.random() * Math.PI * 2;
            const hopR = 55 + Math.random() * 85;
            const hopZ = fox.z > 0 ? -0.35 - Math.random() * 0.4 : 0.25 + Math.random() * 0.32;
            launchFoxJump(
              mouse.smoothX + Math.cos(hopAngle) * hopR,
              mouse.smoothY + Math.sin(hopAngle) * hopR * 0.75,
              slowParticleHueShift,
              false,
              hopZ
            );
          } else {
            // Scenic 3D jumping waypoints across front, back, left, and right
            const waypoints: Array<[number, number, number]> = [
              [width * 0.76, height * 0.34, -0.72], // Back-right
              [width * 0.28, height * 0.56, 0.54],  // Front-left
              [width * 0.72, height * 0.55, 0.50],  // Front-right
              [width * 0.24, height * 0.33, -0.76], // Back-left
              [width * 0.50, height * 0.53, 0.58],  // Front-center leap toward viewer
              [width * 0.50, height * 0.30, -0.82], // Deep back-center
              [width * 0.20, height * 0.46, 0.16],  // Mid-left
              [width * 0.80, height * 0.44, -0.20], // Mid-right
            ];
            fox.waypointIndex = (fox.waypointIndex + 1) % waypoints.length;
            const [wx, wy, wz] = waypoints[fox.waypointIndex];
            launchFoxJump(
              wx + (Math.random() - 0.5) * 65,
              wy + (Math.random() - 0.5) * 45,
              slowParticleHueShift,
              false,
              wz
            );
          }
        }
      }

      const foxDepthScale = getPerspectiveScale(fox.z);
      const foxDepthBrightness = Math.max(0.7, Math.min(1, 0.86 + fox.z * 0.24));
      const foxStepX = Math.max(-10, Math.min(10, fox.x - foxPrevX));
      const foxStepY = Math.max(-10, Math.min(10, fox.y - foxPrevY));

      // Record 3D depth-scaled motion-graphic echo afterimages while leaping
      if (!prefersReducedMotion && frameCounter % 3 === 0 && airborne > 0.22) {
        echoes.push({
          x: fox.x,
          y: fox.y,
          tilt: fox.tilt,
          facing: fox.facing,
          scaleX: fox.squashX,
          scaleY: fox.squashY,
          depthScale: foxDepthScale,
          alpha: Math.min(0.38, 0.14 + airborne * 0.22),
        });
        if (echoes.length > 4) echoes.shift();
      }

      // Determine active fox pose keyframes & smoothstep crossfade blend
      let poseAKey: PoseKey = 'idle';
      let poseBKey: PoseKey = 'idle';
      let rawPoseBlend = 0;

      if (fox.jumpProgress < 1) {
        const p = fox.jumpProgress;
        if (p < 0.18) {
          poseAKey = 'crouch';
          poseBKey = 'leapUp';
          rawPoseBlend = p / 0.18;
        } else if (p < 0.48) {
          poseAKey = 'leapUp';
          poseBKey = 'apex';
          rawPoseBlend = (p - 0.18) / 0.3;
        } else if (p < 0.82) {
          poseAKey = 'apex';
          poseBKey = 'land';
          rawPoseBlend = (p - 0.48) / 0.34;
        } else {
          poseAKey = 'land';
          poseBKey = 'idle';
          rawPoseBlend = ((p - 0.82) / 0.18) * 0.35;
        }
      } else {
        const restElapsed = Math.max(0, fox.restTotal - fox.restTimer);
        if (restElapsed < 0.18) {
          poseAKey = 'land';
          poseBKey = 'idle';
          rawPoseBlend = 0.35 + (restElapsed / 0.18) * 0.65;
        } else if (fox.restTimer < 0.2) {
          poseAKey = 'idle';
          poseBKey = 'crouch';
          rawPoseBlend = Math.max(0, Math.min(1, 1 - fox.restTimer / 0.2));
        } else {
          poseAKey = 'idle';
          poseBKey = 'idle';
          rawPoseBlend = 0;
        }
      }
      const clampedPoseBlend = Math.max(0, Math.min(1, rawPoseBlend));
      const poseBlend = clampedPoseBlend * clampedPoseBlend * (3 - 2 * clampedPoseBlend);

      const layerA = resolvePose(poseAKey);
      const layerB = resolvePose(poseBKey);
      const foxPrimaryLayers = poseBlend >= 0.5 && layerB ? layerB : layerA;

      const foxBaseSize = Math.max(200, Math.min(285, Math.min(width, height) * 0.33));
      const foxH = foxBaseSize * foxDepthScale;
      const foxW = foxH * (foxPrimaryLayers ? foxPrimaryLayers.aspect : 1);

      // Right goddess stays at her exact right-half-screen location (-5% depth factor)
      const g2Aspect = goddess2Layer ? goddess2Layer.aspect : 0.85;
      const rightDepthFactor = 0.95;
      const goddess2H = Math.min(height * 0.91, (width * 0.49) / g2Aspect) * rightDepthFactor;
      const goddess2W = goddess2H * g2Aspect;

      const rightBreath = 1 + morphT * Math.sin(elapsed * 1.5 + 1.4) * 0.003 * motionFactor;
      const rightTilt = morphT * Math.sin(elapsed * 0.9 + 1.8) * 0.004 * motionFactor;

      const rightBaseX = fox.x + (width * 0.75 - fox.x) * morphT;
      const rightBaseY = fox.y + (height * 0.485 - fox.y) * morphT;

      const rightCenterX =
        rightBaseX +
        morphT * (Math.sin(elapsed * 0.8 + 1.6) * 0.8 * motionFactor - normMouseX * 1.5);
      const rightCenterY =
        rightBaseY +
        morphT *
          ((Math.sin(elapsed * 1.1 + 1.2) * 1.0 + Math.cos(elapsed * 0.5 + 1.2) * 0.4) * motionFactor -
            normMouseY * 1.0);

      const isGoddessCollision = morphT >= 0.5 && Boolean(goddess2Layer);

      const collideWithSilhouetteLayer = (
        entity: { x: number; y: number; vx: number; vy: number },
        shiftX: number,
        shiftY: number,
        restitution: number,
        layer: PoseLayerSet | null,
        cx: number,
        cy: number,
        ew: number,
        eh: number,
        sx: number,
        sy: number,
        tiltAngle: number
      ) => {
        if (!layer) return;
        const dx = entity.x + shiftX - cx;
        const dy = entity.y + shiftY - cy;
        const maxBound = Math.max(ew, eh) * 0.65;
        if (Math.abs(dx) > maxBound || Math.abs(dy) > maxBound) return;

        const cosNeg = Math.cos(-tiltAngle);
        const sinNeg = Math.sin(-tiltAngle);
        const ux = dx / sx;
        const uy = dy / sy;
        const localX = ux * cosNeg - uy * sinNeg;
        const localY = ux * sinNeg + uy * cosNeg;
        const u = localX / ew + 0.5;
        const v = localY / eh + 0.5;
        if (u <= 0.03 || u >= 0.97 || v <= 0.03 || v >= 0.97) return;

        const threshold = 0.24;
        const density = sampleSilhouetteField(layer, u, v);
        if (density <= threshold) return;

        const stepU = 1.5 / layer.colW;
        const stepV = 1.5 / layer.colH;
        let nlx =
          sampleSilhouetteField(layer, u - stepU, v) -
          sampleSilhouetteField(layer, u + stepU, v);
        let nly =
          sampleSilhouetteField(layer, u, v - stepV) -
          sampleSilhouetteField(layer, u, v + stepV);

        const gradMag = Math.hypot(nlx, nly);
        if (gradMag < 0.004) {
          nlx = u - 0.5;
          nly = v - 0.5;
        }
        const invGrad = 1 / Math.max(0.0001, Math.hypot(nlx, nly));
        nlx *= invGrad;
        nly *= invGrad;

        const cosT = Math.cos(tiltAngle);
        const sinT = Math.sin(tiltAngle);
        const rnx = nlx * cosT - nly * sinT;
        const rny = nlx * sinT + nly * cosT;
        let wnx = rnx / sx;
        let wny = rny / sy;
        const wMag = Math.hypot(wnx, wny);
        if (wMag < 0.0001) return;
        wnx /= wMag;
        wny /= wMag;

        const push = Math.min(5.5, (density - threshold) * 14 + 1.1);
        entity.x += wnx * push;
        entity.y += wny * push;

        const relVx = entity.vx - (isGoddessCollision ? 0 : foxStepX * 0.45);
        const relVy = entity.vy - (isGoddessCollision ? 0 : foxStepY * 0.45);
        const vn = relVx * wnx + relVy * wny;
        if (vn < 0) {
          const impulse = -(1 + restitution) * vn;
          entity.vx += wnx * impulse + (Math.random() - 0.5) * 0.1;
          entity.vy += wny * impulse + (Math.random() - 0.5) * 0.1;
        }
      };

      const collideWithFoxSilhouette = (
        entity: { x: number; y: number; vx: number; vy: number },
        shiftX: number,
        shiftY: number,
        restitution: number
      ) => {
        if (isGoddessCollision) {
          const morphGrow = 0.42 + morphT * 0.58;
          collideWithSilhouetteLayer(
            entity,
            shiftX,
            shiftY,
            restitution,
            goddess2Layer,
            rightCenterX,
            rightCenterY,
            goddess2W,
            goddess2H,
            morphGrow * rightBreath,
            morphGrow * rightBreath,
            rightTilt
          );
        } else {
          collideWithSilhouetteLayer(
            entity,
            shiftX,
            shiftY,
            restitution,
            foxPrimaryLayers,
            fox.x,
            fox.y,
            foxW,
            foxH,
            fox.facing * fox.squashX,
            fox.squashY,
            fox.tilt
          );
        }
      };

      // 1b. Deep cosmic starfield matching the moonlit environment (no ground/path plane)
      for (const s of cosmicStars) {
        const sx = s.nx * width - normMouseX * s.depth * 14;
        const sy = s.ny * height - normMouseY * s.depth * 10;
        const sTwinkle = prefersReducedMotion ? 0.85 : 0.62 + 0.38 * Math.sin(elapsed * 1.55 + s.phase);
        const sAlpha = s.alpha * sTwinkle;
        ctx.fillStyle = `hsla(${s.hue.toFixed(1)}, ${s.sat}%, 88%, ${sAlpha.toFixed(4)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Ambient cosmic motes with subtle depth parallax & silhouette bounce
      for (const m of motes) {
        m.vx += (m.baseVx - m.vx) * 0.025;
        m.vy += (m.baseVy - m.vy) * 0.025;
        m.x += m.vx * motionFactor + Math.sin(elapsed * 0.8 + m.phase) * 0.12;
        m.y += m.vy * motionFactor;
        if (m.y < -28) {
          m.y = height + 28;
          m.x = Math.random() * width;
          m.vx = m.baseVx;
          m.vy = m.baseVy;
        }
        if (m.x < -28) m.x = width + 28;
        if (m.x > width + 28) m.x = -28;

        const mOffsetX = -normMouseX * m.depth * 26;
        const mOffsetY = -normMouseY * m.depth * 20;
        if (!prefersReducedMotion) {
          collideWithFoxSilhouette(m, mOffsetX, mOffsetY, 0.72);
        }

        const drawX = m.x + mOffsetX;
        const drawY = m.y + mOffsetY;

        const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 2 + m.phase);
        const isWarmStardust = Math.sin(m.phase * 7.3) > 0.76;
        const moteHue = isWarmStardust
          ? 42
          : 202 + ((Math.sin(m.phase * 3.1 + elapsed * 0.25) + 1) * 0.5) * 42;
        const baseAlpha = m.alpha * twinkle * (isWarmStardust ? 0.68 : 0.82);

        // Near-camera optical bokeh halo vs distant pinpoint light
        if (m.depth > 0.72) {
          const bokehR = m.size * (2.2 + (m.depth - 0.72) * 3.8);
          ctx.fillStyle = `hsla(${moteHue.toFixed(1)}, 88%, 74%, ${(baseAlpha * 0.14).toFixed(4)})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, bokehR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = `hsla(${moteHue.toFixed(1)}, 92%, 78%, ${baseAlpha.toFixed(4)})`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, m.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Serene rising celestial sparkles around the right goddess
      if (!prefersReducedMotion && morphT > 0.65 && frameCounter % 8 === 0) {
        const sparkX = rightCenterX + (Math.random() - 0.5) * goddess2W * 0.76;
        const sparkY = rightCenterY + (Math.random() - 0.35) * goddess2H * 0.62;
        spawnParticles(
          sparkX,
          sparkY,
          1,
          (Math.random() - 0.5) * 0.25,
          -0.6 - Math.random() * 0.45,
          0.55,
          240
        );
      }

      // Volumetric upper-atmospheric moonlit shafts & physically-inspired lighting pass
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      if (!prefersReducedMotion) {
        const rayShift = -normMouseX * 28 + Math.sin(elapsed * 0.35) * 18;
        const drawGodRay = (originX: number, topWidth: number, bottomSpread: number, rayAlpha: number, tint: string) => {
          const grad = ctx.createLinearGradient(originX, 0, originX + bottomSpread * 0.35, height * 0.92);
          grad.addColorStop(0, `rgba(${tint}, ${rayAlpha})`);
          grad.addColorStop(0.55, `rgba(${tint}, ${(rayAlpha * 0.42).toFixed(4)})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(originX - topWidth * 0.5, 0);
          ctx.lineTo(originX + topWidth * 0.5, 0);
          ctx.lineTo(originX + bottomSpread, height);
          ctx.lineTo(originX - bottomSpread * 0.45, height);
          ctx.closePath();
          ctx.fill();
        };
        drawGodRay(width * 0.28 + rayShift, 90, 290, 0.028 + wGoddess * 0.016, '186, 230, 253');
        drawGodRay(width * 0.68 + rayShift * 1.2, 110, 340, 0.032 + wGoddess * 0.018, '165, 180, 252');
      }

      // Fox 3D Cosmic Aura + Increasing Flowing Orbital Streams
      if (wFox > 0.01) {
        const auraRadius = foxH * (0.62 + 0.16 * foxHoldFrac);
        const auraGrad = ctx.createRadialGradient(fox.x, fox.y, 10, fox.x, fox.y, auraRadius);
        const foxInnerHue = slowParticleHueShift;
        const foxAuraAlpha = (0.19 + 0.09 * foxHoldFrac) * wFox * foxDepthBrightness;
        auraGrad.addColorStop(0, `hsla(${foxInnerHue.toFixed(1)}, 92%, 74%, ${foxAuraAlpha.toFixed(4)})`);
        auraGrad.addColorStop(0.5, `hsla(222, 88%, 60%, ${(foxAuraAlpha * 0.46).toFixed(4)})`);
        auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(fox.x, fox.y, auraRadius, 0, Math.PI * 2);
        ctx.fill();

        if (!prefersReducedMotion) {
          const ringR = foxW * (0.46 + airborne * 0.08 + foxHoldFrac * 0.06);
          ctx.strokeStyle = `hsla(${rainbowBaseHue}, 92%, 74%, ${(0.12 + airborne * 0.16 + foxHoldFrac * 0.08) * wFox * foxDepthBrightness})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(fox.x, fox.y, ringR, auraFlowPhase * 0.92, auraFlowPhase * 0.92 + Math.PI * 0.82);
          ctx.stroke();

          ctx.strokeStyle = `hsla(210, 95%, 80%, ${(0.085 + foxHoldFrac * 0.07) * wFox})`;
          ctx.beginPath();
          ctx.arc(fox.x, fox.y, ringR * 1.14, -auraFlowPhase * 0.72, -auraFlowPhase * 0.72 + Math.PI * 0.68);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.05 + foxHoldFrac * 0.06) * wFox * foxDepthBrightness})`;
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          ctx.arc(fox.x, fox.y, ringR * 1.26, auraFlowPhase * 1.28 + 1.1, auraFlowPhase * 1.28 + 1.1 + Math.PI * 0.52);
          ctx.stroke();
        }
      }

      // Right Goddess Ethereal 12% Aura Sensation + Increasing Aura Flow
      if (wGoddess > 0.01) {
        const drawGoddessAura = (cx: number, cy: number, radius: number, hue: number, phaseOffset: number) => {
          const auraSensation = 0.12 * (0.86 + 0.14 * Math.sin(auraFlowPhase * 2.2 + phaseOffset)) * (0.94 + 0.24 * goddessHoldFrac);
          const flowRadius = radius * (1.12 + 0.18 * goddessHoldFrac);
          const grad = ctx.createRadialGradient(cx, cy - radius * 0.08, 16, cx, cy, flowRadius);
          grad.addColorStop(0, `hsla(${hue}, 92%, 78%, ${((auraSensation + morphPeak * 0.08) * wGoddess).toFixed(4)})`);
          grad.addColorStop(0.54, `hsla(${hue + 14}, 90%, 62%, ${(auraSensation * 0.52 * wGoddess).toFixed(4)})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, flowRadius, 0, Math.PI * 2);
          ctx.fill();

          if (!prefersReducedMotion) {
            const haloR = radius * (0.84 + 0.05 * goddessHoldFrac + 0.025 * Math.sin(auraFlowPhase * 1.9 + phaseOffset));
            ctx.strokeStyle = `hsla(${hue + 8}, 95%, 84%, ${(auraSensation * 0.95 * wGoddess).toFixed(4)})`;
            ctx.lineWidth = 1.05;
            ctx.beginPath();
            ctx.arc(cx, cy - radius * 0.04, haloR, auraFlowPhase * 0.52 + phaseOffset, auraFlowPhase * 0.52 + phaseOffset + Math.PI * 0.9);
            ctx.stroke();

            ctx.strokeStyle = `rgba(255, 255, 255, ${(auraSensation * (0.35 + 0.45 * goddessHoldFrac) * wGoddess).toFixed(4)})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.arc(cx, cy - radius * 0.06, haloR * 1.11, -auraFlowPhase * 0.68 + phaseOffset, -auraFlowPhase * 0.68 + phaseOffset + Math.PI * 0.62);
            ctx.stroke();
          }
        };

        drawGoddessAura(rightCenterX, rightCenterY, goddess2H * 0.46, 242, 1.7);
      }

      if (foxPrimaryLayers && layerA) {
        const foxAlphaFactor = foxVisAlpha;
        const echoDecay = Math.pow(0.86, dt * 60);

        // Soft 3D depth-scaled motion echo trail while the fox leaps
        for (let eIdx = echoes.length - 1; eIdx >= 0; eIdx--) {
          const echo = echoes[eIdx];
          echo.alpha *= echoDecay;
          if (echo.alpha < 0.02 || foxAlphaFactor < 0.05) {
            echoes.splice(eIdx, 1);
            continue;
          }
          const eH = foxBaseSize * echo.depthScale;
          const eW = eH * foxPrimaryLayers.aspect;
          ctx.save();
          ctx.translate(echo.x, echo.y);
          ctx.scale(echo.facing * echo.scaleX, echo.scaleY);
          ctx.rotate(echo.tilt);
          ctx.globalAlpha = echo.alpha * 0.34 * foxAlphaFactor;
          ctx.drawImage(foxPrimaryLayers.cyan, -eW / 2, -eH / 2, eW, eH);
          ctx.restore();
        }

        // Render 3D Fox Form with subsurface glow & directional Fresnel rim lighting
        if (foxAlphaFactor > 0.01) {
          const morphShrink = 1 - morphT * 0.16;
          ctx.save();
          ctx.translate(fox.x, fox.y);
          ctx.scale(fox.facing * fox.squashX * morphShrink, fox.squashY * morphShrink);
          ctx.rotate(fox.tilt);

          // Soft radiant subsurface rim bloom around fox
          ctx.globalAlpha = (0.16 + morphPeak * 0.22) * foxAlphaFactor * foxDepthBrightness;
          drawWavingFoxLayer(
            foxPrimaryLayers.cyan,
            foxPrimaryLayers.bufW,
            foxPrimaryLayers.bufH,
            foxW * 1.025,
            foxH * 1.025,
            elapsed,
            airborne,
            motionFactor,
            0,
            0,
            0
          );

          // 9-tail cosmic fan behind fox body (total 9 tails across 1-tail and 2-tail poses) with fluid tail movement
          if (foxTailAsset) {
            const blendActive = Boolean(layerB && layerA !== layerB && poseBlend > 0.04);
            const activeRootU = blendActive && layerB
              ? layerA.tailRootU + (layerB.tailRootU - layerA.tailRootU) * poseBlend
              : foxPrimaryLayers.tailRootU;
            const activeRootV = blendActive && layerB
              ? layerA.tailRootV + (layerB.tailRootV - layerA.tailRootV) * poseBlend
              : foxPrimaryLayers.tailRootV;
            const effectiveBaseTails = blendActive && layerB
              ? layerA.baseTailCount + (layerB.baseTailCount - layerA.baseTailCount) * poseBlend
              : foxPrimaryLayers.baseTailCount;

            const anchorX = (activeRootU - 0.5) * foxW;
            const anchorY = (activeRootV - 0.5) * foxH;
            const basePlumeH = foxH * 0.72;
            const basePlumeW = basePlumeH * foxTailAsset.aspect;
            const extraAddedCount = Math.max(0, 9 - effectiveBaseTails);

            for (let tIdx = 0; tIdx < TAIL_FAN_SPECS.length; tIdx++) {
              const slotWeight = Math.max(0, Math.min(1, extraAddedCount - tIdx));
              if (slotWeight <= 0.01) continue;

              const spec = TAIL_FAN_SPECS[tIdx];
              const sway =
                Math.sin(elapsed * spec.speed + spec.phase) *
                spec.swayAmp *
                (1 + airborne * 0.85) *
                motionFactor;
              const jumpTrail = airborne * 0.14 * spec.liftSign * motionFactor;
              const tailAngle = spec.angle + sway - jumpTrail;
              const plumeH = basePlumeH * spec.scale;
              const plumeW = basePlumeW * spec.scale;

              ctx.save();
              ctx.translate(anchorX, anchorY);
              ctx.rotate(tailAngle);
              ctx.scale(spec.mirrorX, 1);

              ctx.globalCompositeOperation = 'source-over';
              ctx.globalAlpha = 0.94 * spec.depthAlpha * slotWeight * foxAlphaFactor * foxDepthBrightness;
              drawAnimatedTailPlume(
                foxTailAsset.plume,
                foxTailAsset.bufW,
                foxTailAsset.bufH,
                plumeW,
                plumeH,
                foxTailAsset.rootU,
                foxTailAsset.rootV,
                elapsed,
                airborne,
                motionFactor,
                spec.phase
              );

              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = (0.2 + airborne * 0.1) * spec.depthAlpha * slotWeight * foxAlphaFactor * foxDepthBrightness;
              drawAnimatedTailPlume(
                foxTailAsset.rim,
                foxTailAsset.bufW,
                foxTailAsset.bufH,
                plumeW,
                plumeH,
                foxTailAsset.rootU,
                foxTailAsset.rootV,
                elapsed,
                airborne,
                motionFactor,
                spec.phase
              );

              ctx.restore();
            }
          }

          ctx.globalCompositeOperation = 'source-over';
          if (layerB && layerA !== layerB && poseBlend > 0.04) {
            ctx.globalAlpha = 0.99 * (1 - poseBlend) * foxAlphaFactor * foxDepthBrightness;
            drawWavingFoxLayer(
              layerA.cutout,
              layerA.bufW,
              layerA.bufH,
              foxH * layerA.aspect,
              foxH,
              elapsed,
              airborne,
              motionFactor,
              0,
              0,
              0
            );

            ctx.globalAlpha = 0.99 * poseBlend * foxAlphaFactor * foxDepthBrightness;
            drawWavingFoxLayer(
              layerB.cutout,
              layerB.bufW,
              layerB.bufH,
              foxH * layerB.aspect,
              foxH,
              elapsed,
              airborne,
              motionFactor,
              0,
              0,
              0
            );
          } else {
            ctx.globalAlpha = 0.99 * foxAlphaFactor * foxDepthBrightness;
            drawWavingFoxLayer(
              foxPrimaryLayers.cutout,
              foxPrimaryLayers.bufW,
              foxPrimaryLayers.bufH,
              foxW,
              foxH,
              elapsed,
              airborne,
              motionFactor,
              0,
              0,
              0
            );
          }

          // Directional Fresnel specular rim highlight pass on fox fur & tails
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = (0.24 + airborne * 0.12) * foxAlphaFactor * foxDepthBrightness;
          drawWavingFoxLayer(
            foxPrimaryLayers.rimLight,
            foxPrimaryLayers.bufW,
            foxPrimaryLayers.bufH,
            foxW,
            foxH,
            elapsed,
            airborne,
            motionFactor,
            -normMouseX * 1.8,
            -normMouseY * 1.2,
            0
          );

          ctx.restore();
        }

        // Spawn increasing flowing white-light & sapphire aura wisps along goddess & fox perimeters (world space)
        if (!prefersReducedMotion && goddessVisAlpha > 0.22) {
          const spawnSideWisp = (cx: number, cy: number, cw: number, ch: number, yawX: number) => {
            if (Math.random() > 0.38 + goddessHoldFrac * 0.46) return;
            const vNorm = 0.1 + Math.random() * 0.78;
            const side = Math.random() < 0.5 ? -1 : 1;
            const spread = (0.12 + Math.random() * 0.26) * cw * yawX;
            const wx = cx + side * spread;
            const wy = cy + (vNorm - 0.48) * ch * 0.88;
            const isSapphire = Math.random() < 0.26;
            flameWisps.push({
              x: wx,
              y: wy,
              vx: side * (0.08 + Math.random() * 0.26),
              vy: -(0.85 + Math.random() * 1.15) * (0.85 + flameSurge * 0.48),
              life: 0,
              maxLife: 36 + Math.random() * 32,
              width: 7 + Math.random() * 14,
              height: 26 + Math.random() * 44,
              alpha: (0.095 + Math.random() * 0.095) * (0.82 + goddessHoldFrac * 0.56) * goddessVisAlpha,
              phase: Math.random() * Math.PI * 2,
              tint: isSapphire ? 'sapphire' : 'white',
            });
          };

          if (goddess2Layer) spawnSideWisp(rightCenterX, rightCenterY, goddess2W, goddess2H, 1);
        }

        if (!prefersReducedMotion && foxVisAlpha > 0.28 && frameCounter % 2 === 0) {
          if (Math.random() < 0.36 + foxHoldFrac * 0.44) {
            const angle = Math.random() * Math.PI * 2;
            const rx = Math.cos(angle) * foxW * (0.22 + Math.random() * 0.24);
            const ry = Math.sin(angle) * foxH * (0.18 + Math.random() * 0.24);
            flameWisps.push({
              x: fox.x + rx,
              y: fox.y + ry,
              vx: Math.cos(angle) * 0.24 - foxStepX * 0.08,
              vy: -(0.65 + Math.random() * 0.85) * foxFlowSurge,
              life: 0,
              maxLife: 30 + Math.random() * 24,
              width: 6 + Math.random() * 10,
              height: 20 + Math.random() * 30,
              alpha: (0.075 + Math.random() * 0.075) * foxFlowSurge * foxVisAlpha * foxDepthBrightness,
              phase: Math.random() * Math.PI * 2,
              tint: Math.random() < 0.45 ? 'sapphire' : 'white',
            });
          }
        }

        if (flameWisps.length > 120) {
          flameWisps.splice(0, flameWisps.length - 120);
        }

        // Render rising soft transparent white-light & sapphire aura flow wisps (world space)
        const wispStep = Math.min(2, Math.max(0.2, dt * 60));
        for (let i = flameWisps.length - 1; i >= 0; i--) {
          const fw = flameWisps[i];
          fw.life += wispStep;
          fw.vx += Math.sin(auraFlowPhase * 4.6 + fw.phase + fw.life * 0.11) * 0.036 * wispStep;
          fw.vx *= Math.pow(0.955, wispStep);
          fw.vy -= (0.024 + activeHoldFrac * 0.016) * wispStep;
          fw.x += fw.vx * wispStep;
          fw.y += fw.vy * wispStep;

          const progress = Math.min(1, fw.life / fw.maxLife);
          const fade = Math.sin(progress * Math.PI) * (1 - progress * 0.3);
          const wAlpha = fw.alpha * fade;

          if (wAlpha > 0.005) {
            const curW = fw.width * (0.72 + progress * 0.58);
            const curH = fw.height * (0.88 + progress * 0.65);
            ctx.save();
            ctx.translate(fw.x, fw.y);
            ctx.scale(1, curH / Math.max(1, curW));
            const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, curW);
            if (fw.tint === 'sapphire') {
              grad.addColorStop(0, `rgba(224, 244, 255, ${(wAlpha * 0.92).toFixed(4)})`);
              grad.addColorStop(0.45, `rgba(147, 197, 253, ${(wAlpha * 0.48).toFixed(4)})`);
              grad.addColorStop(1, 'rgba(147, 197, 253, 0)');
            } else {
              grad.addColorStop(0, `rgba(255, 255, 255, ${(wAlpha * 0.96).toFixed(4)})`);
              grad.addColorStop(0.45, `rgba(232, 246, 255, ${(wAlpha * 0.48).toFixed(4)})`);
              grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            }
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, curW, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          if (fw.life >= fw.maxLife) {
            flameWisps.splice(i, 1);
          }
        }

        // Helper to render each full-half-screen goddess with subsurface bloom & Fresnel rim shading
        const renderGoddessForm = (
          layer: PoseLayerSet | null,
          weight: number,
          cx: number,
          cy: number,
          gW: number,
          gH: number,
          breath: number,
          tilt: number,
          phaseOffset: number,
          depthTone: number,
          yawScaleX = 1,
          turnSkewY = 0
        ) => {
          if (!layer || weight <= 0.01) return;
          const morphGrow = 0.34 + 0.66 * (1 - Math.pow(1 - morphT, 2.1));

          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(morphGrow * breath * yawScaleX, morphGrow * breath);
          ctx.rotate(tilt);
          if (turnSkewY !== 0) {
            ctx.transform(1, turnSkewY, 0, 1, 0, 0);
          }

          // Soft Gaussian-blurred 12% celestial aura sensation + increasing transparent white-light animated flame aura
          const auraPulse = 0.12 * (0.85 + 0.15 * Math.sin(auraFlowPhase * 2.2 + phaseOffset));
          const auraExpand = 1.032 + 0.018 * goddessHoldFrac + 0.012 * Math.sin(auraFlowPhase * 1.9 + phaseOffset);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = (auraPulse + 0.03 * goddessHoldFrac + morphPeak * 0.08) * weight * depthTone;
          drawFlowingGoddessLayer(
            layer.cyan,
            layer.bufW,
            layer.bufH,
            gW * auraExpand,
            gH * auraExpand,
            elapsed,
            motionFactor,
            phaseOffset
          );

          // Primary ascending soft transparent white flame aura
          ctx.globalAlpha = (0.11 + 0.1 * goddessHoldFrac + morphPeak * 0.06) * weight * depthTone;
          drawAnimatedFlameAura(
            layer.whiteFlame,
            layer.bufW,
            layer.bufH,
            gW,
            gH,
            auraFlowPhase,
            motionFactor,
            phaseOffset,
            flameSurge
          );

          // Secondary harmonic white-light spirit flame lick
          if (!prefersReducedMotion) {
            ctx.globalAlpha = (0.078 + 0.082 * goddessHoldFrac) * weight * depthTone;
            drawAnimatedFlameAura(
              layer.whiteFlame,
              layer.bufW,
              layer.bufH,
              gW * (1.02 + 0.016 * goddessHoldFrac),
              gH * (1.02 + 0.016 * goddessHoldFrac),
              auraFlowPhase * 1.24,
              motionFactor,
              phaseOffset + 2.1,
              flameSurge * 1.18
            );

            // Outer translucent sapphire-white rising aura veil that swells with flow intensity
            ctx.globalAlpha = (0.045 + 0.07 * goddessHoldFrac) * weight * depthTone;
            drawAnimatedFlameAura(
              layer.cyan,
              layer.bufW,
              layer.bufH,
              gW * (1.038 + 0.022 * goddessHoldFrac),
              gH * (1.038 + 0.022 * goddessHoldFrac),
              auraFlowPhase * 1.42,
              motionFactor,
              phaseOffset + 4.0,
              flameSurge * 1.32
            );
          }

          // Animated 9-tail motion behind the goddess in human form
          if (foxTailAsset) {
            const tailAnchorX = 0;
            const tailAnchorY = gH * 0.085;
            const basePlumeH = gH * 0.48;
            const basePlumeW = basePlumeH * foxTailAsset.aspect;
            const tailUnfurl = Math.min(1, morphT * 1.15);
            const humanTailWave = 0.42 + 0.24 * Math.sin(auraFlowPhase * 1.35 + phaseOffset);

            for (let tIdx = 0; tIdx < GODDESS_TAIL_FAN_SPECS.length; tIdx++) {
              const spec = GODDESS_TAIL_FAN_SPECS[tIdx];
              const sway =
                Math.sin(auraFlowPhase * spec.speed + spec.phase) *
                spec.swayAmp *
                motionFactor;
              const breatheFan = Math.cos(auraFlowPhase * 1.2 + spec.phase) * 0.04 * motionFactor;
              const tailAngle = spec.angle * (0.72 + 0.28 * tailUnfurl) + sway + breatheFan;
              const plumeH = basePlumeH * spec.scale * (0.7 + 0.3 * tailUnfurl);
              const plumeW = basePlumeW * spec.scale * (0.7 + 0.3 * tailUnfurl);

              ctx.save();
              ctx.translate(tailAnchorX, tailAnchorY);
              ctx.rotate(tailAngle);
              ctx.scale(spec.mirrorX, 1);

              ctx.globalCompositeOperation = 'source-over';
              ctx.globalAlpha = 0.88 * spec.depthAlpha * tailUnfurl * weight * depthTone;
              drawAnimatedTailPlume(
                foxTailAsset.plume,
                foxTailAsset.bufW,
                foxTailAsset.bufH,
                plumeW,
                plumeH,
                foxTailAsset.rootU,
                foxTailAsset.rootV,
                auraFlowPhase * 0.85,
                humanTailWave,
                motionFactor,
                spec.phase
              );

              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = (0.24 + 0.14 * goddessHoldFrac) * spec.depthAlpha * tailUnfurl * weight * depthTone;
              drawAnimatedTailPlume(
                foxTailAsset.rim,
                foxTailAsset.bufW,
                foxTailAsset.bufH,
                plumeW,
                plumeH,
                foxTailAsset.rootU,
                foxTailAsset.rootV,
                auraFlowPhase * 0.85,
                humanTailWave,
                motionFactor,
                spec.phase
              );

              ctx.restore();
            }
          }

          // Crisp high-res isolated goddess form with intact dark/light details & flowing lower silk
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 0.99 * weight * depthTone;
          drawFlowingGoddessLayer(
            layer.cutout,
            layer.bufW,
            layer.bufH,
            gW,
            gH,
            elapsed,
            motionFactor,
            phaseOffset
          );

          // Physically-inspired directional key + bounce Fresnel rim specular pass
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = (0.2 + 0.04 * goddessHoldFrac + morphPeak * 0.14) * weight * depthTone;
          drawFlowingGoddessLayer(
            layer.rimLight,
            layer.bufW,
            layer.bufH,
            gW,
            gH,
            elapsed,
            motionFactor,
            phaseOffset
          );

          // Subtle luminous veil shimmer during morph transition
          if (morphPeak > 0.02) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = morphPeak * 0.12 * weight * depthTone;
            drawFlowingGoddessLayer(
              layer.magenta,
              layer.bufW,
              layer.bufH,
              gW,
              gH,
              elapsed,
              motionFactor,
              phaseOffset
            );
          }

          ctx.restore();
        };

        // Render Right Goddess at her exact right-half-screen location (-5% depth factor) with tail motion
        renderGoddessForm(goddess2Layer, goddessVisAlpha, rightCenterX, rightCenterY, goddess2W, goddess2H, rightBreath, rightTilt, 1.7, 0.9);
      }

      // Smooth celestial shockwaves + subtle horizontal anamorphic optical streak on fresh bursts
      const swExpand = damp(6.2);
      const swFade = Math.pow(0.92, dt * 60);
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += (sw.maxRadius - sw.radius) * swExpand;
        sw.alpha *= swFade;
        const ringHue = morphT > 0.3 ? 212 : slowParticleHueShift;

        ctx.strokeStyle = `hsla(${ringHue.toFixed(1)}, 92%, 76%, ${sw.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (sw.alpha > 0.22) {
          const streakHalf = sw.radius * 1.45;
          const streakGrad = ctx.createLinearGradient(sw.x - streakHalf, sw.y, sw.x + streakHalf, sw.y);
          streakGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
          streakGrad.addColorStop(0.5, `hsla(${ringHue.toFixed(1)}, 94%, 86%, ${(sw.alpha * 0.22).toFixed(3)})`);
          streakGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.strokeStyle = streakGrad;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(sw.x - streakHalf, sw.y);
          ctx.lineTo(sw.x + streakHalf, sw.y);
          ctx.stroke();
        }

        if (sw.alpha < 0.03) shockwaves.splice(i, 1);
      }

      // Environment-matched cosmic bioluminescent particles with depth parallax, silhouette bounce & tapered trails
      const maxTrailLen = prefersReducedMotion ? 4 : 11;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;

        const curlX = Math.cos(elapsed * 2.6 + p.curlPhase + p.life * 0.08) * 0.085 * motionFactor;
        const curlY = Math.sin(elapsed * 2.3 + p.curlPhase + p.life * 0.08) * 0.085 * motionFactor;
        p.vx = p.vx * 0.955 + curlX;
        p.vy = p.vy * 0.955 + curlY;
        p.x += p.vx;
        p.y += p.vy;

        const pOffsetX = -normMouseX * p.depth * 18;
        const pOffsetY = -normMouseY * p.depth * 14;

        if (!prefersReducedMotion && p.life > 2) {
          collideWithFoxSilhouette(p, pOffsetX, pOffsetY, 0.65);
        }

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > maxTrailLen) {
          p.trail.shift();
        }

        const progress = p.life / p.maxLife;
        const alpha = (1 - progress) * 0.88;
        const activeHue = p.hue;
        const headSize = p.size * (1 - progress * 0.45);

        if (p.trail.length > 1) {
          for (let t = 1; t < p.trail.length; t++) {
            const pt0 = p.trail[t - 1];
            const pt1 = p.trail[t];
            const frac = t / (p.trail.length - 1);
            ctx.strokeStyle = `hsla(${activeHue.toFixed(1)}, 92%, 72%, ${alpha * frac * 0.52})`;
            ctx.lineWidth = Math.max(0.4, headSize * frac * 1.15);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(pt0.x + pOffsetX, pt0.y + pOffsetY);
            ctx.lineTo(pt1.x + pOffsetX, pt1.y + pOffsetY);
            ctx.stroke();
          }
        }

        ctx.fillStyle = `hsla(${activeHue.toFixed(1)}, 96%, 80%, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x + pOffsetX, p.y + pOffsetY, headSize, 0, Math.PI * 2);
        ctx.fill();

        if (p.life >= p.maxLife) particles.splice(i, 1);
      }

      // Subtle trailing white star-dust points following the user's cursor
      const dustStep = Math.min(2, Math.max(0.2, dt * 60));
      for (let i = cursorStarDust.length - 1; i >= 0; i--) {
        const d = cursorStarDust[i];
        d.life += dustStep;
        const damping = Math.pow(0.96, dustStep);
        d.vx *= damping;
        d.vy = d.vy * damping - 0.006 * dustStep;
        d.x += d.vx * dustStep;
        d.y += d.vy * dustStep;

        const progress = Math.min(1, d.life / d.maxLife);
        const fade = Math.pow(Math.max(0, 1 - progress), 1.55);
        const twinkle = 0.78 + 0.22 * Math.sin(elapsed * 7 + d.twinklePhase);
        const pointAlpha = d.alpha * fade * twinkle;
        const pointRadius = d.size * (1 - progress * 0.38);

        if (pointAlpha > 0.01 && pointRadius > 0.1) {
          // Soft white outer glow
          ctx.fillStyle = `rgba(255, 255, 255, ${(pointAlpha * 0.18).toFixed(4)})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, pointRadius * 2.8, 0, Math.PI * 2);
          ctx.fill();

          // Crisp small glowing white star-dust point
          ctx.fillStyle = `rgba(255, 255, 255, ${pointAlpha.toFixed(4)})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, pointRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        if (d.life >= d.maxLife) {
          cursorStarDust.splice(i, 1);
        }
      }

      ctx.restore();

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="animate-bioluminescent-breathe pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
