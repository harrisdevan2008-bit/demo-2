import { useCallback, useEffect, useRef, useState } from 'react';

export const PROFILE_IMAGE = 'formal profile.jpeg';

interface Particle {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  cx: number;
  cy: number;
  dx: number;
  dy: number;
  dcx: number;
  dcy: number;
  dissolveDelay: number;
  dissolveSpan: number;
  color: string;
  alpha: number;
  size: number;
  delay: number;
  duration: number;
}

interface CanvasMetrics {
  dpr: number;
  canvasW: number;
  canvasH: number;
}

interface ParticlePortraitProps {
  src?: string;
  alt?: string;
  active: boolean;
  onImageReady?: (loaded: boolean) => void;
  className?: string;
}

type LoadStatus = 'loading' | 'loaded' | 'error';
type AnimationPhase = 'idle' | 'forming' | 'revealed';

function resolveImagePath(path: string): string {
  if (
    path.startsWith('/') ||
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:')
  ) {
    return encodeURI(path);
  }
  return encodeURI(`/${path}`);
}

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function ParticlePortrait({
  src = PROFILE_IMAGE,
  alt = 'Portrait of Harris Devan G J',
  active,
  onImageReady,
  className = '',
}: ParticlePortraitProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageElRef = useRef<HTMLImageElement | null>(null);
  const captionTextRef = useRef<HTMLSpanElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const metricsRef = useRef<CanvasMetrics | null>(null);
  const entranceDoneRef = useRef<boolean>(false);
  const isDissolvingRef = useRef<boolean>(false);
  const targetDissolveRef = useRef<number>(0);
  const currentDissolveRef = useRef<number>(0);

  const [status, setStatus] = useState<LoadStatus>('loading');
  const [phase, setPhase] = useState<AnimationPhase>('idle');
  const [aspectRatio, setAspectRatio] = useState<number>(3 / 4);
  const [formationSeed, setFormationSeed] = useState<number>(0);
  const [isDissolving, setIsDissolving] = useState<boolean>(false);

  const resolvedSrc = resolveImagePath(src);

  // 1. Fully preload the portrait image before particle sampling or formation begins
  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setPhase('idle');
    entranceDoneRef.current = false;
    loadedImageRef.current = null;

    const img = new Image();
    img.decoding = 'async';

    img.onload = () => {
      if (cancelled) return;
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        loadedImageRef.current = img;
        setAspectRatio(img.naturalWidth / img.naturalHeight);
        setStatus('loaded');
        onImageReady?.(true);
      } else {
        setStatus('error');
        onImageReady?.(false);
      }
    };

    img.onerror = () => {
      if (cancelled) return;
      setStatus('error');
      onImageReady?.(false);
    };

    img.src = resolvedSrc;

    return () => {
      cancelled = true;
    };
  }, [resolvedSrc, onImageReady]);

  // 2. Build particle field sampled directly from the unchanged original image pixels
  const startFormation = useCallback(() => {
    const img = loadedImageRef.current;
    const hostEl = hostRef.current;
    const frameEl = frameRef.current;
    const canvas = canvasRef.current;

    if (!img || !hostEl || !frameEl || !canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      entranceDoneRef.current = true;
      setPhase('revealed');
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    entranceDoneRef.current = false;
    targetDissolveRef.current = 0;
    currentDissolveRef.current = 0;
    setIsDissolving(false);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const hostRect = hostEl.getBoundingClientRect();
    const frameRect = frameEl.getBoundingClientRect();

    if (frameRect.width === 0 || frameRect.height === 0) return;

    // Expand canvas across the full visible viewport around the portrait so particles start from all directions
    const padLeft = Math.max(hostRect.left, 160);
    const padRight = Math.max(viewportW - hostRect.right, 160);
    const padTop = Math.max(hostRect.top, 120);
    const padBottom = Math.max(viewportH - hostRect.bottom, 140);

    const canvasW = hostRect.width + padLeft + padRight;
    const canvasH = hostRect.height + padTop + padBottom;

    canvas.style.left = `${-padLeft}px`;
    canvas.style.top = `${-padTop}px`;
    canvas.style.width = `${canvasW}px`;
    canvas.style.height = `${canvasH}px`;
    canvas.width = Math.round(canvasW * dpr);
    canvas.height = Math.round(canvasH * dpr);

    metricsRef.current = { dpr, canvasW, canvasH };

    const targetOriginX = frameRect.left - hostRect.left + padLeft;
    const targetOriginY = frameRect.top - hostRect.top + padTop;
    const targetW = frameRect.width;
    const targetH = frameRect.height;

    // Sample offscreen grid matching exact portrait proportions (~1,950 mobile / ~3,600 desktop particles)
    const isCompact = viewportW < 768;
    const sampleCols = isCompact ? 38 : 52;
    const sampleRows = Math.round(sampleCols / (img.naturalWidth / img.naturalHeight));

    const offscreen = document.createElement('canvas');
    offscreen.width = sampleCols;
    offscreen.height = sampleRows;
    const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
    if (!offCtx) {
      entranceDoneRef.current = true;
      setPhase('revealed');
      return;
    }

    offCtx.drawImage(img, 0, 0, sampleCols, sampleRows);
    const pixelData = offCtx.getImageData(0, 0, sampleCols, sampleRows).data;

    const particles: Particle[] = [];
    const cellW = targetW / sampleCols;
    const cellH = targetH / sampleRows;
    const centerX = targetOriginX + targetW * 0.5;
    const centerY = targetOriginY + targetH * 0.42;
    const maxDist = Math.hypot(targetW * 0.5, targetH * 0.5);

    const minX = 20;
    const maxX = canvasW - 20;
    const minY = 20;
    const maxY = canvasH - 20;

    for (let row = 0; row < sampleRows; row++) {
      for (let col = 0; col < sampleCols; col++) {
        const idx = (row * sampleCols + col) * 4;
        const r = pixelData[idx];
        const g = pixelData[idx + 1];
        const b = pixelData[idx + 2];
        const a = pixelData[idx + 3];

        if (a < 20) continue;

        const tx = targetOriginX + (col + 0.5) * cellW;
        const ty = targetOriginY + (row + 0.5) * cellH;

        // Scatter starting coordinates across all 360° directions within the visible viewport
        const angle = Math.random() * Math.PI * 2;
        const radialSpread =
          Math.max(viewportW, viewportH) * (0.22 + Math.random() * 0.52);
        const rawSx = centerX + Math.cos(angle) * radialSpread;
        const rawSy = centerY + Math.sin(angle) * radialSpread;
        const sx = Math.max(minX, Math.min(maxX, rawSx));
        const sy = Math.max(minY, Math.min(maxY, rawSy));

        // Mid-flight Bezier control point for organic orbital convergence
        const perpAngle = angle + (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.45);
        const midRadius = radialSpread * (0.24 + Math.random() * 0.24);
        const cx = centerX + Math.cos(perpAngle) * midRadius;
        const cy = centerY + Math.sin(perpAngle) * midRadius;

        // Reverse-dissolution scatter vector: radiates outward with slight upward drift & curl
        const outAngle = Math.atan2(ty - centerY, tx - centerX) + (Math.random() - 0.5) * 0.95;
        const outDist = Math.max(viewportW, viewportH) * (0.24 + Math.random() * 0.42);
        const dx = Math.max(minX, Math.min(maxX, tx + Math.cos(outAngle) * outDist));
        const dy = Math.max(
          minY,
          Math.min(maxY, ty + Math.sin(outAngle) * outDist - 40 - Math.random() * 90)
        );
        const swirlAngle = outAngle + (Math.random() > 0.5 ? 0.45 : -0.45);
        const dcx = tx + Math.cos(swirlAngle) * (outDist * 0.42);
        const dcy = ty + Math.sin(swirlAngle) * (outDist * 0.42) - 25;

        const distNorm = Math.min(1, Math.hypot(tx - centerX, ty - centerY) / maxDist);
        const delay = distNorm * 0.2 + Math.random() * 0.25;
        const duration = 1.55 + Math.random() * 0.7;

        // Outer edges peel off first during scroll-dissolve while facial core holds slightly longer
        const dissolveDelay = (1 - distNorm) * 0.24 + Math.random() * 0.16;
        const dissolveSpan = 0.54 + Math.random() * 0.18;

        const size = Math.max(1.8, Math.min(cellW, cellH) * 0.62);

        particles.push({
          sx,
          sy,
          tx,
          ty,
          cx,
          cy,
          dx,
          dy,
          dcx,
          dcy,
          dissolveDelay,
          dissolveSpan,
          color: `rgb(${r},${g},${b})`,
          alpha: a / 255,
          size,
          delay,
          duration,
        });
      }
    }

    particlesRef.current = particles;
    setPhase('forming');

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      entranceDoneRef.current = true;
      setPhase('revealed');
      return;
    }

    let startTime: number | null = null;
    let revealTriggered = false;
    const totalAssemblyEnd = 2.35;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = (now - startTime) / 1000;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);

      let settledCount = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const rawT = (elapsed - p.delay) / p.duration;

        ctx.fillStyle = p.color;

        if (rawT <= 0) {
          ctx.globalAlpha = 0.35;
          ctx.fillRect(p.sx - 1, p.sy - 1, 2, 2);
          continue;
        }

        const clampedT = Math.min(1, rawT);
        if (clampedT >= 1) settledCount++;

        const e = easeOutExpo(clampedT);
        const inv = 1 - e;

        const x = inv * inv * p.sx + 2 * inv * e * p.cx + e * e * p.tx;
        const y = inv * inv * p.sy + 2 * inv * e * p.cy + e * e * p.ty;

        ctx.globalAlpha = (0.4 + 0.6 * easeInOutCubic(Math.min(1, clampedT * 1.4))) * p.alpha;
        const radius = p.size * (0.55 + 0.45 * e);

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      if (!revealTriggered && (elapsed >= totalAssemblyEnd || settledCount === particles.length)) {
        revealTriggered = true;
        setPhase('revealed');
      }

      if (elapsed < totalAssemblyEnd + 0.6) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvasW, canvasH);
        rafRef.current = null;
        entranceDoneRef.current = true;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (active && status === 'loaded') {
      startFormation();
    }
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [active, status, formationSeed, startFormation]);

  // 3. Scroll-Triggered Reverse Particle Dissolution & Smooth Upward Reconstruction
  useEffect(() => {
    if (!active || status !== 'loaded') return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const renderScrollDissolve = (progress: number) => {
      const canvas = canvasRef.current;
      const metrics = metricsRef.current;
      const particles = particlesRef.current;
      const imgEl = imageElRef.current;
      const frameEl = frameRef.current;

      if (!canvas || !metrics || particles.length === 0) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { dpr, canvasW, canvasH } = metrics;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);

      if (progress <= 0.002) {
        if (imgEl) {
          imgEl.style.opacity = '';
          imgEl.style.transition = '';
        }
        if (frameEl) {
          frameEl.style.borderColor = '';
          frameEl.style.backgroundColor = '';
        }
        if (captionTextRef.current) {
          captionTextRef.current.textContent = 'PORTRAIT // ORIGINAL FRAME';
        }
        if (isDissolvingRef.current) {
          isDissolvingRef.current = false;
          setIsDissolving(false);
        }
        return;
      }

      if (!isDissolvingRef.current) {
        isDissolvingRef.current = true;
        setIsDissolving(true);
      }

      // Hand off cleanly from sharp original photo to the full particle mosaic in the first 16% of scroll
      if (imgEl) {
        imgEl.style.transition = 'none';
        const imgOpacity = Math.max(0, 1 - progress / 0.16);
        imgEl.style.opacity = imgOpacity.toFixed(3);
      }

      // Soften the portrait frame container as the photograph dissolves into free space
      if (frameEl) {
        const frameVis = Math.max(0, 1 - progress * 1.15);
        frameEl.style.borderColor = `rgba(255, 255, 255, ${(0.12 * frameVis).toFixed(3)})`;
        frameEl.style.backgroundColor = `rgba(5, 5, 5, ${frameVis.toFixed(3)})`;
      }

      if (captionTextRef.current) {
        if (progress >= 0.96) {
          captionTextRef.current.textContent = 'PORTRAIT DISSOLVED';
        } else if (targetDissolveRef.current < currentDissolveRef.current) {
          captionTextRef.current.textContent = 'RECONSTRUCTING PORTRAIT';
        } else {
          captionTextRef.current.textContent = 'DISSOLVING PARTICLES';
        }
      }

      if (progress >= 0.995) {
        return;
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const localT = Math.max(
          0,
          Math.min(1, (progress - p.dissolveDelay) / p.dissolveSpan)
        );
        const e = easeInOutQuad(localT);
        const inv = 1 - e;

        // Quadratic Bezier outward from exact portrait pixel (tx, ty) -> swirl -> scattered (dx, dy)
        const x = inv * inv * p.tx + 2 * inv * e * p.dcx + e * e * p.dx;
        const y = inv * inv * p.ty + 2 * inv * e * p.dcy + e * e * p.dy;

        const fadeOut = Math.max(0, 1 - Math.pow(localT, 1.35));
        const radius = p.size * (1 - 0.55 * e);

        if (fadeOut <= 0.01 || radius <= 0.2) continue;

        ctx.fillStyle = p.color;
        ctx.globalAlpha = fadeOut * p.alpha;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    const stepSmoothScroll = () => {
      const target = targetDissolveRef.current;
      const current = currentDissolveRef.current;
      const diff = target - current;

      if (Math.abs(diff) < 0.006) {
        currentDissolveRef.current = target;
        renderScrollDissolve(target);
        scrollRafRef.current = null;
        return;
      }

      currentDissolveRef.current = current + diff * 0.22;
      renderScrollDissolve(currentDissolveRef.current);
      scrollRafRef.current = requestAnimationFrame(stepSmoothScroll);
    };

    const computeScrollProgress = () => {
      if (!entranceDoneRef.current) return;
      const frameEl = frameRef.current;
      if (!frameEl) return;

      const frameRect = frameEl.getBoundingClientRect();
      if (frameRect.height === 0) return;

      const restTop = frameRect.top + window.scrollY;
      const startScroll = Math.max(20, restTop - window.innerHeight * 0.28);
      const endScroll = restTop + frameRect.height * 0.72;
      const span = Math.max(240, endScroll - startScroll);

      const nextTarget = Math.max(0, Math.min(1, (window.scrollY - startScroll) / span));
      targetDissolveRef.current = nextTarget;

      if (scrollRafRef.current === null) {
        scrollRafRef.current = requestAnimationFrame(stepSmoothScroll);
      }
    };

    window.addEventListener('scroll', computeScrollProgress, { passive: true });
    window.addEventListener('resize', computeScrollProgress, { passive: true });

    return () => {
      window.removeEventListener('scroll', computeScrollProgress);
      window.removeEventListener('resize', computeScrollProgress);
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
    };
  }, [active, status, formationSeed]);

  const handleReplay = () => {
    if (status !== 'loaded') return;
    if (scrollRafRef.current !== null) {
      cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = null;
    }
    if (imageElRef.current) {
      imageElRef.current.style.opacity = '';
      imageElRef.current.style.transition = '';
    }
    if (frameRef.current) {
      frameRef.current.style.borderColor = '';
      frameRef.current.style.backgroundColor = '';
    }
    isDissolvingRef.current = false;
    setIsDissolving(false);
    setPhase('idle');
    setFormationSeed((prev) => prev + 1);
  };

  return (
    <div ref={hostRef} className={`portrait-host ${className}`}>
      <div
        ref={frameRef}
        className="portrait-frame"
        style={{ aspectRatio: `${aspectRatio}` }}
        aria-label={alt}
      >
        {/* Crisp, unaltered original portrait revealed once particles settle */}
        {status === 'loaded' && (
          <img
            ref={imageElRef}
            src={resolvedSrc}
            alt={alt}
            loading="eager"
            decoding="async"
            className={`portrait-image ${phase === 'revealed' ? 'portrait-image--visible' : ''} ${
              isDissolving ? 'portrait-image--dissolving' : ''
            }`}
          />
        )}

        {/* Loading state while the photo is preloaded prior to particle formation */}
        {status === 'loading' && (
          <div className="portrait-placeholder" role="status" aria-live="polite">
            <span className="portrait-placeholder__code">PRELOADING PORTRAIT</span>
            <span className="portrait-placeholder__hint">{PROFILE_IMAGE}</span>
          </div>
        )}

        {/* Clean fallback placeholder if image fails to load */}
        {status === 'error' && (
          <div className="portrait-placeholder" role="img" aria-label="Portrait placeholder">
            <span className="portrait-placeholder__code">PORTRAIT PLACEHOLDER</span>
            <span className="portrait-placeholder__title">Harris Devan G J</span>
            <span className="portrait-placeholder__hint">
              Place image at public/{PROFILE_IMAGE}
            </span>
          </div>
        )}

        <span
          className={`portrait-corner portrait-corner--tl ${
            isDissolving ? 'portrait-corner--hidden' : ''
          }`}
          aria-hidden="true"
        />
        <span
          className={`portrait-corner portrait-corner--br ${
            isDissolving ? 'portrait-corner--hidden' : ''
          }`}
          aria-hidden="true"
        />
      </div>

      {/* Full-hero overflow Canvas for 360-degree particle convergence & scroll dissolution */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`portrait-canvas ${
          phase === 'revealed' && !isDissolving ? 'portrait-canvas--fade' : ''
        } ${isDissolving ? 'portrait-canvas--instant' : ''}`}
      />

      {status === 'loaded' && (
        <div className="portrait-caption-bar">
          <span ref={captionTextRef} className="eyebrow">
            {phase === 'forming'
              ? 'ASSEMBLING PORTRAIT PARTICLES'
              : phase === 'revealed'
                ? 'PORTRAIT // ORIGINAL FRAME'
                : 'READY'}
          </span>
          {phase === 'revealed' && (
            <button
              type="button"
              onClick={handleReplay}
              className="portrait-replay-btn"
              aria-label="Replay particle portrait formation"
            >
              Replay Particles
            </button>
          )}
        </div>
      )}
    </div>
  );
}
