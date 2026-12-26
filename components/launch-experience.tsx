"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ExternalLink, LockKeyhole, Maximize2, Minimize2, Scissors, Volume2, VolumeX, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent } from "react";
import type { LaunchMode } from "@/config/launch";
import { launchConfig } from "@/config/launch";

const LaunchParticles = dynamic(() => import("@/components/launch-particles").then((module) => module.LaunchParticles), { ssr: false });
const LaunchAdminPanel = dynamic(() => import("@/components/launch-admin-panel").then((module) => module.LaunchAdminPanel), { ssr: false });

type Phase = "standby" | "cutting" | "celebrating" | "rehearsal-complete" | "redirecting";
type DragStart = { x: number; crossed: boolean } | null;
type Burst = { x: number; y: number; id: number } | null;

function Ribbon({ split, reducedMotion }: { split: boolean; reducedMotion: boolean }) {
  const ribbonTransition = { type: "spring" as const, stiffness: 68, damping: 12, mass: 1.2 };
  const ribbonExit = reducedMotion ? { opacity: 0.15, y: 14 } : { x: "-14vw", y: 76, rotate: -8 };
  const ribbonExitRight = reducedMotion ? { opacity: 0.15, y: 14 } : { x: "14vw", y: 83, rotate: 8 };
  return (
    <div className={`launch-ribbon${split ? " is-split" : ""}`} aria-hidden="true">
      <motion.div className="launch-ribbon-half launch-ribbon-left" animate={split ? ribbonExit : { x: 0, y: 0, rotate: 0, opacity: 1 }} transition={reducedMotion ? { duration: 0.5, ease: "easeOut" } : ribbonTransition}>
        <svg viewBox="0 0 1000 180" preserveAspectRatio="none">
          <defs>
            <linearGradient id="ribbon-blue-left" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#4561AE" /><stop offset=".25" stopColor="#304890" /><stop offset="1" stopColor="#1F2F6B" /></linearGradient>
            <linearGradient id="ribbon-shine-left" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff" stopOpacity="0" /><stop offset=".22" stopColor="#fff" stopOpacity=".2" /><stop offset=".34" stopColor="#fff" stopOpacity=".04" /><stop offset="1" stopColor="#0E1633" stopOpacity=".18" /></linearGradient>
            <pattern id="ribbon-weave-left" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0v8M4 0v8" stroke="#F6F2E4" strokeOpacity=".1" strokeWidth="1" /></pattern>
          </defs>
          <path d="M0 20C205 40 250 0 433 25S765 2 1000 43V155C765 117 608 173 433 148S205 178 0 160Z" fill="url(#ribbon-blue-left)" />
          <path d="M0 20C205 40 250 0 433 25S765 2 1000 43V155C765 117 608 173 433 148S205 178 0 160Z" fill="url(#ribbon-weave-left)" />
          <path d="M0 20C205 40 250 0 433 25S765 2 1000 43V155C765 117 608 173 433 148S205 178 0 160Z" fill="url(#ribbon-shine-left)" />
          <path d="M0 20C205 40 250 0 433 25S765 2 1000 43M0 160C205 178 250 128 433 148S765 117 1000 155" fill="none" stroke="#BFB17E" strokeWidth="2" />
        </svg>
      </motion.div>
      <motion.div className="launch-ribbon-half launch-ribbon-right" animate={split ? ribbonExitRight : { x: 0, y: 0, rotate: 0, opacity: 1 }} transition={reducedMotion ? { duration: 0.5, ease: "easeOut" } : ribbonTransition}>
        <svg viewBox="0 0 1000 180" preserveAspectRatio="none">
          <defs>
            <linearGradient id="ribbon-blue-right" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#4561AE" /><stop offset=".25" stopColor="#304890" /><stop offset="1" stopColor="#1F2F6B" /></linearGradient>
            <linearGradient id="ribbon-shine-right" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff" stopOpacity="0" /><stop offset=".22" stopColor="#fff" stopOpacity=".2" /><stop offset=".34" stopColor="#fff" stopOpacity=".04" /><stop offset="1" stopColor="#0E1633" stopOpacity=".18" /></linearGradient>
            <pattern id="ribbon-weave-right" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0v8M4 0v8" stroke="#F6F2E4" strokeOpacity=".1" strokeWidth="1" /></pattern>
          </defs>
          <path d="M0 43C235 2 567 25 750 0S795 40 1000 20V160C795 178 765 117 567 148S235 117 0 155Z" fill="url(#ribbon-blue-right)" />
          <path d="M0 43C235 2 567 25 750 0S795 40 1000 20V160C795 178 765 117 567 148S235 117 0 155Z" fill="url(#ribbon-weave-right)" />
          <path d="M0 43C235 2 567 25 750 0S795 40 1000 20V160C795 178 765 117 567 148S235 117 0 155Z" fill="url(#ribbon-shine-right)" />
          <path d="M0 43C235 2 567 25 750 0S795 40 1000 20M0 155C235 117 567 148 750 178S795 178 1000 160" fill="none" stroke="#BFB17E" strokeWidth="2" />
        </svg>
      </motion.div>
      <div className="launch-bow" aria-hidden="true">
        <motion.svg viewBox="0 0 250 170" className="launch-bow-half launch-bow-left" animate={split ? reducedMotion ? { opacity: 0 } : { x: -88, y: 55, rotate: -45, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }} transition={reducedMotion ? { duration: 0.5, ease: "easeOut" } : ribbonTransition}>
          <path d="M124 84C82 4 13 13 13 53c0 32 47 52 112 38M121 88C70 93 40 120 42 164c29-13 61-17 87-60" fill="#304890" stroke="#BFB17E" strokeWidth="3" />
          <path d="M123 82C84 30 36 31 31 54c-4 19 44 32 93 35" fill="none" stroke="#fff" strokeOpacity=".27" strokeWidth="5" />
        </motion.svg>
        <motion.svg viewBox="0 0 250 170" className="launch-bow-half launch-bow-right" animate={split ? reducedMotion ? { opacity: 0 } : { x: 88, y: 65, rotate: 45, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }} transition={reducedMotion ? { duration: 0.5, ease: "easeOut" } : ribbonTransition}>
          <path d="M126 84C168 4 237 13 237 53c0 32-47 52-112 38M129 88c51 5 81 32 79 76-29-13-61-17-87-60" fill="#304890" stroke="#BFB17E" strokeWidth="3" />
          <path d="M127 82c39-52 87-51 92-28 4 19-44 32-93 35" fill="none" stroke="#fff" strokeOpacity=".27" strokeWidth="5" />
        </motion.svg>
        <motion.span className="launch-bow-knot" animate={split ? { scale: 0.25, y: 16, opacity: 0 } : { scale: 1, y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 12 }} />
      </div>
    </div>
  );
}

