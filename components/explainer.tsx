"use client";

import { useEffect, useState } from "react";
import { EXPLAINER_DURATION_SECONDS, EXPLAINER_SCENES } from "@/lib/explainer-script";

function Pen({ d, delay = 0, width = 2.4 }: { d: string; delay?: number; width?: number }) {
  return <path d={d} pathLength={100} className="ink-draw" style={{ animationDelay: `${delay}s`, strokeWidth: width }} />;
}

function Label({
  x,
  y,
  children,
  delay = 0,
  size = 28,
}: {
  x: number;
  y: number;
  children: string;
  delay?: number;
  size?: number;
}) {
  return (
    <text x={x} y={y} className="ink-fade hand" style={{ animationDelay: `${delay}s`, fontSize: size }} fill="#243028">
      {children}
    </text>
  );
}

function SceneGap() {
  return (
    <g>
      <Pen d="M70 70 C 90 62, 250 64, 310 78 C 318 130, 300 168, 292 176 C 180 188, 80 180, 68 160 C 54 120, 58 84, 70 70" delay={0.1} />
      <Label x={92} y={130} delay={0.7}>
        Which sites?
      </Label>
      <Pen d="M70 200 C 96 192, 260 194, 320 208 C 326 250, 308 286, 296 294 C 170 306, 84 298, 70 278 C 56 246, 58 214, 70 200" delay={0.5} />
      <Label x={92} y={256} delay={1.1}>
        Who replied?
      </Label>
      <Pen d="M70 318 C 100 308, 270 312, 330 326 C 336 360, 314 384, 300 386 C 180 396, 86 388, 70 370 C 54 348, 58 328, 70 318" delay={0.9} />
      <Label x={92} y={362} delay={1.5} size={26}>
        Who approved?
      </Label>
      <Pen d="M470 120 C 500 70, 600 70, 620 140 C 636 210, 560 250, 520 230" delay={1.6} width={3} />
      <Pen d="M548 248 C 552 270, 546 292, 540 300" delay={2.2} width={3} />
      <Label x={430} y={64} delay={2.4} size={26}>
        No shared record
      </Label>
    </g>
  );
}

function ScenePrograms() {
  const card = (x: number, delay: number, title: string, dots: number, ring: number) => (
    <g key={title}>
      <Pen d={`M${x} 90 C ${x + 20} 78, ${x + 150} 76, ${x + 180} 96 C ${x + 190} 180, ${x + 176} 280, ${x + 168} 300 C ${x + 90} 312, ${x + 16} 304, ${x + 8} 286 C ${x - 6} 190, ${x - 2} 110, ${x} 90`} delay={delay} />
      <Label x={x + 24} y={132} delay={delay + 0.45} size={24}>
        {title}
      </Label>
      {Array.from({ length: dots }, (_, index) => {
        const col = index % 4;
        const row = Math.floor(index / 4);
        const dx = x + 28 + col * 36;
        const dy = 168 + row * 34;
        return <Pen key={index} d={`M${dx} ${dy} h18 v16 h-18 z`} delay={delay + 0.7 + index * 0.08} width={1.7} />;
      })}
      <Pen
        d={`M${x + 16} 158 C ${x + 40} 150, ${x + 18 + ring * 36} 150, ${x + 36 + ring * 36} 176 C ${x + 48 + ring * 36} 230, ${x + 20} 248, ${x + 18} 210 C ${x + 8} 180, ${x + 10} 164, ${x + 16} 158`}
        delay={delay + 1.5}
        width={2.2}
      />
    </g>
  );
  return (
    <g>
      {card(36, 0.1, "Privacy", 8, 2)}
      {card(250, 0.35, "Cookies", 6, 2)}
      {card(470, 0.6, "Access", 8, 3)}
      <Label x={180} y={360} delay={2.3} size={26}>
        Same retailer. Different sites in scope.
      </Label>
    </g>
  );
}

