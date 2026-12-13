import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface OpeningSequenceProps {
  onComplete: () => void;
}

const TARGET_WORD = 'PORTFOLIO';
const SCRAMBLE_GLYPHS = 'ABCDEFGHJKLNOPQRSTUVXYZ0123456789';

export function OpeningSequence({ onComplete }: OpeningSequenceProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const bangRef = useRef<HTMLSpanElement | null>(null);
  const shocklineRef = useRef<HTMLSpanElement | null>(null);
  const wordStageRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef(false);

  const [displayChars, setDisplayChars] = useState<string[]>(() => TARGET_WORD.split(''));
  const [glitchActive, setGlitchActive] = useState(false);

  const finishSequence = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      const timer = window.setTimeout(finishSequence, 200);
      return () => window.clearTimeout(timer);
    }

    const overlay = overlayRef.current;
    const bang = bangRef.current;
    const shockline = shocklineRef.current;
    const wordStage = wordStageRef.current;
    const wordmark = wordmarkRef.current;
    const maskCanvas = maskCanvasRef.current;

    if (!overlay || !bang || !shockline || !wordStage || !wordmark || !maskCanvas) {
      finishSequence();
      return;
    }

    let maskRaf: number | null = null;
    let scrambleInterval: number | null = null;
    let isUnmounted = false;

    const startMaskAnimation = () => {
      if (isUnmounted) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = maskCanvas.offsetWidth || wordmark.offsetWidth;
      const h = maskCanvas.offsetHeight || wordmark.offsetHeight;
      if (w === 0 || h === 0) return;

      maskCanvas.width = Math.round(w * dpr);
      maskCanvas.height = Math.round(h * dpr);

      const ctx = maskCanvas.getContext('2d');
      if (!ctx) return;

      let t0: number | null = null;

      const drawAbstractCinemaVisual = (now: number) => {
        if (isUnmounted) return;
        if (t0 === null) t0 = now;
        const elapsed = (now - t0) / 1000;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // Deep charcoal/obsidian base so letters remain high-contrast monochrome inside the mask
        ctx.fillStyle = '#121216';
        ctx.fillRect(0, 0, w, h);

        // Sweeping anamorphic silver-white light curtains
        for (let b = 0; b < 5; b++) {
          const speed = 0.85 + b * 0.32;
          const phase = elapsed * speed + b * 1.25;
          const beamX = ((Math.sin(phase) * 0.52 + 0.5) * 1.3 - 0.15) * w;
          const beamWidth = w * (0.18 + (b % 2) * 0.09);
          const grad = ctx.createLinearGradient(beamX - beamWidth, 0, beamX + beamWidth, h);
          grad.addColorStop(0, 'rgba(255,255,255,0)');
          grad.addColorStop(0.45, b % 2 === 0 ? 'rgba(255,255,255,0.95)' : 'rgba(180,185,196,0.72)');
          grad.addColorStop(0.55, 'rgba(255,255,255,1)');
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }

        // Flowing caustic interference wave ribbons
        ctx.lineWidth = Math.max(2, h * 0.032);
        for (let wave = 0; wave < 5; wave++) {
          ctx.beginPath();
          const amp = h * (0.16 + wave * 0.04);
          const freq = 0.011 + wave * 0.004;
          const yBase = h * (0.22 + wave * 0.15);
          for (let x = 0; x <= w; x += 6) {
            const y =
              yBase +
              Math.sin(x * freq + elapsed * (2.4 + wave * 0.5) + wave) * amp +
              Math.cos(x * freq * 0.55 - elapsed * 1.6) * (amp * 0.38);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            wave % 2 === 0 ? 'rgba(255,255,255,0.62)' : 'rgba(161,161,170,0.45)';
          ctx.stroke();
        }

        // Moving anamorphic core flare sweeping across the wordmark
        const sweepX = ((elapsed * 1.25) % 1.5 - 0.25) * w;
        const flare = ctx.createRadialGradient(sweepX, h * 0.5, 2, sweepX, h * 0.5, w * 0.35);
        flare.addColorStop(0, 'rgba(255,255,255,1)');
        flare.addColorStop(0.35, 'rgba(228,228,231,0.45)');
        flare.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = flare;
        ctx.fillRect(0, 0, w, h);

        maskRaf = requestAnimationFrame(drawAbstractCinemaVisual);
      };

      maskRaf = requestAnimationFrame(drawAbstractCinemaVisual);
    };

    const letters = letterRefs.current.filter((el): el is HTMLSpanElement => el !== null);

    // Wrap entire sequence in gsap.context so React StrictMode cleanup reverts cleanly
    const ctx = gsap.context(() => {
      // Reset React state at start of timeline
      setDisplayChars(TARGET_WORD.split(''));
      setGlitchActive(false);

      // Initial hidden states before Step 1
      gsap.set(overlay, { opacity: 1 });
      gsap.set(bang, { y: '-72vh', opacity: 0, rotation: 0, scaleX: 1, scaleY: 1, x: 0 });
      gsap.set(shockline, { scaleX: 0, opacity: 0 });
      gsap.set(wordStage, { scale: 1.08 });
      gsap.set(maskCanvas, { opacity: 0 });
      gsap.set(letters, {
        opacity: 0,
        y: (i: number) => (i % 2 === 0 ? -42 : 42),
        scale: 0.92,
      });

      const tl = gsap.timeline({
        onComplete: () => {
          finishSequence();
        },
      });

      // STEP 1: Pure black screen for 1.0 second
      tl.to({}, { duration: 1.0 });

      // STEP 2 & 3: Exclamation mark falls from above with realistic gravity and impact
      tl.set(bang, { opacity: 1 })
        .to(bang, {
          y: 0,
          duration: 0.56,
          ease: 'power4.in',
        })
        // Impact squash & baseline shock hairline
        .to(bang, {
          scaleY: 0.84,
          scaleX: 1.12,
          duration: 0.07,
          ease: 'power2.out',
        })
        .to(
          shockline,
          {
            scaleX: 1,
            opacity: 0.65,
            duration: 0.24,
            ease: 'power3.out',
          },
          '<'
        )
        .to(shockline, {
          opacity: 0,
          duration: 0.28,
          ease: 'power2.out',
        });

      // STEP 4: Slight bounce and leftward tilt
      tl.to(
        bang,
        {
          y: -28,
          scaleY: 1.04,
          scaleX: 0.97,
          rotation: -11,
          duration: 0.16,
          ease: 'power2.out',
        },
        '-=0.32'
      ).to(bang, {
        y: 0,
        scaleY: 1,
        scaleX: 1,
        rotation: -11,
        duration: 0.2,
        ease: 'bounce.out',
      });

      // Brief beat on tilted `!` before letter assembly
      tl.to({}, { duration: 0.18 });

      // STEP 5: Individual letter assembly (`P O R T F O L I O` letters assemble into place)
      tl.to(bang, {
        x: '2.2em',
        rotation: 0,
        opacity: 0,
        duration: 0.36,
        ease: 'power3.inOut',
      }).to(
        letters,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.45,
          stagger: { each: 0.045, from: 'center' },
          ease: 'power3.out',
        },
        '-=0.22'
      );

      // STEP 6: Random alphabet flickering and controlled glitch effects
      tl.call(() => {
        if (isUnmounted) return;
        setGlitchActive(true);
        const startMs = performance.now();
        const totalScrambleMs = 700;

        scrambleInterval = window.setInterval(() => {
          const elapsed = performance.now() - startMs;
          const progress = Math.min(1, elapsed / totalScrambleMs);
          const lockedCount = Math.floor(progress * TARGET_WORD.length);

          const nextChars = TARGET_WORD.split('').map((targetChar, idx) => {
            if (idx < lockedCount) return targetChar;
            return SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
          });

          setDisplayChars(nextChars);

          if (progress >= 1) {
            if (scrambleInterval !== null) {
              window.clearInterval(scrambleInterval);
              scrambleInterval = null;
            }
            setDisplayChars(TARGET_WORD.split(''));
            setGlitchActive(false);
          }
        }, 42);
      }).to(letters, {
        x: (i: number) => (i % 2 === 0 ? 3 : -3),
        duration: 0.07,
        repeat: 9,
        yoyo: true,
        ease: 'steps(1)',
        clearProps: 'x',
      });

      // STEP 7: Final solid white PORTFOLIO typography reveal on pure black
      tl.call(() => {
        if (scrambleInterval !== null) {
          window.clearInterval(scrambleInterval);
          scrambleInterval = null;
        }
        setDisplayChars(TARGET_WORD.split(''));
        setGlitchActive(false);
      }).to({}, { duration: 0.45 });

      // STEP 8: Zoom-out — ONLY during zoom-out, reveal abstract cinematic visual inside the letter shapes
      // Because .opening-wordmark has solid #000000 background and #FFFFFF letters, mix-blend-mode: multiply
      // masks the live canvas visual strictly inside the letter shapes with zero font/position mismatch.
      tl.call(() => {
        startMaskAnimation();
      })
        .to(
          maskCanvas,
          {
            opacity: 1,
            duration: 0.35,
            ease: 'power2.inOut',
          },
          'zoomOut'
        )
        .to(
          wordStage,
          {
            scale: 0.72,
            duration: 1.15,
            ease: 'power3.inOut',
          },
          'zoomOut'
        );

      // STEP 9: Smooth transition into the hero section
      tl.to(overlay, {
        opacity: 0,
        duration: 0.65,
        ease: 'power2.inOut',
      });
    }, overlayRef);

    return () => {
      isUnmounted = true;
      ctx.revert();
      if (maskRaf !== null) cancelAnimationFrame(maskRaf);
      if (scrambleInterval !== null) window.clearInterval(scrambleInterval);
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      className="opening-overlay"
      role="dialog"
      aria-label="Portfolio opening sequence"
    >
      <div ref={wordStageRef} className="opening-stage">
        {/* Exclamation mark falling with gravity */}
        <span ref={bangRef} className="opening-bang" aria-hidden="true">
          !
        </span>

        {/* Crisp baseline impact hairline */}
        <span ref={shocklineRef} className="opening-shockline" aria-hidden="true" />

        {/* PORTFOLIO wordmark + mix-blend-mode masked cinematic visual */}
        <div
          ref={wordmarkRef}
          className={`opening-wordmark ${glitchActive ? 'opening-wordmark--glitch' : ''}`}
          aria-label={TARGET_WORD}
        >
          <div className="opening-letters" aria-hidden="true">
            {displayChars.map((ch, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  letterRefs.current[idx] = el;
                }}
                className="opening-letter"
              >
                <span className="opening-letter__spacer">{TARGET_WORD[idx]}</span>
                <span className="opening-letter__glyph">{ch}</span>
              </span>
            ))}
          </div>

          <canvas ref={maskCanvasRef} className="opening-mask-canvas" aria-hidden="true" />
        </div>
      </div>

      <button
        type="button"
        onClick={finishSequence}
        className="opening-skip"
        aria-label="Skip opening animation"
      >
        Skip Intro
      </button>
    </div>
  );
}
