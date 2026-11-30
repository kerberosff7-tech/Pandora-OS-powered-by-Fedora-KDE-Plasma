import { useEffect, useRef, useState } from 'react';
import { FoxCanvas } from './components/FoxCanvas';
import { GoogleDriveExplorer } from './components/GoogleDriveExplorer';

const BOOT_LOG_MESSAGES = [
  'INITIALIZING KERNEL',
  'LOADING COSMIC MODULES',
  'MOUNTING OSTREE SYSROOT',
  'VERIFYING ATOMIC IMAGE SIGNATURE',
  'STARTING SYSTEMD-UDEVD',
  'INITIALIZING WAYLAND COMPOSITOR',
  'PROBING DRM/KMS GRAPHICS PIPELINE',
  'ACTIVATING COSMIC-COMP DAEMON',
  'MOUNTING READ-ONLY /USR TREE',
  'STARTING DBUS SYSTEM BUS',
  'LOADING SELINUX POLICY',
  'INITIALIZING ZRAM SWAP SPACE',
  'STARTING NETWORKMANAGER SERVICE',
  'LOADING VULKAN SHADER CACHE',
  'SYNCING FLATPAK PORTAL SERVICES',
  'PREPARING ATOMIC DESKTOP SESSION',
];

interface BootLogEntry {
  id: number;
  timestamp: string;
  message: string;
}

function formatBootTimestamp(seconds: number): string {
  return seconds.toFixed(4).padStart(7, ' ');
}

function pickRandomMessage(excludeMessage?: string): string {
  const pool = excludeMessage
    ? BOOT_LOG_MESSAGES.filter((msg) => msg !== excludeMessage)
    : BOOT_LOG_MESSAGES;
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function App() {
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const [bootLogs, setBootLogs] = useState<BootLogEntry[]>(() => [
    { id: 1, timestamp: formatBootTimestamp(0.1421), message: 'INITIALIZING KERNEL' },
    { id: 2, timestamp: formatBootTimestamp(0.4892), message: 'MOUNTING OSTREE SYSROOT' },
    { id: 3, timestamp: formatBootTimestamp(0.8315), message: 'LOADING COSMIC MODULES' },
  ]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      targetX = -nx * 14;
      targetY = -ny * 10;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;
      if (parallaxRef.current) {
        parallaxRef.current.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let timerId = 0;
    let nextId = 4;
    let bootClock = 1.05;

    const scheduleNextLog = () => {
      const delay = 650 + Math.random() * 850;
      timerId = window.setTimeout(() => {
        bootClock += 0.12 + Math.random() * 0.38;
        setBootLogs((prev) => {
          const lastMsg = prev[prev.length - 1]?.message;
          const nextEntry: BootLogEntry = {
            id: nextId++,
            timestamp: formatBootTimestamp(bootClock),
            message: pickRandomMessage(lastMsg),
          };
          return [...prev.slice(-3), nextEntry];
        });
        scheduleNextLog();
      }, delay);
    };

    scheduleNextLog();

    return () => {
      window.clearTimeout(timerId);
    };
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#020306] text-[#F2F6FA]">
      {/* Path-free deep cosmic moonlit nebula environment */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#020306]"
      >
        <div ref={parallaxRef} className="absolute -inset-8 will-change-transform">
          {/* Deep nocturnal sapphire & indigo nebula cloud layers */}
          <div className="animate-live-bg-drift absolute inset-0 bg-[radial-gradient(ellipse_62%_50%_at_26%_36%,rgba(56,189,248,0.095)_0%,rgba(30,64,175,0.06)_42%,transparent_76%),radial-gradient(ellipse_58%_48%_at_76%_40%,rgba(129,140,248,0.09)_0%,rgba(67,56,202,0.05)_44%,transparent_76%)]" />
          <div className="animate-live-bg-flow absolute inset-0 bg-[radial-gradient(ellipse_48%_42%_at_52%_48%,rgba(186,230,253,0.065)_0%,rgba(59,130,246,0.035)_45%,transparent_72%)] mix-blend-screen" />
        </div>

        {/* Volumetric upper moonlight illumination & atmospheric depth gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_78%_52%_at_50%_14%,rgba(186,230,253,0.085)_0%,rgba(99,102,241,0.03)_48%,transparent_76%)]" />
        {/* Seamless deep-space radial vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(2,3,6,0)_0%,rgba(2,3,6,0.42)_68%,rgba(2,3,6,0.88)_100%)]" />
      </div>

      {/* Google Drive & AI Nano Pro Anima Oracle Explorer */}
      <GoogleDriveExplorer />

      {/* Full-screen Jumping Cosmic Fox + Mouse-Reactive Bioluminescent Canvas */}
      <FoxCanvas />

      {/* Minimal Boot Screen Title + Terminal Log Overlay */}
      <header className="pointer-events-none fixed inset-x-0 bottom-7 z-20 flex flex-col items-center justify-center px-6 text-center select-none">
        <h1 className="font-display text-xs font-semibold tracking-[0.28em] text-white/85 sm:text-sm">
          FEDORA COSMIC ATOMIC
        </h1>

        {/* Terminal-style boot log overlay above progress bar */}
        <div
          aria-live="polite"
          aria-label="System boot log"
          className="mt-3 w-full max-w-sm rounded-md border border-white/[0.07] bg-[#020408]/60 px-3.5 py-2.5 text-left backdrop-blur-sm"
        >
          <div className="font-mono-tabular flex flex-col gap-1 text-[10.5px] leading-tight sm:text-[11px]">
            {bootLogs.map((entry, idx) => {
              const isLatest = idx === bootLogs.length - 1;
              const fadeClass = isLatest
                ? 'text-sky-100/90'
                : idx === bootLogs.length - 2
                ? 'text-slate-300/60'
                : idx === bootLogs.length - 3
                ? 'text-slate-400/40'
                : 'text-slate-500/25';

              return (
                <div key={entry.id} className={`flex items-center gap-2 truncate ${fadeClass}`}>
                  <span className="shrink-0 text-sky-400/55">[{entry.timestamp}]</span>
                  <span className="truncate tracking-wide">{entry.message}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 h-px w-full max-w-sm overflow-hidden bg-white/10">
          <div className="animate-boot-sweep h-full w-1/2 bg-gradient-to-r from-transparent via-sky-300/75 to-transparent" />
        </div>
        <p className="font-mono-tabular mt-2 text-[11px] font-medium tracking-[0.3em] text-sky-200/65">
          BOOTING WITH NANO PRO ANIMA
        </p>
      </header>
    </div>
  );
}