function SceneRespond() {
  return (
    <g>
      <Pen d="M90 48 C 140 40, 520 42, 620 58 C 636 150, 630 300, 610 340 C 400 358, 140 352, 100 332 C 72 250, 74 90, 90 48" delay={0.05} />
      <Label x={130} y={100} delay={0.5} size={26}>
        Harbor & Pine · Privacy notice
      </Label>
      <Pen d="M140 140 h22 v18 h-22 z" delay={0.8} width={2} />
      <Pen d="M146 150 l6 6 l12 -14" delay={1.15} width={2.4} />
      <Label x={180} y={156} delay={0.9}>
        Attest — the notice is current
      </Label>
      <Pen d="M140 196 h22 v18 h-22 z" delay={1.2} width={2} />
      <Label x={180} y={212} delay={1.3}>
        Exception — ends 15 Aug
      </Label>
      <Pen d="M140 250 h22 v18 h-22 z" delay={1.5} width={2} />
      <Label x={180} y={266} delay={1.6}>
        Exemption — still reviewed
      </Label>
      <Pen d="M140 310 C 200 300, 340 304, 400 318" delay={2} />
      <Label x={140} y={348} delay={2.2} size={24}>
        Morgan Hale, site owner
      </Label>
    </g>
  );
}

function SceneReview() {
  return (
    <g>
      <Pen d="M70 70 C 120 58, 430 60, 470 78 C 484 160, 470 250, 450 270 C 280 286, 90 278, 74 250 C 54 170, 58 90, 70 70" delay={0.1} />
      <Label x={100} y={120} delay={0.6}>
        Pending review
      </Label>
      <Label x={100} y={170} delay={0.9} size={24}>
        “Notice matches the template.”
      </Label>
      <Pen d="M100 190 C 180 184, 360 188, 420 200" delay={1.2} />
      <g className="stamp" style={{ animationDelay: "1.7s" }}>
        <circle cx="560" cy="150" r="62" fill="none" stroke="#9a4522" strokeWidth="4" />
        <circle cx="560" cy="150" r="50" fill="none" stroke="#9a4522" strokeWidth="2" />
        <text x="518" y="158" fill="#9a4522" fontSize="22" fontFamily="var(--font-hand), cursive">
          Approved
        </text>
      </g>
      <g className="stamp" style={{ animationDelay: "2.4s" }}>
        <rect x="470" y="250" width="180" height="54" rx="6" fill="none" stroke="#7c2a24" strokeWidth="3" transform="rotate(-6 560 277)" />
        <text x="500" y="284" fill="#7c2a24" fontSize="24" fontFamily="var(--font-hand), cursive">
          Rejected
        </text>
      </g>
      <Label x={80} y={340} delay={2.6} size={22}>
        A comment is required. The record stores who and when.
      </Label>
    </g>
  );
}

function SceneSupersede() {
  return (
    <g>
      <Pen d="M60 80 C 90 70, 250 68, 280 90 C 292 180, 270 280, 250 300 C 160 314, 70 306, 58 280 C 42 190, 48 100, 60 80" delay={0.1} />
      <Label x={86} y={130} delay={0.55} size={26}>
        Exception
      </Label>
      <Label x={86} y={170} delay={0.8} size={22}>
        blocking the site
      </Label>
      <Pen d="M340 150 C 390 140, 430 160, 470 150" delay={1.1} width={2.4} />
      <Pen d="M450 138 l22 12 l-24 10" delay={1.35} width={2.4} />
      <Pen d="M500 70 C 540 58, 680 60, 690 96 C 700 180, 676 280, 650 300 C 560 316, 510 300, 500 270 C 486 180, 490 96, 500 70" delay={1.2} />
      <Label x={530} y={150} delay={1.7} size={26}>
        Attestation
      </Label>
      <Label x={70} y={250} delay={2} size={30}>
        Superseded
      </Label>
      <Label x={70} y={360} delay={2.3} size={22}>
        Owner, privacy contact, or lead. The old request stays.
      </Label>
    </g>
  );
}

