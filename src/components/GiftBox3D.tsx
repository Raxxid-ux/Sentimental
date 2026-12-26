import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface GiftBox3DProps {
  isOpening: boolean;
  monogramInitial?: string;
  recipientName?: string;
  reducedMotion?: boolean;
  isCompactFrame?: boolean;
  onBoxClick: () => void;
  onExitStart?: () => void;
  onOpeningComplete: () => void;
}

/* ============================================================================
   1. EASING UTILITIES (Cubic Bezier Solver for Luxury Choreography)
   ============================================================================ */
function createCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const sampleCurveX = (t: number) =>
    ((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t * t + 3 * x1 * t;
  const sampleCurveY = (t: number) =>
    ((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t * t + 3 * y1 * t;
  const sampleCurveDerivX = (t: number) =>
    (3 * (1 - 3 * x2 + 3 * x1) * t + 2 * (3 * x2 - 6 * x1)) * t + 3 * x1;

  return function (x: number) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const dx = sampleCurveX(t) - x;
      const d = sampleCurveDerivX(t);
      if (Math.abs(dx) < 1e-5 || Math.abs(d) < 1e-6) break;
      t -= dx / d;
    }
    return sampleCurveY(Math.min(1, Math.max(0, t)));
  };
}

const easeOutExpoSoft = createCubicBezier(0.22, 1, 0.36, 1);
const easeInOutEditorial = createCubicBezier(0.45, 0.05, 0.25, 1);
const easeOutGentle = createCubicBezier(0.16, 1, 0.3, 1);

function segmentProgress(elapsed: number, start: number, end: number): number {
  return Math.min(1, Math.max(0, (elapsed - start) / (end - start)));
}

/* ============================================================================
   2. PROCEDURAL LUXURY TEXTURES (Canvas Generated)
   ============================================================================ */
function createVelvetTextures() {
  const size = 512;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const weave =
        Math.sin(x * 0.65) * 0.18 +
        Math.cos(y * 0.65) * 0.18 +
        Math.sin((x + y) * 0.09) * 0.12;
      const nap = (rand() - 0.5) * 0.55;

      const bumpVal = Math.max(
        0,
        Math.min(255, Math.round(128 + (weave + nap) * 44))
      );
      bImg.data[idx] = bumpVal;
      bImg.data[idx + 1] = bumpVal;
      bImg.data[idx + 2] = bumpVal;
      bImg.data[idx + 3] = 255;

      const roughVal = Math.max(
        185,
        Math.min(242, Math.round(212 + nap * 24 - weave * 12))
      );
      rImg.data[idx] = roughVal;
      rImg.data[idx + 1] = roughVal;
      rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }
  }

  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 3);

  return { bumpMap, roughnessMap };
}

function createSatinRibbonTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#C49A59';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < size; i += 2) {
    const alpha = 0.04 + (Math.sin(i * 0.35) * 0.025 + 0.025);
    ctx.fillStyle =
      i % 4 === 0
        ? `rgba(222, 186, 126, ${alpha})`
        : `rgba(158, 116, 52, ${alpha})`;
    ctx.fillRect(0, i, size, 1);
  }

  const grad = ctx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0.0, 'rgba(158, 116, 52, 0.25)');
  grad.addColorStop(0.08, 'rgba(222, 186, 126, 0.22)');
  grad.addColorStop(0.5, 'rgba(222, 186, 126, 0.04)');
  grad.addColorStop(0.92, 'rgba(222, 186, 126, 0.22)');
  grad.addColorStop(1.0, 'rgba(158, 116, 52, 0.25)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 3);
  return map;
}

function createMonogramSealTextures(monogramInitial: string) {
  const initial = (monogramInitial || 'L').trim().charAt(0).toUpperCase() || 'L';
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const grad = cCtx.createRadialGradient(
    size * 0.42,
    size * 0.38,
    size * 0.05,
    size * 0.5,
    size * 0.5,
    size * 0.5
  );
  grad.addColorStop(0, '#DEBA7E');
  grad.addColorStop(0.55, '#C49A59');
  grad.addColorStop(1, '#9E7434');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  cCtx.strokeStyle = 'rgba(255, 244, 224, 0.06)';
  cCtx.lineWidth = 1;
  for (let r = 16; r < size * 0.5; r += 4) {
    cCtx.beginPath();
    cCtx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    cCtx.stroke();
  }

  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  const drawEmbossedDetail = (
    ctx: CanvasRenderingContext2D,
    strokeColor: string,
    fillColor: string
  ) => {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.41, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.355, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = fillColor;
    ctx.font = '500 228px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initial, size / 2 + 4, size / 2 + 12);
  };

  drawEmbossedDetail(cCtx, '#E5C690', '#EFE0C2');
  drawEmbossedDetail(bCtx, '#FFFFFF', '#FFFFFF');

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  return { map, bumpMap };
}

function createStudioEnvMap(renderer: THREE.WebGLRenderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#3B1B28');
  bg.addColorStop(0.5, '#26111B');
  bg.addColorStop(1, '#16080F');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  const key = ctx.createRadialGradient(140, 72, 6, 140, 72, 110);
  key.addColorStop(0, 'rgba(255, 240, 214, 1.0)');
  key.addColorStop(0.35, 'rgba(255, 224, 182, 0.55)');
  key.addColorStop(1, 'rgba(255, 224, 182, 0)');
  ctx.fillStyle = key;
  ctx.fillRect(0, 0, 512, 256);

  const rim = ctx.createRadialGradient(390, 96, 8, 390, 96, 95);
  rim.addColorStop(0, 'rgba(235, 203, 199, 0.78)');
  rim.addColorStop(0.45, 'rgba(221, 166, 174, 0.35)');
  rim.addColorStop(1, 'rgba(221, 166, 174, 0)');
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, 512, 256);

  const bounce = ctx.createRadialGradient(260, 178, 4, 260, 178, 80);
  bounce.addColorStop(0, 'rgba(222, 186, 126, 0.32)');
  bounce.addColorStop(1, 'rgba(222, 186, 126, 0)');
  ctx.fillStyle = bounce;
  ctx.fillRect(0, 0, 512, 256);

  const eqTex = new THREE.CanvasTexture(canvas);
  eqTex.mapping = THREE.EquirectangularReflectionMapping;
  eqTex.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(eqTex);
  eqTex.dispose();
  pmrem.dispose();
  return envRT;
}

function createSparkleSpriteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const g = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
  g.addColorStop(0.0, 'rgba(255, 250, 240, 1.0)');
  g.addColorStop(0.18, 'rgba(250, 240, 222, 0.72)');
  g.addColorStop(0.45, 'rgba(196, 154, 89, 0.24)');
  g.addColorStop(1.0, 'rgba(196, 154, 89, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function createRimGlowTextures() {
  const size = 256;

  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = size;
  haloCanvas.height = size;
  const hCtx = haloCanvas.getContext('2d')!;
  const hGrad = hCtx.createRadialGradient(
    size / 2,
    size / 2,
    4,
    size / 2,
    size / 2,
    size / 2
  );
  hGrad.addColorStop(0.0, 'rgba(250, 245, 238, 0.95)');
  hGrad.addColorStop(0.32, 'rgba(196, 154, 89, 0.58)');
  hGrad.addColorStop(0.68, 'rgba(196, 154, 89, 0.14)');
  hGrad.addColorStop(1.0, 'rgba(196, 154, 89, 0.0)');
  hCtx.fillStyle = hGrad;
  hCtx.fillRect(0, 0, size, size);

  const veilCanvas = document.createElement('canvas');
  veilCanvas.width = size;
  veilCanvas.height = size;
  const vCtx = veilCanvas.getContext('2d')!;
  const vGrad = vCtx.createRadialGradient(
    size * 0.5,
    size * 0.78,
    8,
    size * 0.5,
    size * 0.68,
    size * 0.52
  );
  vGrad.addColorStop(0.0, 'rgba(250, 245, 238, 0.85)');
  vGrad.addColorStop(0.35, 'rgba(196, 154, 89, 0.45)');
  vGrad.addColorStop(0.72, 'rgba(196, 154, 89, 0.10)');
  vGrad.addColorStop(1.0, 'rgba(196, 154, 89, 0.0)');
  vCtx.fillStyle = vGrad;
  vCtx.fillRect(0, 0, size, size);

  vCtx.globalCompositeOperation = 'destination-in';
  const maskY = vCtx.createLinearGradient(0, 0, 0, size);
  maskY.addColorStop(0.0, 'rgba(0, 0, 0, 0.0)');
  maskY.addColorStop(0.35, 'rgba(0, 0, 0, 1.0)');
  maskY.addColorStop(0.86, 'rgba(0, 0, 0, 0.9)');
  maskY.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  vCtx.fillStyle = maskY;
  vCtx.fillRect(0, 0, size, size);

  const haloTex = new THREE.CanvasTexture(haloCanvas);
  haloTex.colorSpace = THREE.SRGBColorSpace;
  const veilTex = new THREE.CanvasTexture(veilCanvas);
  veilTex.colorSpace = THREE.SRGBColorSpace;

  return { haloTex, veilTex };
}

/* ============================================================================
   3. GEOMETRY BUILDERS (Beveled Keepsake Box & Sculpted Silk Bow)
   ============================================================================ */
function createRoundedRectShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function createRoundedRectPath(width: number, height: number, radius: number) {
  const path = new THREE.Path();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  path.moveTo(x + r, y);
  path.lineTo(x + width - r, y);
  path.quadraticCurveTo(x + width, y, x + width, y + r);
  path.lineTo(x + width, y + height - r);
  path.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  path.lineTo(x + r, y + height);
  path.quadraticCurveTo(x, y + height, x, y + height - r);
  path.lineTo(x, y + r);
  path.quadraticCurveTo(x, y, x + r, y);
  return path;
}

function createBeveledExtrusion(
  shape: THREE.Shape,
  depth: number,
  bevelThickness: number,
  bevelSize: number,
  bevelSegments = 4
) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments,
    curveSegments: 16,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function createRibbonBand(w: number, h: number, d: number) {
  return new THREE.BoxGeometry(w, h, d, 2, 2, 2);
}

interface SculptedRibbonOptions {
  segments?: number;
  width?: number;
  thickness?: number;
  pinchEnds?: boolean;
  notchedEnd?: boolean;
}

function createSculptedRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  options: SculptedRibbonOptions = {}
) {
  const {
    segments = 48,
    width = 0.22,
    thickness = 0.014,
    pinchEnds = false,
    notchedEnd = false,
  } = options;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const worldUp = new THREE.Vector3(0, 1, 0);
  const fallbackUp = new THREE.Vector3(0, 0, 1);
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const pt = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    curve.getPointAt(u, pt);
    curve.getTangentAt(u, tangent).normalize();

    const refUp = Math.abs(tangent.dot(worldUp)) > 0.94 ? fallbackUp : worldUp;
    side.crossVectors(tangent, refUp).normalize();
    normal.crossVectors(side, tangent).normalize();

    let widthFactor = 1.0;
    if (pinchEnds) {
      const edgeDist = Math.min(u, 1 - u);
      widthFactor = 0.34 + 0.66 * Math.min(1, edgeDist / 0.16);
    } else if (notchedEnd && u > 0.88) {
      widthFactor = 1.0 - ((u - 0.88) / 0.12) * 0.08;
    }

    const halfW = width * widthFactor * 0.5;
    const halfT = thickness * 0.5;

    const notchPull = notchedEnd && i === segments ? -0.075 : 0;
    const centerOffset = tangent.clone().multiplyScalar(notchPull);

    const tl = pt
      .clone()
      .addScaledVector(side, -halfW)
      .addScaledVector(normal, halfT);
    const tr = pt
      .clone()
      .addScaledVector(side, halfW)
      .addScaledVector(normal, halfT);
    const br = pt
      .clone()
      .addScaledVector(side, halfW)
      .addScaledVector(normal, -halfT);
    const bl = pt
      .clone()
      .addScaledVector(side, -halfW)
      .addScaledVector(normal, -halfT);

    const tc = pt
      .clone()
      .add(centerOffset)
      .addScaledVector(normal, halfT * 1.18);
    const bc = pt
      .clone()
      .add(centerOffset)
      .addScaledVector(normal, -halfT * 1.18);

    positions.push(
      tl.x,
      tl.y,
      tl.z,
      tc.x,
      tc.y,
      tc.z,
      tr.x,
      tr.y,
      tr.z,
      br.x,
      br.y,
      br.z,
      bc.x,
      bc.y,
      bc.z,
      bl.x,
      bl.y,
      bl.z
    );

    uvs.push(0.0, u, 0.5, u, 1.0, u, 1.0, u, 0.5, u, 0.0, u);

    if (i < segments) {
      const r0 = i * 6;
      const r1 = (i + 1) * 6;
      for (let k = 0; k < 6; k++) {
        const nextK = (k + 1) % 6;
        indices.push(r0 + k, r1 + k, r1 + nextK);
        indices.push(r0 + k, r1 + nextK, r0 + nextK);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

interface SparkleParticle {
  startX: number;
  startY: number;
  startZ: number;
  delay: number;
  lifetime: number;
  riseSpeed: number;
  curlAmp: number;
  curlFreq: number;
  curlPhase: number;
  twinkleSpeed: number;
  twinklePhase: number;
}

interface RimGlowLayer {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  peakOpacity: number;
  settledOpacity: number;
}

export const GiftBox3D: React.FC<GiftBox3DProps> = ({
  isOpening,
  monogramInitial = 'L',
  recipientName = 'you',
  reducedMotion = false,
  isCompactFrame = false,
  onBoxClick,
  onExitStart,
  onOpeningComplete,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const osReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const effectiveReducedMotion = reducedMotion || Boolean(osReducedMotion);

  const isOpeningRef = useRef(isOpening);
  const reducedMotionRef = useRef(effectiveReducedMotion);
  const onBoxClickRef = useRef(onBoxClick);
  const onExitStartRef = useRef(onExitStart);
  const onOpeningCompleteRef = useRef(onOpeningComplete);

  useEffect(() => {
    isOpeningRef.current = isOpening;
  }, [isOpening]);

  useEffect(() => {
    reducedMotionRef.current = effectiveReducedMotion;
  }, [effectiveReducedMotion]);

  useEffect(() => {
    onBoxClickRef.current = onBoxClick;
  }, [onBoxClick]);

  useEffect(() => {
    onExitStartRef.current = onExitStart;
  }, [onExitStart]);

  useEffect(() => {
    onOpeningCompleteRef.current = onOpeningComplete;
  }, [onOpeningComplete]);

  // Fallback completion timer if WebGL is unavailable
  useEffect(() => {
    if (!webglUnavailable || !isOpening) return;
    const exitDelay = effectiveReducedMotion ? 10 : 1010;
    const totalDelay = effectiveReducedMotion ? 260 : 1360;
    const exitTimer = window.setTimeout(
      () => onExitStartRef.current?.(),
      exitDelay
    );
    const doneTimer = window.setTimeout(
      () => onOpeningCompleteRef.current(),
      totalDelay
    );
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [webglUnavailable, isOpening, effectiveReducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || webglUnavailable) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const trackedTextures: THREE.Texture[] = [];
    const trackedGeometries: THREE.BufferGeometry[] = [];
    const trackedMaterials: THREE.Material[] = [];

    const trackTex = <T extends THREE.Texture>(t: T): T => {
      trackedTextures.push(t);
      return t;
    };
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      trackedGeometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      trackedMaterials.push(m);
      return m;
    };

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const envRT = createStudioEnvMap(renderer);
    scene.environment = envRT.texture;

    const cameraBasePos = new THREE.Vector3(0, 3.08, 6.85);
    const cameraLookAt = new THREE.Vector3(0, 0.72, 0);
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 45);
    camera.position.copy(cameraBasePos);
    camera.lookAt(cameraLookAt);

    /* ------------------------------------------------------------------------
       LIGHTING
       ------------------------------------------------------------------------ */
    const hemiLight = new THREE.HemisphereLight('#5C2B3B', '#1F0C14', 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.SpotLight(
      '#FFEBD2',
      42,
      24,
      Math.PI * 0.28,
      0.68,
      1.45
    );
    keyLight.position.set(-4.4, 6.8, 4.6);
    keyLight.target.position.set(0, 0.5, 0);
    keyLight.castShadow = true;
    const shadowRes = window.innerWidth >= 768 ? 2048 : 1024;
    keyLight.shadow.mapSize.width = shadowRes;
    keyLight.shadow.mapSize.height = shadowRes;
    keyLight.shadow.camera.near = 2.0;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.radius = 4.5;
    scene.add(keyLight);
    scene.add(keyLight.target);

    const rimLight = new THREE.SpotLight(
      '#DDA6AE',
      24,
      18,
      Math.PI * 0.34,
      0.8,
      1.5
    );
    rimLight.position.set(4.5, 3.4, -3.8);
    rimLight.target.position.set(0, 0.7, 0);
    scene.add(rimLight);
    scene.add(rimLight.target);

    const fillLight = new THREE.DirectionalLight('#FAF5EE', 0.42);
    fillLight.position.set(2.4, 2.2, 5.2);
    scene.add(fillLight);

    const shadowPlaneGeo = trackGeo(new THREE.PlaneGeometry(18, 18));
    shadowPlaneGeo.rotateX(-Math.PI / 2);
    const shadowPlaneMat = trackMat(
      new THREE.ShadowMaterial({
        color: new THREE.Color('#14050C'),
        opacity: 0.62,
      })
    );
    const shadowFloor = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowFloor.position.y = -0.06;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    /* ------------------------------------------------------------------------
       TEXTURES & MATERIALS
       ------------------------------------------------------------------------ */
    const velvetTex = createVelvetTextures();
    trackTex(velvetTex.bumpMap);
    trackTex(velvetTex.roughnessMap);

    const satinMap = trackTex(createSatinRibbonTexture());
    const sealTex = createMonogramSealTextures(monogramInitial);
    trackTex(sealTex.map);
    trackTex(sealTex.bumpMap);

    const velvetMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#4A1728'),
        roughness: 0.82,
        metalness: 0.02,
        bumpMap: velvetTex.bumpMap,
        bumpScale: 0.012,
        roughnessMap: velvetTex.roughnessMap,
        sheen: 0.75,
        sheenRoughness: 0.52,
        sheenColor: new THREE.Color('#6E253D'),
        envMapIntensity: 0.48,
      })
    );

    const lidVelvetMat = trackMat(velvetMat.clone());
    lidVelvetMat.transparent = true;
    lidVelvetMat.opacity = 1;

    const ivoryLiningMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#F6F0E8'),
        roughness: 0.78,
        metalness: 0.02,
        bumpMap: velvetTex.bumpMap,
        bumpScale: 0.005,
        envMapIntensity: 0.32,
      })
    );

    const lidLiningMat = trackMat(ivoryLiningMat.clone());
    lidLiningMat.transparent = true;
    lidLiningMat.opacity = 1;

    const goldFoilMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#C49A59'),
        metalness: 0.86,
        roughness: 0.25,
        envMapIntensity: 1.25,
      })
    );

    const baseRibbonMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#C49A59'),
        map: satinMap,
        metalness: 0.56,
        roughness: 0.3,
        clearcoat: 0.22,
        clearcoatRoughness: 0.38,
        sheen: 0.45,
        sheenColor: new THREE.Color('#DEBA7E'),
        envMapIntensity: 1.15,
      })
    );

    const lidRibbonMat = trackMat(baseRibbonMat.clone());
    lidRibbonMat.transparent = true;
    lidRibbonMat.opacity = 1;

    const bowRibbonMat = trackMat(baseRibbonMat.clone());
    bowRibbonMat.transparent = true;
    bowRibbonMat.opacity = 1;
    bowRibbonMat.side = THREE.DoubleSide;

    const sealSideMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#C49A59'),
        metalness: 0.86,
        roughness: 0.26,
        envMapIntensity: 1.35,
        transparent: true,
        opacity: 1,
      })
    );

    const sealTopMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#D3AA6A'),
        map: sealTex.map,
        bumpMap: sealTex.bumpMap,
        bumpScale: 0.014,
        metalness: 0.85,
        roughness: 0.26,
        envMapIntensity: 1.35,
        transparent: true,
        opacity: 1,
      })
    );

    /* ------------------------------------------------------------------------
       BOX GEOMETRY ASSEMBLY
       ------------------------------------------------------------------------ */
    const giftRoot = new THREE.Group();
    giftRoot.rotation.y = -0.46;
    scene.add(giftRoot);

    const W = 2.52;
    const D = 2.52;
    const H = 1.42;
    const R = 0.14;
    const wallT = 0.15;
    const bevel = 0.032;

    const baseGroup = new THREE.Group();
    giftRoot.add(baseGroup);

    // 1. Base Bottom Slab
    const bottomShape = createRoundedRectShape(W - bevel * 2, D - bevel * 2, R);
    const bottomGeo = trackGeo(
      createBeveledExtrusion(bottomShape, 0.14, bevel, bevel, 4)
    );
    const bottomMesh = new THREE.Mesh(bottomGeo, velvetMat);
    bottomMesh.position.y = bevel;
    bottomMesh.castShadow = true;
    bottomMesh.receiveShadow = true;
    baseGroup.add(bottomMesh);

    // 2. Hollow Thick Exterior Walls
    const wallOuter = createRoundedRectShape(W - bevel * 2, D - bevel * 2, R);
    const innerW = W - wallT * 2;
    const innerD = D - wallT * 2;
    const wallHole = createRoundedRectPath(
      innerW + bevel * 2,
      innerD + bevel * 2,
      R * 0.65
    );
    wallOuter.holes.push(wallHole);

    const wallHeight = H - 0.14 - bevel * 2;
    const wallGeo = trackGeo(
      createBeveledExtrusion(wallOuter, wallHeight, bevel, bevel, 4)
    );
    const wallMesh = new THREE.Mesh(wallGeo, velvetMat);
    wallMesh.position.y = 0.14 + bevel;
    wallMesh.castShadow = true;
    wallMesh.receiveShadow = true;
    baseGroup.add(wallMesh);

    // 3. Warm Ivory Interior Lining
    const liningFloorShape = createRoundedRectShape(
      innerW - 0.02,
      innerD - 0.02,
      R * 0.55
    );
    const liningFloorGeo = trackGeo(
      createBeveledExtrusion(liningFloorShape, 0.08, 0.01, 0.01, 2)
    );
    const liningFloorMesh = new THREE.Mesh(liningFloorGeo, ivoryLiningMat);
    liningFloorMesh.position.y = 0.17;
    liningFloorMesh.receiveShadow = true;
    baseGroup.add(liningFloorMesh);

    const innerWallShape = createRoundedRectShape(
      innerW - 0.008,
      innerD - 0.008,
      R * 0.6
    );
    const innerWallHole = createRoundedRectPath(
      innerW - 0.055,
      innerD - 0.055,
      R * 0.5
    );
    innerWallShape.holes.push(innerWallHole);
    const innerWallGeo = trackGeo(
      createBeveledExtrusion(innerWallShape, H - 0.24, 0.006, 0.006, 2)
    );
    const innerWallMesh = new THREE.Mesh(innerWallGeo, ivoryLiningMat);
    innerWallMesh.position.y = 0.21;
    innerWallMesh.receiveShadow = true;
    baseGroup.add(innerWallMesh);

    // 4. Delicate Muted Gold Foil Inner Rim
    const rimShape = createRoundedRectShape(
      innerW + 0.036,
      innerD + 0.036,
      R * 0.62
    );
    const rimHole = createRoundedRectPath(
      innerW - 0.036,
      innerD - 0.036,
      R * 0.52
    );
    rimShape.holes.push(rimHole);
    const rimGeo = trackGeo(
      createBeveledExtrusion(rimShape, 0.018, 0.006, 0.006, 3)
    );
    const rimMesh = new THREE.Mesh(rimGeo, goldFoilMat);
    rimMesh.position.y = H - 0.012;
    baseGroup.add(rimMesh);

    // 5. Base Satin Ribbon Strips
    const rw = 0.25;
    const rt = 0.016;
    const baseRibbonH = H - 0.18;
    const vBandGeoFB = trackGeo(createRibbonBand(rw, baseRibbonH, rt));
    const vBandGeoLR = trackGeo(createRibbonBand(rt, baseRibbonH, rw));

    const frontRibbon = new THREE.Mesh(vBandGeoFB, baseRibbonMat);
    frontRibbon.position.set(0, baseRibbonH / 2 + 0.02, D / 2 + rt * 0.42);
    frontRibbon.castShadow = true;
    baseGroup.add(frontRibbon);

    const backRibbon = new THREE.Mesh(vBandGeoFB, baseRibbonMat);
    backRibbon.position.set(0, baseRibbonH / 2 + 0.02, -(D / 2 + rt * 0.42));
    backRibbon.castShadow = true;
    baseGroup.add(backRibbon);

    const rightRibbon = new THREE.Mesh(vBandGeoLR, baseRibbonMat);
    rightRibbon.position.set(W / 2 + rt * 0.42, baseRibbonH / 2 + 0.02, 0);
    rightRibbon.castShadow = true;
    baseGroup.add(rightRibbon);

    const leftRibbon = new THREE.Mesh(vBandGeoLR, baseRibbonMat);
    leftRibbon.position.set(-(W / 2 + rt * 0.42), baseRibbonH / 2 + 0.02, 0);
    leftRibbon.castShadow = true;
    baseGroup.add(leftRibbon);

    // 6. Hidden Warm Interior Glow Light
    const innerGlowLight = new THREE.PointLight('#FFE2B8', 0, 4.2, 1.9);
    innerGlowLight.position.set(0, 0.92, 0.12);
    baseGroup.add(innerGlowLight);

    /* ------------------------------------------------------------------------
       FITTED OVERHANGING VELVET LID + LID RIBBON
       ------------------------------------------------------------------------ */
    const lidGroup = new THREE.Group();
    const lidRestPos = new THREE.Vector3(0, H - 0.34, 0);
    lidGroup.position.copy(lidRestPos);
    giftRoot.add(lidGroup);

    const lidW = W + 0.16;
    const lidD = D + 0.16;
    const lidR = R + 0.02;
    const lidSkirtH = 0.4;
    const lidTopH = 0.1;
    const lidBevel = 0.03;

    const skirtOuter = createRoundedRectShape(
      lidW - lidBevel * 2,
      lidD - lidBevel * 2,
      lidR
    );
    const skirtHole = createRoundedRectPath(W + 0.03, D + 0.03, R);
    skirtOuter.holes.push(skirtHole);
    const skirtGeo = trackGeo(
      createBeveledExtrusion(
        skirtOuter,
        lidSkirtH - lidBevel * 2,
        lidBevel,
        lidBevel,
        4
      )
    );
    const skirtMesh = new THREE.Mesh(skirtGeo, lidVelvetMat);
    skirtMesh.position.y = lidBevel;
    skirtMesh.castShadow = true;
    skirtMesh.receiveShadow = true;
    lidGroup.add(skirtMesh);

    const lidTopShape = createRoundedRectShape(
      lidW - lidBevel * 2,
      lidD - lidBevel * 2,
      lidR
    );
    const lidTopGeo = trackGeo(
      createBeveledExtrusion(lidTopShape, lidTopH, lidBevel, lidBevel, 4)
    );
    const lidTopMesh = new THREE.Mesh(lidTopGeo, lidVelvetMat);
    lidTopMesh.position.y = lidSkirtH - 0.015;
    lidTopMesh.castShadow = true;
    lidTopMesh.receiveShadow = true;
    lidGroup.add(lidTopMesh);

    const lidCeilingShape = createRoundedRectShape(
      W - 0.02,
      D - 0.02,
      R * 0.8
    );
    const lidCeilingGeo = trackGeo(
      createBeveledExtrusion(lidCeilingShape, 0.014, 0.004, 0.004, 2)
    );
    const lidCeilingMesh = new THREE.Mesh(lidCeilingGeo, lidLiningMat);
    lidCeilingMesh.position.y = lidSkirtH - 0.03;
    lidGroup.add(lidCeilingMesh);

    const lidTopY = lidSkirtH + lidTopH + lidBevel - 0.01;
    const topBandX = new THREE.Mesh(
      trackGeo(createRibbonBand(lidW + 0.028, rt, rw)),
      lidRibbonMat
    );
    topBandX.position.set(0, lidTopY, 0);
    topBandX.castShadow = true;
    lidGroup.add(topBandX);

    const topBandZ = new THREE.Mesh(
      trackGeo(createRibbonBand(rw, rt + 0.002, lidD + 0.028)),
      lidRibbonMat
    );
    topBandZ.position.set(0, lidTopY + 0.002, 0);
    topBandZ.castShadow = true;
    lidGroup.add(topBandZ);

    const skirtRibbonH = lidSkirtH + lidTopH + 0.015;
    const lidRibFBGeo = trackGeo(createRibbonBand(rw, skirtRibbonH, rt));
    const lidRibLRGeo = trackGeo(createRibbonBand(rt, skirtRibbonH, rw));

    const lidFrontRib = new THREE.Mesh(lidRibFBGeo, lidRibbonMat);
    lidFrontRib.position.set(0, skirtRibbonH / 2 + 0.005, lidD / 2 + rt * 0.42);
    lidGroup.add(lidFrontRib);

    const lidBackRib = new THREE.Mesh(lidRibFBGeo, lidRibbonMat);
    lidBackRib.position.set(
      0,
      skirtRibbonH / 2 + 0.005,
      -(lidD / 2 + rt * 0.42)
    );
    lidGroup.add(lidBackRib);

    const lidRightRib = new THREE.Mesh(lidRibLRGeo, lidRibbonMat);
    lidRightRib.position.set(lidW / 2 + rt * 0.42, skirtRibbonH / 2 + 0.005, 0);
    lidGroup.add(lidRightRib);

    const lidLeftRib = new THREE.Mesh(lidRibLRGeo, lidRibbonMat);
    lidLeftRib.position.set(
      -(lidW / 2 + rt * 0.42),
      skirtRibbonH / 2 + 0.005,
      0
    );
    lidGroup.add(lidLeftRib);

    /* ------------------------------------------------------------------------
       SCULPTED MULTI-LOOP SILK BOW & BRUSHED GOLD MONOGRAM SEAL
       ------------------------------------------------------------------------ */
    const bowGroup = new THREE.Group();
    const bowRestPos = new THREE.Vector3(0, lidTopY + 0.02, 0);
    bowGroup.position.copy(bowRestPos);
    lidGroup.add(bowGroup);

    const buildBowLoop = (
      dirX: number,
      rotY: number,
      reach: number,
      height: number,
      spreadZ: number,
      width: number
    ) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.04, 0),
        new THREE.Vector3(dirX * reach * 0.45, height * 0.96, spreadZ * 0.4),
        new THREE.Vector3(dirX * reach, height * 0.62, spreadZ),
        new THREE.Vector3(dirX * reach * 0.92, height * 0.14, spreadZ * 0.25),
        new THREE.Vector3(dirX * reach * 0.42, 0.04, -spreadZ * 0.25),
        new THREE.Vector3(0, 0.03, 0),
      ]);
      const geom = trackGeo(
        createSculptedRibbonGeometry(curve, {
          segments: 56,
          width,
          thickness: 0.015,
          pinchEnds: true,
        })
      );
      const mesh = new THREE.Mesh(geom, bowRibbonMat);
      mesh.rotation.y = rotY;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    bowGroup.add(buildBowLoop(-1, 0.12, 0.78, 0.42, 0.16, 0.24));
    bowGroup.add(buildBowLoop(1, -0.1, 0.76, 0.41, -0.14, 0.24));
    bowGroup.add(buildBowLoop(-1, -0.38, 0.56, 0.34, -0.18, 0.2));
    bowGroup.add(buildBowLoop(1, 0.4, 0.58, 0.35, 0.18, 0.2));

    const leftTailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.04, 0.04, 0.04),
      new THREE.Vector3(-0.34, 0.08, 0.38),
      new THREE.Vector3(-0.62, 0.02, 0.74),
      new THREE.Vector3(-0.82, 0.005, 1.02),
    ]);
    const leftTailMesh = new THREE.Mesh(
      trackGeo(
        createSculptedRibbonGeometry(leftTailCurve, {
          segments: 40,
          width: 0.21,
          thickness: 0.012,
          pinchEnds: false,
          notchedEnd: true,
        })
      ),
      bowRibbonMat
    );
    leftTailMesh.castShadow = true;
    bowGroup.add(leftTailMesh);

    const rightTailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, 0.04, 0.05),
      new THREE.Vector3(0.28, 0.09, 0.42),
      new THREE.Vector3(0.56, 0.02, 0.78),
      new THREE.Vector3(0.76, 0.005, 1.06),
    ]);
    const rightTailMesh = new THREE.Mesh(
      trackGeo(
        createSculptedRibbonGeometry(rightTailCurve, {
          segments: 40,
          width: 0.21,
          thickness: 0.012,
          pinchEnds: false,
          notchedEnd: true,
        })
      ),
      bowRibbonMat
    );
    rightTailMesh.castShadow = true;
    bowGroup.add(rightTailMesh);

    const knotGeo = trackGeo(new THREE.SphereGeometry(0.145, 24, 18));
    knotGeo.scale(1.15, 0.72, 1.05);
    const knotMesh = new THREE.Mesh(knotGeo, bowRibbonMat);
    knotMesh.position.set(0, 0.08, 0);
    knotMesh.castShadow = true;
    bowGroup.add(knotMesh);

    const sealGroup = new THREE.Group();
    sealGroup.position.set(0, 0.16, 0.03);
    sealGroup.rotation.x = 0.22;
    sealGroup.rotation.y = 0.28;
    bowGroup.add(sealGroup);

    const sealCoinGeo = trackGeo(
      new THREE.CylinderGeometry(0.195, 0.205, 0.034, 48)
    );
    const sealCoinMesh = new THREE.Mesh(sealCoinGeo, [
      sealSideMat,
      sealTopMat,
      sealSideMat,
    ]);
    sealCoinMesh.castShadow = true;
    sealGroup.add(sealCoinMesh);

    const sealCollarGeo = trackGeo(
      new THREE.TorusGeometry(0.196, 0.012, 12, 48)
    );
    sealCollarGeo.rotateX(Math.PI / 2);
    const sealCollarMesh = new THREE.Mesh(sealCollarGeo, sealSideMat);
    sealCollarMesh.position.y = 0.014;
    sealGroup.add(sealCollarMesh);

    /* ------------------------------------------------------------------------
       OPENING EFFECTS (3 Volumetric Rim Glow Planes + 42 Rising Sparkles)
       ------------------------------------------------------------------------ */
    const { haloTex, veilTex } = createRimGlowTextures();
    trackTex(haloTex);
    trackTex(veilTex);

    const rimGlowGroup = new THREE.Group();
    rimGlowGroup.visible = false;
    baseGroup.add(rimGlowGroup);

    const haloMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: haloTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    const rimHaloMesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.75, 2.75)),
      haloMat
    );
    rimHaloMesh.rotation.x = -Math.PI / 2;
    rimHaloMesh.position.set(0, 1.43, 0);
    rimGlowGroup.add(rimHaloMesh);

    const veilMatA = trackMat(
      new THREE.MeshBasicMaterial({
        map: veilTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    const rimVeilA = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.55, 1.55)),
      veilMatA
    );
    rimVeilA.position.set(0, 1.88, 0);
    rimVeilA.rotation.y = 0.34;
    rimGlowGroup.add(rimVeilA);

    const veilMatB = trackMat(veilMatA.clone());
    const rimVeilB = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.45, 1.48)),
      veilMatB
    );
    rimVeilB.position.set(0, 1.84, 0);
    rimVeilB.rotation.y = -0.82;
    rimGlowGroup.add(rimVeilB);

    const rimGlowLayers: RimGlowLayer[] = [
      { mesh: rimHaloMesh, peakOpacity: 0.28, settledOpacity: 0.11 },
      { mesh: rimVeilA, peakOpacity: 0.22, settledOpacity: 0.085 },
      { mesh: rimVeilB, peakOpacity: 0.18, settledOpacity: 0.07 },
    ];

    const sparkleCount = 42;
    const sparklePositions = new Float32Array(sparkleCount * 3);
    const sparkleColors = new Float32Array(sparkleCount * 3);
    const sparkleSizes = new Float32Array(sparkleCount);
    const sparkleAlphas = new Float32Array(sparkleCount);

    const palette = [
      new THREE.Color('#C49A59'),
      new THREE.Color('#C49A59'),
      new THREE.Color('#F6F0E8'),
      new THREE.Color('#DDA6AE'),
    ];

    const sparkleData: SparkleParticle[] = [];
    let seed = 9137;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < sparkleCount; i++) {
      const sx = (rand() - 0.5) * 1.65;
      const sy = 0.62 + rand() * 0.58;
      const sz = (rand() - 0.5) * 1.65;

      sparklePositions[i * 3] = sx;
      sparklePositions[i * 3 + 1] = sy;
      sparklePositions[i * 3 + 2] = sz;

      const rCol = rand();
      const col =
        rCol < 0.52 ? palette[0] : rCol < 0.84 ? palette[2] : palette[3];
      sparkleColors[i * 3] = col.r;
      sparkleColors[i * 3 + 1] = col.g;
      sparkleColors[i * 3 + 2] = col.b;

      sparkleSizes[i] = 13 + rand() * 21;
      sparkleAlphas[i] = 0;

      sparkleData.push({
        startX: sx,
        startY: sy,
        startZ: sz,
        delay: 0.26 + rand() * 0.62,
        lifetime: 2.2 + rand() * 1.2,
        riseSpeed: 0.45 + rand() * 0.34,
        curlAmp: 0.12 + rand() * 0.18,
        curlFreq: 1.15 + rand() * 1.1,
        curlPhase: rand() * Math.PI * 2,
        twinkleSpeed: 3.0 + rand() * 3.4,
        twinklePhase: rand() * Math.PI * 2,
      });
    }

    const sparkleGeo = trackGeo(new THREE.BufferGeometry());
    sparkleGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(sparklePositions, 3)
    );
    sparkleGeo.setAttribute(
      'aColor',
      new THREE.BufferAttribute(sparkleColors, 3)
    );
    sparkleGeo.setAttribute('aSize', new THREE.BufferAttribute(sparkleSizes, 1));
    sparkleGeo.setAttribute(
      'aAlpha',
      new THREE.BufferAttribute(sparkleAlphas, 1)
    );

    const sparkleSpriteTex = trackTex(createSparkleSpriteTexture());
    const sparkleMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: sparkleSpriteTex },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        },
        vertexShader: `
          attribute float aSize;
          attribute float aAlpha;
          attribute vec3 aColor;
          varying float vAlpha;
          varying vec3 vColor;
          uniform float uPixelRatio;

          void main() {
            vAlpha = aAlpha;
            vColor = aColor;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * uPixelRatio * (5.2 / max(1.0, -mvPosition.z));
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          uniform sampler2D uMap;
          varying float vAlpha;
          varying vec3 vColor;

          void main() {
            if (vAlpha <= 0.002) discard;
            vec4 tex = texture2D(uMap, gl_PointCoord);
            gl_FragColor = vec4(vColor * tex.rgb, tex.a * vAlpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );

    const cavitySparkles = new THREE.Points(sparkleGeo, sparkleMat);
    cavitySparkles.visible = false;
    cavitySparkles.frustumCulled = false;
    baseGroup.add(cavitySparkles);

    /* ------------------------------------------------------------------------
       RESIZE, POINTER PARALLAX, RAYCASTING & KEYBOARD EVENTS
       ------------------------------------------------------------------------ */
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    const pointerDownPos = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    const ndcPointer = new THREE.Vector2();

    const updateSize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const aspect = w / h;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      sparkleMat.uniforms.uPixelRatio.value = dpr;

      camera.aspect = aspect;
      if (aspect < 1.0) {
        camera.fov = 38;
        cameraBasePos.set(0, 3.35, 6.85 / Math.max(0.72, aspect));
        cameraLookAt.set(0, 0.72, 0);
      } else {
        camera.fov = 36;
        cameraBasePos.set(0, 3.08, 6.75);
        cameraLookAt.set(0, 0.72, 0);
      }
      camera.updateProjectionMatrix();
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    window.addEventListener('resize', updateSize);

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotionRef.current) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerTarget.x = Math.max(-1, Math.min(1, nx));
      pointerTarget.y = Math.max(-1, Math.min(1, ny));
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos.x = e.clientX;
      pointerDownPos.y = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isOpeningRef.current) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 12) return;

      const rect = canvas.getBoundingClientRect();
      ndcPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndcPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(ndcPointer, camera);
      const hits = raycaster.intersectObject(giftRoot, true);
      if (hits.length > 0) {
        onBoxClickRef.current();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isOpeningRef.current && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onBoxClickRef.current();
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('keydown', onKeyDown);

    /* ------------------------------------------------------------------------
       ANIMATION LOOP & OPENING CHOREOGRAPHY
       ------------------------------------------------------------------------ */
    const clock = new THREE.Clock();
    let openStartTime: number | null = null;
    let exitSent = false;
    let completionSent = false;
    let rafId = 0;

    const updateOpeningEffects = (elapsed: number, t: number) => {
      if (reducedMotionRef.current) {
        const rmFade = easeOutGentle(segmentProgress(t, 0.0, 0.32));
        rimGlowGroup.visible = rmFade > 0.005;
        rimGlowLayers.forEach((layer) => {
          layer.mesh.material.opacity = layer.peakOpacity * rmFade;
        });
        innerGlowLight.intensity = 2.4 * rmFade;
        cavitySparkles.visible = false;
        return;
      }

      // 1. Soft Volumetric Rim Glow
      const glowRise = easeOutGentle(segmentProgress(t, 0.24, 0.92));
      const glowTaper = easeInOutEditorial(segmentProgress(t, 1.08, 2.2));

      rimGlowGroup.visible = glowRise > 0.005;
      rimGlowGroup.scale.set(
        0.92 + 0.08 * glowRise,
        0.76 + 0.24 * glowRise,
        0.92 + 0.08 * glowRise
      );

      rimGlowLayers.forEach((layer) => {
        const currentTarget = THREE.MathUtils.lerp(
          layer.peakOpacity,
          layer.settledOpacity,
          glowTaper
        );
        layer.mesh.material.opacity = currentTarget * glowRise;
      });

      // 2. Interior Candlelight Swell
      const lightRise = easeOutGentle(segmentProgress(t, 0.26, 0.98));
      const lightTaper = easeInOutEditorial(segmentProgress(t, 1.1, 2.1));
      const lightTarget = THREE.MathUtils.lerp(3.6, 2.2, lightTaper);
      innerGlowLight.intensity = lightTarget * lightRise;

      // 3. 42 Rising Gold, Ivory, and Soft Rose Cavity Sparkles
      if (t < 0.24) {
        cavitySparkles.visible = false;
        return;
      }

      const posAttr = cavitySparkles.geometry.attributes
        .position as THREE.BufferAttribute;
      const alphaAttr = cavitySparkles.geometry.attributes
        .aAlpha as THREE.BufferAttribute;
      let anyActive = false;

      for (let i = 0; i < sparkleData.length; i++) {
        const s = sparkleData[i];
        const age = t - s.delay;

        if (age <= 0 || age >= s.lifetime) {
          alphaAttr.setX(i, 0);
          continue;
        }

        anyActive = true;
        const norm = age / s.lifetime;

        const easeRise = 1 - Math.pow(1 - norm, 1.55);
        const y = s.startY + easeRise * (s.riseSpeed * s.lifetime);
        const x =
          s.startX +
          Math.sin(age * s.curlFreq + s.curlPhase) *
            s.curlAmp *
            (0.35 + norm * 0.65);
        const z =
          s.startZ +
          Math.cos(age * s.curlFreq * 0.82 + s.curlPhase) *
            s.curlAmp *
            (0.35 + norm * 0.65);
        posAttr.setXYZ(i, x, y, z);

        const fadeIn = Math.min(1, norm / 0.18);
        const fadeOut = norm > 0.55 ? 1 - (norm - 0.55) / 0.45 : 1;
        const envelope = fadeIn * (fadeOut * fadeOut);
        const twinkle =
          0.15 +
          0.4 * (0.5 + 0.5 * Math.sin(elapsed * s.twinkleSpeed + s.twinklePhase));

        alphaAttr.setX(i, twinkle * envelope);
      }

      cavitySparkles.visible = anyActive;
      posAttr.needsUpdate = true;
      alphaAttr.needsUpdate = true;
    };

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.05;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.05;

      const parallaxX = reducedMotionRef.current ? 0 : pointerCurrent.x * 0.42;
      const parallaxY = reducedMotionRef.current ? 0 : -pointerCurrent.y * 0.24;

      camera.position.x = cameraBasePos.x + parallaxX;
      camera.position.y = cameraBasePos.y + parallaxY;
      camera.position.z = cameraBasePos.z;
      camera.lookAt(cameraLookAt);

      if (isOpeningRef.current) {
        if (openStartTime === null) {
          openStartTime = elapsed;
          exitSent = false;
          completionSent = false;
        }
        const t = elapsed - openStartTime;

        if (!reducedMotionRef.current) {
          giftRoot.position.y = THREE.MathUtils.lerp(giftRoot.position.y, 0, 0.08);

          // Phase 1 (0.00s to 0.48s): Bow & Gold Monogram Seal loosen and fade
          const p1 = easeInOutEditorial(segmentProgress(t, 0.0, 0.48));
          bowGroup.position.y = bowRestPos.y + p1 * 0.52;
          bowGroup.position.z = p1 * -0.18;
          bowGroup.rotation.x = -p1 * 0.24;
          const bowScale = 1 + p1 * 0.14;
          bowGroup.scale.set(bowScale, bowScale, bowScale);

          const bowOpacity = 1 - easeOutGentle(segmentProgress(t, 0.12, 0.46));
          bowRibbonMat.opacity = bowOpacity;
          sealSideMat.opacity = bowOpacity;
          sealTopMat.opacity = bowOpacity;
          bowGroup.visible = bowOpacity > 0.01;

          // Phase 2 (0.26s to 1.05s): Fitted Velvet Lid lifts upward and tilts back
          const p2 = easeOutExpoSoft(segmentProgress(t, 0.26, 1.05));
          lidGroup.position.y = lidRestPos.y + p2 * 3.85;
          lidGroup.position.z = -p2 * 1.65;
          lidGroup.rotation.x = -p2 * 0.58;
          lidGroup.rotation.z = p2 * 0.08;

          const lidOpacity = 1 - easeOutGentle(segmentProgress(t, 0.66, 1.05));
          lidVelvetMat.opacity = lidOpacity;
          lidLiningMat.opacity = lidOpacity;
          lidRibbonMat.opacity = lidOpacity;
          lidGroup.visible = lidOpacity > 0.01;

          // Gentle base settle + final 350ms soft downward recession before card rises
          const settle = easeOutExpoSoft(segmentProgress(t, 0.48, 1.15));
          const exitSink = easeInOutEditorial(segmentProgress(t, 1.01, 1.36));
          baseGroup.position.y = -settle * 0.18 - exitSink * 0.26;
          giftRoot.rotation.y = THREE.MathUtils.lerp(-0.46, -0.14, settle);
        }

        updateOpeningEffects(elapsed, t);

        const exitStartTime = reducedMotionRef.current ? 0.01 : 1.01;
        const handoffTime = reducedMotionRef.current ? 0.26 : 1.36;

        if (!exitSent && t >= exitStartTime) {
          exitSent = true;
          onExitStartRef.current?.();
        }

        if (!completionSent && t >= handoffTime) {
          completionSent = true;
          onOpeningCompleteRef.current();
        }
      } else {
        openStartTime = null;
        exitSent = false;
        completionSent = false;
        if (!reducedMotionRef.current) {
          giftRoot.position.y = Math.sin(elapsed * 1.15) * 0.038;
          giftRoot.rotation.y = -0.46 + Math.sin(elapsed * 0.65) * 0.028;
        }
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('keydown', onKeyDown);

      trackedGeometries.forEach((g) => g.dispose());
      trackedMaterials.forEach((m) => m.dispose());
      trackedTextures.forEach((t) => t.dispose());
      envRT.dispose();
      renderer.dispose();
    };
  }, [monogramInitial, webglUnavailable]);

  if (webglUnavailable) {
    return (
      <button
        type="button"
        onClick={onBoxClick}
        disabled={isOpening}
        aria-label={`Keepsake gift box for ${recipientName}. Activate to open your gift.`}
        className="relative w-full max-w-[300px] aspect-[4/3.2] rounded-[20px] bg-gradient-to-b from-[#4A1728] to-[#28141D] border border-[#C49A59]/55 shadow-2xl flex items-center justify-center cursor-pointer transition-transform duration-300 hover:scale-[1.02]"
      >
        <div className="w-16 h-16 rounded-full flex items-center justify-center border border-[#C49A59]/60 bg-[#C49A59] text-[#28141D] font-editorial font-bold text-2xl shadow-lg">
          {(monogramInitial || 'L').trim().charAt(0).toUpperCase() || 'L'}
        </div>
      </button>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full flex items-center justify-center select-none ${
        isCompactFrame
          ? 'max-w-[300px] h-[230px]'
          : 'max-w-[360px] sm:max-w-[400px] h-[270px] sm:h-[320px]'
      }`}
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="button"
        aria-label={`A deep burgundy velvet gift box tied with a gold ribbon for ${recipientName}. Press Enter or Space to open your gift.`}
        className={`w-full h-full block outline-none touch-manipulation focus-visible:outline-2 focus-visible:outline-[#C49A59] rounded-2xl ${
          isOpening ? 'cursor-default' : 'cursor-pointer'
        }`}
      />
    </div>
  );
};
