"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { ExternalLink, LockKeyhole, Maximize2, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import type { LaunchMode } from "@/config/launch";

type Props = {
  mode: LaunchMode;
  onMode: (mode: LaunchMode) => void;
  armed: boolean;
  onArm: (checked: boolean) => void;
  siteLive: boolean;
  onSiteLive: (checked: boolean) => void;
  destination: string;
  warning: string | null;
  soundOn: boolean;
  onSound: () => void;
  onFullscreen: () => void;
  onTest: () => void;
  onReset: () => void;
  onLock: () => void;
  onClose: () => void;
};

export function LaunchAdminPanel(props: Props) {
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = oldOverflow; };
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      props.onClose();
      return;
    }
    if (event.key !== "Tab" || !panelRef.current) return;
    const items = panelRef.current.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
    );
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div className="launch-panel-layer" onMouseDown={(event) => { if (event.currentTarget === event.target) props.onClose(); }}>
      <aside className="launch-admin-panel" ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="launch-admin-title" onKeyDown={onKeyDown}>
        <header className="launch-panel-head">
          <div>
            <span className="launch-panel-kicker">SAAZ · EVENT CONTROL</span>
            <h2 id="launch-admin-title">Ceremony Operations <span>Protected Admin &amp; Rehearsal Mode</span></h2>
          </div>
          <button ref={closeRef} className="launch-icon-button" onClick={props.onClose} aria-label="Close admin panel"><X size={19} /></button>
        </header>

        <div className="launch-panel-content">
          {props.warning && <p className="launch-dev-warning" role="status">Development access: {props.warning}</p>}

          <section className="launch-panel-section">
            <div className="launch-panel-row"><h3>Ceremony mode</h3><span className="launch-panel-note">Choose stage behavior</span></div>
            <div className="launch-segmented" role="group" aria-label="Ceremony mode">
              <button className={props.mode === "rehearsal" ? "is-selected" : ""} aria-pressed={props.mode === "rehearsal"} onClick={() => props.onMode("rehearsal")}>Rehearsal</button>
              <button className={props.mode === "live" ? "is-selected" : ""} aria-pressed={props.mode === "live"} onClick={() => props.onMode("live")}>Live</button>
            </div>
            <p className="launch-panel-help">Rehearsal runs the ceremony without redirecting. Live mode redirects after the welcome.</p>
          </section>

          <section className="launch-panel-section launch-safety-card">
            <div className="launch-panel-row"><h3>Stage safety lock</h3><LockKeyhole size={16} /></div>
            <label className="launch-check-row">
              <input type="checkbox" checked={props.armed} onChange={(event) => props.onArm(event.target.checked)} />
              <span><strong>Arm launch button for VIP</strong><small>Unlocks the ribbon cut when the stage is ready.</small></span>
            </label>
          </section>

          <section className="launch-panel-section launch-safety-card">
            <div className="launch-panel-row"><h3>Website activation status</h3><span className={`launch-check-mark${props.siteLive ? " is-on" : ""}`} /></div>
            <label className="launch-check-row">
              <input type="checkbox" checked={props.siteLive} onChange={(event) => props.onSiteLive(event.target.checked)} />
              <span><strong>Confirm the website is live</strong><small>DNS and hosting have been checked.</small></span>
            </label>
            <div className="launch-destination-line"><span>Destination URL</span><code>{props.destination}</code></div>
          </section>

          <section className="launch-panel-section">
            <h3>Stage controls</h3>
            <div className="launch-control-list">
              <button onClick={props.onFullscreen}><Maximize2 size={16} />Enter full-screen presentation <kbd>F</kbd></button>
              <button onClick={props.onTest} disabled={props.mode !== "rehearsal"}><span className="launch-test-dot" />Test celebration <span className="launch-control-hint">Rehearsal only</span></button>
              <button onClick={props.onReset}><RotateCcw size={16} />Reset ribbon and ceremony</button>
              <button onClick={props.onSound}>{props.soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}Sound {props.soundOn ? "on" : "off"}<span className="launch-control-hint">Muted by default</span></button>
            </div>
          </section>

          <div className="launch-destination-card">
            <span className="launch-destination-symbol"><ExternalLink size={16} /></span>
            <div><strong>Destination configured</strong><span>{props.destination}</span></div>
          </div>
        </div>

        <footer className="launch-panel-footer">
          <span>Protected event session</span>
          <button onClick={props.onLock}><LockKeyhole size={15} />Lock panel</button>
        </footer>
      </aside>
    </div>
  );
}