export function LaunchExperience({ redirectUrl = launchConfig.redirectUrl }: { redirectUrl?: string } = {}) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion() ?? false;
  const stageRef = useRef<HTMLElement>(null);
  const cutOnce = useRef(false);
  const dragStart = useRef<DragStart>(null);
  const timerIds = useRef<number[]>([]);
  const audio = useRef<Record<string, HTMLAudioElement>>({});
  const audioFade = useRef<number | null>(null);
  const audioUnlocked = useRef(false);
  const burstId = useRef(0);

  const [phase, setPhase] = useState<Phase>("standby");
  const [mode, setMode] = useState<LaunchMode>("rehearsal");
  const [armed, setArmed] = useState(false);
  const [siteLive, setSiteLive] = useState(false);
  const [ribbonSplit, setRibbonSplit] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [celebrationStarted, setCelebrationStarted] = useState(false);
  const [enterVisible, setEnterVisible] = useState(false);
  const [countdown, setCountdown] = useState<number>(launchConfig.autoRedirectSeconds);
  const [ceremonyStartedAt, setCeremonyStartedAt] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [cursorHidden, setCursorHidden] = useState(false);
  const [shake, setShake] = useState(false);
  const [flash, setFlash] = useState(false);
  const [shockwave, setShockwave] = useState(false);
  const [toast, setToast] = useState("");
  const [particleBurst, setParticleBurst] = useState<Burst>(null);
  const [pinOpen, setPinOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminWarning, setAdminWarning] = useState<string | null>(null);

  const launchArmed = armed && (mode === "rehearsal" || siteLive);
  const liveMode = mode === "live";
  const canCut = phase === "standby" && launchArmed;
  const titleWords = useMemo(() => launchConfig.welcomeTitle.split(" "), []);
  const visibleCountdownDuration = Math.max(0.5, launchConfig.autoRedirectSeconds - (prefersReducedMotion ? 1.25 : 3));

  const addTimer = useCallback((callback: () => void, delay: number) => {
    timerIds.current.push(window.setTimeout(callback, delay));
  }, []);
  const clearTimers = useCallback(() => {
    timerIds.current.forEach((timer) => window.clearTimeout(timer));
    timerIds.current = [];
  }, []);
  const stopAudio = useCallback(() => {
    if (audioFade.current !== null) window.clearInterval(audioFade.current);
    Object.values(audio.current).forEach((item) => { item.pause(); item.currentTime = 0; item.volume = 0.4; });
    audioFade.current = null;
  }, []);
  const playSound = useCallback((name: "snip" | "fanfare" | "applause") => {
    if (!soundOn || !audioUnlocked.current) return;
    let item = audio.current[name];
    if (!item) {
      item = new Audio(`/launch/sounds/${name}.mp3`);
      item.preload = "none";
      item.volume = name === "applause" ? 0.32 : 0.4;
      audio.current[name] = item;
    }
    item.currentTime = 0;
    void item.play().catch(() => undefined);
  }, [soundOn]);

  const fadeAudio = useCallback(() => {
    if (audioFade.current !== null) window.clearInterval(audioFade.current);
    const playing = Object.values(audio.current).filter((item) => !item.paused);
    if (!playing.length) return;
    audioFade.current = window.setInterval(() => {
      let active = false;
      playing.forEach((item) => {
        item.volume = Math.max(0, item.volume - 0.08);
        if (item.volume > 0) active = true; else item.pause();
      });
      if (!active && audioFade.current !== null) {
        window.clearInterval(audioFade.current);
        audioFade.current = null;
      }
    }, 45);
  }, []);

  const navigate = useCallback((url = redirectUrl) => {
    try { window.sessionStorage.setItem("saaz:launched", "1"); } catch { /* storage can be disabled */ }
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    if (url.startsWith("/") && !url.startsWith("//")) router.push(url);
    else window.location.assign(url);
  }, [redirectUrl, router]);
  const enterSite = useCallback(() => {
    setPhase("redirecting");
    fadeAudio();
    addTimer(() => navigate(), 620);
  }, [addTimer, fadeAudio, navigate]);

  const resetCeremony = useCallback((confirmLive = true) => {
    if (liveMode && confirmLive && !window.confirm("Reset this live ceremony and return the ribbon to standby?")) return;
    clearTimers();
    stopAudio();
    cutOnce.current = false;
    dragStart.current = null;
    setPhase("standby");
    setArmed(false);
    setSiteLive(false);
    setRibbonSplit(false);
    setWelcome(false);
    setCelebrationStarted(false);
    setEnterVisible(false);
    setCountdown(launchConfig.autoRedirectSeconds);
    setCeremonyStartedAt(null);
    setFlash(false);
    setShockwave(false);
    setShake(false);
    setToast("");
    setParticleBurst(null);
  }, [clearTimers, liveMode, stopAudio]);

  const cutRibbon = useCallback((source: "operator" | "test" = "operator") => {
    if (cutOnce.current || (source === "operator" && !canCut)) {
      if (!cutOnce.current && source === "operator") {
        setShake(true);
        setToast("Ask the operator to arm the launch");
        addTimer(() => setShake(false), 240);
        addTimer(() => setToast(""), 2500);
      }
      return;
    }
    cutOnce.current = true;
    setPhase("cutting");
    setCeremonyStartedAt(Date.now());
    setToast("");
    audioUnlocked.current = true;
    const snipDelay = prefersReducedMotion ? 280 : 900;
    const welcomeDelay = prefersReducedMotion ? 780 : 1800;
    const enterDelay = prefersReducedMotion ? 1250 : 3000;
    addTimer(() => {
      setRibbonSplit(true);
      setCelebrationStarted(!prefersReducedMotion);
      setFlash(true);
      setShockwave(true);
      setShake(!prefersReducedMotion);
      playSound("snip");
      addTimer(() => setFlash(false), 120);
      addTimer(() => setShake(false), 160);
      addTimer(() => setShockwave(false), 1800);
    }, snipDelay);
    addTimer(() => {
      setPhase("celebrating");
      setWelcome(true);
      playSound("fanfare");
      playSound("applause");
    }, welcomeDelay);
    addTimer(() => setEnterVisible(true), enterDelay);
    addTimer(() => {
      if (mode === "rehearsal") {
        setPhase("rehearsal-complete");
        setCelebrationStarted(false);
      } else {
        setPhase("redirecting");
        setCelebrationStarted(false);
        fadeAudio();
        addTimer(() => navigate(), 620);
      }
    }, launchConfig.autoRedirectSeconds * 1000);
  }, [addTimer, canCut, fadeAudio, mode, navigate, playSound, prefersReducedMotion]);

  useEffect(() => {
    if (!ceremonyStartedAt || phase === "standby" || phase === "redirecting" || phase === "rehearsal-complete") return;
    const update = () => setCountdown(Math.max(0, Math.ceil(launchConfig.autoRedirectSeconds - (Date.now() - ceremonyStartedAt) / 1000)));
    update();
    const timer = window.setInterval(update, 200);
    return () => window.clearInterval(timer);
  }, [ceremonyStartedAt, phase]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await stageRef.current?.requestFullscreen();
    } catch {
      setToast("Full-screen mode is not available in this browser");
      addTimer(() => setToast(""), 2400);
    }
  }, [addTimer]);

  useEffect(() => {
    const onFullscreen = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => document.removeEventListener("fullscreenchange", onFullscreen);
  }, []);

  useEffect(() => {
    if (!fullscreen) { setCursorHidden(false); return; }
    let timer = 0;
    const activity = () => {
      setCursorHidden(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setCursorHidden(true), 3000);
    };
    activity();
    window.addEventListener("pointermove", activity, { passive: true });
    window.addEventListener("pointerdown", activity, { passive: true });
    window.addEventListener("keydown", activity);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", activity);
      window.removeEventListener("pointerdown", activity);
      window.removeEventListener("keydown", activity);
    };
  }, [fullscreen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
      if (event.key === "Escape") {
        if (pinOpen) setPinOpen(false);
        else if (adminOpen) setAdminOpen(false);
        return;
      }
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key.toLowerCase() === "f") { event.preventDefault(); void toggleFullscreen(); }
      else if (event.key.toLowerCase() === "m") setSoundOn((value) => !value);
      else if (event.key.toLowerCase() === "r") {
        if (mode === "rehearsal") resetCeremony(false);
        else resetCeremony(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [adminOpen, mode, pinOpen, resetCeremony, toggleFullscreen]);

  useEffect(() => () => { clearTimers(); stopAudio(); }, [clearTimers, stopAudio]);

  const openAdmin = async () => {
    setPinError("");
    try {
      const response = await fetch("/api/launch/auth", { cache: "no-store" });
      const result = await response.json() as { authenticated?: boolean; warning?: string | null };
      setAdminWarning(result.warning ?? null);
      if (result.authenticated) setAdminOpen(true); else setPinOpen(true);
    } catch {
      setPinError("Launch admin authentication is unavailable.");
      setPinOpen(true);
    }
  };
  const submitPin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPinError("");
    try {
      const response = await fetch("/api/launch/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin }) });
      const result = await response.json() as { authenticated?: boolean; warning?: string | null; error?: string };
      if (!response.ok || !result.authenticated) { setPinError(result.error ?? "That PIN was not accepted."); return; }
      setPin("");
      setAdminWarning(result.warning ?? null);
      setPinOpen(false);
      setAdminOpen(true);
    } catch { setPinError("Launch admin authentication is unavailable."); }
  };
  const lockAdmin = async () => {
    setAdminOpen(false);
    setPinOpen(false);
    try { await fetch("/api/launch/auth", { method: "DELETE" }); } catch { /* close the panel locally */ }
  };

  const beginDrag = (event: PointerEvent<HTMLSpanElement>) => {
    if (!canCut) return;
    dragStart.current = { x: event.clientX, crossed: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: PointerEvent<HTMLElement>) => {
    const drag = dragStart.current;
    if (!drag) return;
    const targetY = window.innerHeight * (window.innerWidth < 700 ? 0.58 : 0.63);
    if (Math.abs(event.clientY - targetY) < window.innerHeight * 0.14 && Math.abs(event.clientX - drag.x) > Math.max(42, window.innerWidth * 0.075)) drag.crossed = true;
  };
  const endDrag = () => {
    const crossed = dragStart.current?.crossed;
    dragStart.current = null;
    if (crossed) cutRibbon();
  };
  const celebrateClick = (event: PointerEvent<HTMLElement>) => {
    if (phase !== "celebrating" || prefersReducedMotion) return;
    burstId.current += 1;
    setParticleBurst({ x: event.clientX / window.innerWidth, y: event.clientY / window.innerHeight, id: burstId.current });
  };
  const status = phase !== "standby" ? "CEREMONY IN PROGRESS" : launchArmed ? "ARMED · READY" : "PROTECTED STANDBY";

  return (
    <main
      ref={stageRef}
      className={`launch-stage${fullscreen ? " is-fullscreen" : ""}${cursorHidden ? " cursor-hidden" : ""}${shake ? " stage-shake" : ""}`}
      onPointerDown={() => { audioUnlocked.current = true; }}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onClick={celebrateClick}
      aria-label="SAAZ Research and Development website inauguration ceremony"
    >
      <div className="launch-backdrop" aria-hidden="true" />
      <div className="launch-spotlight" aria-hidden="true" />
      <div className="launch-hex-lattice" aria-hidden="true" />
      <div className="launch-floor" aria-hidden="true" />
      <div className="launch-dust" aria-hidden="true">
        {Array.from({ length: 40 }, (_, index) => <i key={index} style={{ "--dust-x": `${(index * 47 + 9) % 100}%`, "--dust-y": `${(index * 31 + 7) % 100}%`, "--dust-delay": `${(index % 11) * -0.8}s`, "--dust-duration": `${13 + (index % 9)}s`, "--dust-size": `${1 + index % 3}px` } as React.CSSProperties} />)}
      </div>
      {(["tl", "tr", "bl", "br"] as const).map((corner) => <span key={corner} className={`launch-corner launch-corner-${corner}`} aria-hidden="true" />)}

      <AnimatePresence>
        {phase === "standby" && (
          <motion.header className="launch-topbar" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <div className="launch-status-set">
              <div className={`launch-status${launchArmed ? " is-armed" : ""}`} aria-live="polite"><i />{status}</div>
              <span className={`launch-mode-chip${liveMode ? " is-live" : ""}`}>{liveMode ? "LIVE MODE" : "REHEARSAL MODE"}</span>
            </div>
            <nav className="launch-tools" aria-label="Stage controls">
              <button className="launch-glass-button" onClick={() => setSoundOn((value) => !value)} aria-label={soundOn ? "Mute ceremony sound" : "Turn ceremony sound on"}>{soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}<span>{soundOn ? "Sound on" : "Sound off"}</span></button>
              <button className="launch-glass-button" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? "Exit full screen" : "Enter full screen"}>{fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}<span>Full screen</span></button>
              <button className="launch-glass-button launch-admin-chip" onClick={() => void openAdmin()} aria-label="Open ceremony admin panel"><LockKeyhole size={15} /><span className="launch-admin-label">Admin</span></button>
            </nav>
          </motion.header>
        )}
      </AnimatePresence>

      {celebrationStarted && <LaunchParticles burst={particleBurst} />}

      <div className="launch-content">
        <div className="launch-logo-stage">
          <div className="launch-hex-ring launch-hex-ring-outer" aria-hidden="true"><svg viewBox="0 0 620 390"><polygon points="118,18 502,18 602,195 502,372 118,372 18,195" /></svg></div>
          <div className="launch-hex-ring launch-hex-ring-blue" aria-hidden="true"><svg viewBox="0 0 620 390"><polygon points="125,32 495,32 584,195 495,358 125,358 36,195" /></svg></div>
          <div className="launch-hex-ring launch-hex-ring-inner" aria-hidden="true"><svg viewBox="0 0 620 390"><polygon points="140,55 480,55 555,195 480,335 140,335 65,195" /></svg></div>
          <span className="launch-orbit launch-orbit-one" /><span className="launch-orbit launch-orbit-two" />
          <motion.div className="launch-rays" animate={shockwave ? prefersReducedMotion ? { opacity: [0, 0.4, 0], scale: [0.9, 1.12, 1] } : { opacity: [0, 0.8, 0.15], scale: [0.7, 1.2, 1.45], rotate: [0, 28, 44] } : { opacity: 0, scale: 1 }} transition={{ duration: prefersReducedMotion ? 0.8 : 1.8, ease: "easeOut" }} aria-hidden="true" />
          <motion.div className={`launch-logo-glow${shockwave ? " is-bright" : ""}`} animate={shockwave ? { scale: [1, 1.08, 1.02] } : { scale: 1 }} transition={{ duration: 1.2 }}>
            <Image src="/media/logo-light.png" alt="SAAZ Research & Development" width={226} height={88} priority sizes="(max-width: 600px) 74vw, 560px" className="launch-logo" />
          </motion.div>
          {shockwave && !prefersReducedMotion && <div className="launch-shockwaves" aria-hidden="true"><i /><i /><i /></div>}
        </div>

        <AnimatePresence mode="wait">
          {!welcome ? (
            <motion.section className="launch-copy" key="opening-copy" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10, filter: "blur(4px)" }} transition={{ duration: 0.45 }}>
              <p className="launch-eyebrow"><i />{launchConfig.eyebrow}<i /></p>
              <h1 className="launch-title">{launchConfig.title}</h1>
              <p className="launch-tagline">{launchConfig.tagline}</p>
              {launchConfig.quote && <blockquote className="launch-quote">“{launchConfig.quote}”</blockquote>}
              {launchConfig.inauguratedBy && <p className="launch-inaugurated">Inaugurated by {launchConfig.inauguratedBy}</p>}
            </motion.section>
          ) : (
            <motion.section className="launch-copy launch-welcome-copy" key="welcome-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} aria-live="polite">
              <h1 className="launch-welcome-title" aria-label={launchConfig.welcomeTitle}>{titleWords.map((word, index) => <motion.span key={`${word}-${index}`} initial={{ opacity: 0, y: 15, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0)" }} transition={{ delay: index * 0.06, duration: 0.34 }}>{word}{index < titleWords.length - 1 ? " " : ""}</motion.span>)}</h1>
              <p className="launch-welcome-subtitle">{launchConfig.welcomeSubtitle}</p>
              {launchConfig.inauguratedBy && <p className="launch-inaugurated">Inaugurated by {launchConfig.inauguratedBy}</p>}
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      <Ribbon split={ribbonSplit} reducedMotion={prefersReducedMotion} />

      <AnimatePresence>
        {phase === "cutting" && !prefersReducedMotion && <motion.div className="launch-flying-scissors" initial={{ x: "-18vw", y: 10, rotate: -28, opacity: 0 }} animate={{ x: ["-18vw", "5vw", "50vw"], y: [10, -7, 0], rotate: [-28, 8, 0], opacity: [0, 1, 1] }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}><Scissors size={52} strokeWidth={1.3} /><i /></motion.div>}
      </AnimatePresence>

      <AnimatePresence>
        {phase === "standby" && (
          <motion.div className={`launch-cut-area${shake ? " is-shaking" : ""}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}>
            <button data-testid="launch-cut-button" type="button" className={`launch-cut-button${launchArmed ? " is-armed" : " is-locked"}`} aria-disabled={!canCut} aria-describedby={!canCut ? "launch-lock-reason" : undefined} onClick={() => cutRibbon()}>
              <span className="launch-cut-icon" onPointerDown={beginDrag} onPointerUp={endDrag}>{launchArmed ? <Scissors size={21} /> : <LockKeyhole size={19} />}</span>
              <span>CUT THE RIBBON &amp; LAUNCH WEBSITE</span>
              <span className="launch-cut-trailing" aria-hidden="true"><Check size={16} /></span>
            </button>
            <p id="launch-lock-reason" className={`launch-lock-reason${launchArmed ? " is-hidden" : ""}`}>{liveMode ? "Live launch needs operator arming and website activation confirmation." : "Ask the operator to arm the launch."}</p>
            {launchArmed && <p className="launch-drag-hint">Or drag the scissors across the ribbon</p>}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {enterVisible && (phase === "celebrating" || phase === "rehearsal-complete") && (
          <motion.div className="launch-enter-area" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}>
            {phase === "celebrating" ? <>
              <button className="launch-enter-button" onClick={enterSite}><span>ENTER WEBSITE</span><ExternalLink size={16} /><svg className="launch-countdown-ring" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" /><motion.circle cx="26" cy="26" r="22" pathLength="100" initial={{ strokeDashoffset: 100 }} animate={{ strokeDashoffset: 0 }} transition={{ duration: visibleCountdownDuration, ease: "linear" }} /></svg></button>
              <p className="launch-countdown-label">Redirecting in <strong>{countdown}</strong></p>
            </> : <div className="launch-rehearsal-card">
              <span className="launch-rehearsal-check"><Check size={17} /></span>
              <h2>Rehearsal complete</h2>
              <p>The ceremony is ready for the live launch.</p>
              <div className="launch-rehearsal-actions"><button onClick={() => resetCeremony(false)}>Replay</button><button onClick={() => resetCeremony(false)}>Reset</button><button className="is-primary" onClick={enterSite}><ExternalLink size={14} />Open real site</button></div>
            </div>}
          </motion.div>
        )}
      </AnimatePresence>

      {phase === "redirecting" && <motion.div className="launch-sand-wipe" initial={{ scaleY: 0, transformOrigin: "bottom" }} animate={{ scaleY: 1 }} transition={{ duration: 0.62, ease: [0.76, 0, 0.24, 1] }}><Image src="/media/logo-light.png" alt="SAAZ Research & Development" width={226} height={88} className="launch-wipe-logo" /></motion.div>}
      <AnimatePresence>{phase === "standby" && toast && <motion.div className="launch-toast" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>{toast}</motion.div>}</AnimatePresence>
      {flash && <motion.div className="launch-flash" initial={{ opacity: 0.12 }} animate={{ opacity: 0 }} transition={{ duration: 0.12 }} aria-hidden="true" />}

      <span className="launch-live-region" aria-live="polite" aria-atomic="true">{launchArmed ? "Ribbon armed." : "Protected standby. Ribbon locked."}{welcome ? ` Ribbon cut. Welcome to ${launchConfig.title}. Redirecting in ${countdown} seconds.` : ""}</span>

      <AnimatePresence>
        {pinOpen && <motion.div className="launch-pin-overlay" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.currentTarget === event.target) setPinOpen(false); }}>
          <motion.form className="launch-pin-card" role="dialog" aria-modal="true" aria-labelledby="launch-pin-title" onSubmit={(event) => void submitPin(event)} initial={{ y: 15, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 10, scale: 0.98 }}>
            <button type="button" className="launch-pin-close" aria-label="Close PIN prompt" onClick={() => setPinOpen(false)}><X size={17} /></button>
            <span className="launch-pin-icon"><LockKeyhole size={20} /></span>
            <span className="launch-panel-kicker">PROTECTED ACCESS</span>
            <h2 id="launch-pin-title">Ceremony admin</h2>
            <p>Enter the launch PIN to open the operations panel.</p>
            <label htmlFor="launch-pin-input">Launch PIN</label>
            <input id="launch-pin-input" autoFocus type="password" autoComplete="current-password" value={pin} onChange={(event) => setPin(event.target.value)} />
            {pinError && <span className="launch-pin-error" role="alert">{pinError}</span>}
            <button className="launch-pin-submit" type="submit">Unlock admin panel <span>→</span></button>
            <span className="launch-pin-footnote"><LockKeyhole size={12} /> Protected event controls</span>
          </motion.form>
        </motion.div>}
      </AnimatePresence>

      {adminOpen && <LaunchAdminPanel
        mode={mode}
        onMode={setMode}
        armed={armed}
        onArm={setArmed}
        siteLive={siteLive}
        onSiteLive={setSiteLive}
        destination={redirectUrl}
        warning={adminWarning}
        soundOn={soundOn}
        onSound={() => setSoundOn((value) => !value)}
        onFullscreen={() => void toggleFullscreen()}
        onTest={() => { setAdminOpen(false); cutRibbon("test"); }}
        onReset={() => resetCeremony(true)}
        onLock={() => void lockAdmin()}
        onClose={() => setAdminOpen(false)}
      />}
    </main>
  );
}