function SceneExpire() {
  return (
    <g>
      <Pen d="M60 60 h150 v130 h-150 z" delay={0.1} />
      <Pen d="M60 96 h150" delay={0.4} />
      <Label x={78} y={86} delay={0.5} size={22}>
        +365 days
      </Label>
      <Label x={78} y={150} delay={0.8} size={24}>
        Approved
      </Label>
      <Pen d="M74 142 C 120 150, 180 138, 210 146" delay={1.3} width={2.6} />
      <Label x={250} y={150} delay={1.5} size={34}>
        Expired
      </Label>
      {[
        ["Retail", 150, 0.7],
        ["Marketing", 118, 0.55],
        ["Support", 132, 0.62],
        ["Corporate", 70, 0.45],
      ].map(([name, width, delay], index) => (
        <g key={String(name)}>
          <Label x={60} y={230 + index * 40} delay={1.6 + index * 0.1} size={22}>
            {String(name)}
          </Label>
          <rect
            className="bar-grow"
            x={190}
            y={212 + index * 40}
            width={Number(width)}
            height={16}
            fill="#1c4536"
            style={{ animationDelay: `${Number(delay) + 1.8}s` }}
          />
        </g>
      ))}
    </g>
  );
}

const SCENES = [SceneGap, ScenePrograms, SceneRespond, SceneReview, SceneSupersede, SceneExpire];

export function ExplainerFrame({ index, staticFrame = false }: { index: number; staticFrame?: boolean }) {
  const Scene = SCENES[index] ?? SceneGap;
  return (
    <svg viewBox="0 0 720 400" role="img" className={staticFrame ? "is-static" : undefined} aria-label={EXPLAINER_SCENES[index]?.title}>
      <Scene />
    </svg>
  );
}

function sceneAt(elapsed: number): number {
  let cursor = 0;
  for (let index = 0; index < EXPLAINER_SCENES.length; index += 1) {
    cursor += EXPLAINER_SCENES[index].seconds;
    if (elapsed < cursor) return index;
  }
  return EXPLAINER_SCENES.length - 1;
}

export function ExplainerPlayer() {
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [run, setRun] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!playing || reduced) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      setElapsed((value) => {
        const next = value + delta;
        if (next >= EXPLAINER_DURATION_SECONDS) {
          setPlaying(false);
          return EXPLAINER_DURATION_SECONDS;
        }
        return next;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, reduced, run]);

  const index = sceneAt(elapsed);
  const scene = EXPLAINER_SCENES[index];
  const width = Math.min(100, (elapsed / EXPLAINER_DURATION_SECONDS) * 100);

  return (
    <div className={playing ? "player" : "player is-paused"} data-testid="explainer">
      <div className="player-stage">
        <ExplainerFrame key={`${run}-${index}`} index={index} />
      </div>
      <div className="player-caption">
        <div className="progress" aria-hidden="true">
          <span style={{ width: `${width}%` }} />
        </div>
        <p>
          <strong>
            Drawing {index + 1} of {EXPLAINER_SCENES.length}: {scene.title}
          </strong>{" "}
          <span className="muted">
            {Math.min(EXPLAINER_DURATION_SECONDS, Math.round(elapsed))}s / {EXPLAINER_DURATION_SECONDS}s
          </span>
        </p>
        <p>{scene.narration}</p>
        <div className="actions">
          <button type="button" className="secondary" onClick={() => setPlaying((value) => !value)}>
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setElapsed(0);
              setRun((value) => value + 1);
              setPlaying(true);
            }}
          >
            Replay
          </button>
        </div>
      </div>
    </div>
  );
}

export function ExplainerStoryboard() {
  return (
    <div className="storyboard" data-testid="storyboard">
      {EXPLAINER_SCENES.map((scene, index) => (
        <figure className="story-frame" key={scene.id}>
          <ExplainerFrame index={index} staticFrame />
          <figcaption>
            <strong>
              {index + 1}. {scene.title}
            </strong>
            <br />
            {scene.narration}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
