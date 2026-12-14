import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { EASE_OUT_EXPO } from './MotionPrimitives';

type CursorMode = 'default' | 'pointer' | 'native';

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const INTERACTIVE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  '[role="button"]:not([aria-disabled="true"])',
  '[role="tab"]:not([aria-disabled="true"])',
  '[role="link"]',
  'summary',
  'select:not(:disabled)',
  'input[type="checkbox"]:not(:disabled)',
  'input[type="radio"]:not(:disabled)',
  'input[type="submit"]:not(:disabled)',
  'input[type="button"]:not(:disabled)',
  'input[type="file"]:not(:disabled)',
  'label[for]',
  '.leaflet-interactive',
  '.cursor-pointer',
].join(', ');

const TEXT_INPUT_SELECTOR = [
  'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]):not([type="file"]):not([type="range"])',
  'textarea',
  '[contenteditable="true"]',
].join(', ');

function getCursorMode(target: EventTarget | null): CursorMode {
  if (!(target instanceof Element)) return 'default';
  if (target.closest('button:disabled, [aria-disabled="true"], .leaflet-container')) {
    // Let Leaflet handle its own grab/grabbing/pointer cursors seamlessly, except on clickable markers
    if (target.closest('.leaflet-interactive')) return 'pointer';
    return 'native';
  }
  if (target.closest(TEXT_INPUT_SELECTOR)) return 'native';
  if (target.closest(INTERACTIVE_SELECTOR)) return 'pointer';
  return 'default';
}

/**
 * Animated desktop cursor that smoothly morphs into a pointing hand with an
 * extended index finger whenever hovering interactive elements.
 */
export function CustomCursor() {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [pressed, setPressed] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const rippleIdRef = useRef(0);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const smoothX = useSpring(rawX, { stiffness: 950, damping: 46, mass: 0.25 });
  const smoothY = useSpring(rawY, { stiffness: 950, damping: 46, mass: 0.25 });

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion) {
      setEnabled(false);
      return;
    }
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [prefersReducedMotion]);

  useEffect(() => {
    const root = document.documentElement;
    if (!enabled) {
      root.classList.remove('has-custom-cursor', 'custom-cursor-native');
      return;
    }

    root.classList.add('has-custom-cursor');

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);
      const nextMode = getCursorMode(e.target);
      setMode(nextMode);
      root.classList.toggle('custom-cursor-native', nextMode === 'native');
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      setPressed(true);
      if (getCursorMode(e.target) === 'pointer') {
        const id = ++rippleIdRef.current;
        setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
        window.setTimeout(() => {
          setRipples((prev) => prev.filter((r) => r.id !== id));
        }, 480);
      }
    };

    const handlePointerUp = () => setPressed(false);
    const handlePointerLeave = () => {
      setVisible(false);
      setPressed(false);
      root.classList.remove('custom-cursor-native');
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      root.classList.remove('has-custom-cursor', 'custom-cursor-native');
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled || !visible || mode === 'native') return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden" aria-hidden="true">
      {/* Click ripple feedback on interactive targets */}
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ opacity: 0.55, scale: 0.25 }}
            animate={{ opacity: 0, scale: 1.85 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            style={{ left: r.x - 14, top: r.y - 14 }}
            className="fixed h-7 w-7 rounded-full border-2 border-blue-500/70 dark:border-blue-400/70"
          />
        ))}
      </AnimatePresence>

      {/* Main animated cursor */}
      <motion.div
        style={{ x: smoothX, y: smoothY }}
        className="fixed top-0 left-0 will-change-transform"
      >
        <AnimatePresence initial={false}>
          {mode === 'pointer' ? (
            <motion.div
              key="hand-pointer"
              initial={{ scale: 0.6, rotate: -14, opacity: 0 }}
              animate={{
                scale: pressed ? 0.86 : 1,
                rotate: pressed ? -8 : 0,
                opacity: 1,
                y: pressed ? 2 : 0,
              }}
              exit={{ scale: 0.65, rotate: 8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 540, damping: 28, mass: 0.45 }}
              className="absolute top-0 left-0 -translate-x-[11px] -translate-y-[4px]"
            >
              {/* Soft halo under the index fingertip */}
              <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: pressed ? 0.85 : 1.15, opacity: 0.24 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="absolute left-[2px] -top-[2px] h-5 w-5 rounded-full bg-blue-500 blur-[3px]"
              />
              {/* Pointing hand with extended index finger (anchored at fingertip) */}
              <motion.svg
                width="28"
                height="28"
                viewBox="0 0 28 28"
                fill="none"
                animate={{ y: pressed ? 0 : [0, -1.5, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                className="relative drop-shadow-[0_3px_6px_rgba(15,23,42,0.28)]"
              >
                <path
                  d="M9.5 14.5V4.8C9.5 3.65 10.42 2.75 11.55 2.75C12.68 2.75 13.6 3.65 13.6 4.8V11.3
                     M13.6 10.6C13.6 9.5 14.48 8.65 15.58 8.65C16.68 8.65 17.56 9.5 17.56 10.6V12.2
                     M17.56 11.4C17.56 10.35 18.42 9.55 19.48 9.55C20.54 9.55 21.4 10.35 21.4 11.4V13.4
                     M21.4 12.6C21.4 11.65 22.18 10.9 23.12 10.9C24.06 10.9 24.85 11.65 24.85 12.6V17.4
                     C24.85 21.6 21.65 24.8 17.1 24.8H14.5C11.8 24.8 9.85 23.65 8.15 21.55L4.7 17.1
                     C4.02 16.22 4.18 14.95 5.06 14.27C5.88 13.64 7.05 13.75 7.75 14.52L9.5 16.45"
                  fill="#FFFFFF"
                  stroke="#0F172A"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Fingertip accent dot */}
                <circle cx="11.55" cy="4.75" r="1.15" fill="#2563EB" />
              </motion.svg>
            </motion.div>
          ) : (
            <motion.div
              key="arrow-default"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: pressed ? 0.88 : 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
              className="absolute top-0 left-0 -translate-x-[3px] -translate-y-[2px]"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                className="drop-shadow-[0_2px_4px_rgba(15,23,42,0.22)]"
              >
                <path
                  d="M3.5 2.5L17.5 10.8L11.2 12.3L8.2 18.2L3.5 2.5Z"
                  fill="#FFFFFF"
                  stroke="#0F172A"
                  strokeWidth="1.65"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
