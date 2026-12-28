import React, { useState } from 'react';
import { ArrowLeft, Eye, FlipHorizontal2, ZoomIn, ZoomOut } from 'lucide-react';
import { PetAnimState } from '../types/pet';
import { KenRig } from './rig/KenRig';
import { ZumiRig } from './rig/ZumiRig';

interface CharacterStudioProps {
  onClose: () => void;
}

const STUDIO_ANIMS: PetAnimState[] = [
  'idle',
  'walk',
  'run',
  'jump',
  'sleep',
  'eat',
  'play',
  'happy',
  'sad',
  'curious',
  'interact',
];

export const CharacterStudio: React.FC<CharacterStudioProps> = ({ onClose }) => {
  const [anim, setAnim] = useState<PetAnimState>('idle');
  const [flipped, setFlipped] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [blinkPulse, setBlinkPulse] = useState(false);

  const rigSize = zoomed ? 340 : 280;

  const triggerBlink = () => {
    setBlinkPulse(true);
    window.setTimeout(() => setBlinkPulse(false), 260);
  };

  return (
    <div className="studio-page" role="region" aria-label="Character Design and Comparison Studio">
      <header className="studio-header">
        <button type="button" className="studio-back-btn" onClick={onClose}>
          <ArrowLeft size={16} />
          <span>Back to Little World</span>
        </button>

        <div className="studio-title-wrap">
          <h1>Character Design Studio</h1>
          <span>Original references vs. articulated FK rigs</span>
        </div>

        <div className="studio-tools">
          <button type="button" className="util-pill" onClick={triggerBlink} title="Trigger live eyelid blink">
            <Eye size={14} />
            <span>Blink</span>
          </button>
          <button
            type="button"
            className={`util-pill ${flipped ? 'studio-active-pill' : ''}`}
            onClick={() => setFlipped((v) => !v)}
          >
            <FlipHorizontal2 size={14} />
            <span>Flip</span>
          </button>
          <button
            type="button"
            className={`util-pill ${zoomed ? 'studio-active-pill' : ''}`}
            onClick={() => setZoomed((v) => !v)}
          >
            {zoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
            <span>{zoomed ? '1×' : '1.2×'}</span>
          </button>
        </div>
      </header>

      {/* Animation State Preview Controls */}
      <div className="studio-anim-bar" role="toolbar" aria-label="Studio animation controls">
        {STUDIO_ANIMS.map((st) => (
          <button
            key={st}
            type="button"
            className={`demo-chip ${anim === st ? 'is-active' : ''}`}
            onClick={() => setAnim(st)}
            aria-pressed={anim === st}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Zumi LEFT | Ken RIGHT — Large Model + Original Reference Side-by-Side */}
      <main className="studio-compare-grid">
        {/* ZUMI COLUMN */}
        <section className="studio-col" aria-label="Zumi comparison">
          <div className="studio-col-head">
            <h2>Zumi</h2>
            <span className="studio-badge">Fluffy Lumori · {anim}</span>
          </div>

          <div className="studio-stage-card">
            <div className="studio-stage-label">Recreated Animated Rig</div>
            <div
              className="studio-rig-box"
              style={{ transform: flipped ? 'scaleX(-1)' : undefined }}
            >
              <ZumiRig
                animState={anim}
                isBlinking={blinkPulse}
                lookDir={0}
                reducedMotion={false}
                size={rigSize}
              />
            </div>
          </div>

          <div className="studio-ref-card">
            <div className="studio-stage-label">Original Reference (Guide Only — Not Used as Sprite)</div>
            <img
              src="/studio-refs/zumi-reference.jpg"
              alt="Original uploaded reference sheet for Zumi"
              className="studio-ref-img"
            />
          </div>
        </section>

        {/* KEN COLUMN */}
        <section className="studio-col" aria-label="Ken comparison">
          <div className="studio-col-head">
            <h2>Ken</h2>
            <span className="studio-badge">Void Lumori · {anim}</span>
          </div>

          <div className="studio-stage-card">
            <div className="studio-stage-label">Recreated Animated Rig</div>
            <div
              className="studio-rig-box"
              style={{ transform: flipped ? 'scaleX(-1)' : undefined }}
            >
              <KenRig
                animState={anim}
                isBlinking={blinkPulse}
                lookDir={0}
                reducedMotion={false}
                size={rigSize}
              />
            </div>
          </div>

          <div className="studio-ref-card">
            <div className="studio-stage-label">Original Reference (Guide Only — Not Used as Sprite)</div>
            <img
              src="/studio-refs/ken-reference.jpg"
              alt="Original uploaded reference sheet for Ken"
              className="studio-ref-img"
            />
          </div>
        </section>
      </main>

      {/* Structured Side-by-Side Comparison Table */}
      <section className="studio-table-card" aria-label="Feature comparison summary">
        <table className="studio-table">
          <thead>
            <tr>
              <th>Original Reference</th>
              <th>Recreated Character</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Zumi reference:</strong> Squat fluffy indigo-plum body, huge layered lilac cheek tufts &amp; chest mane, 2 dusky-violet horns, vertical white forehead star, dark front paws / pale lilac back paws, gold star collar, giant crescent star tail.</td>
              <td><strong>Zumi model:</strong> Articulated puffball torso, multi-layer feathery cheek ruffs, billowing chest mane, dusky-violet curved horns, vertical 4-pt forehead star, dark front / pale lilac toe-bean back paws, beveled gold star collar, 3-segment crescent star tail, real blinking eyes &amp; chewing mouth.</td>
            </tr>
            <tr>
              <td><strong>Ken reference:</strong> Sleek obsidian wolf-fox-lynx body with violet rim highlight, messy spiky forehead bangs, extra-long swept-back ears, sharp silver cheek flares, jagged chest ruff, 4-pt star flank markings, floating thin silver halo, slender flame-tip tail, crystalline violet wings.</td>
              <td><strong>Ken model:</strong> Articulated sleek torso with violet rim lighting, messy bangs over upper brows, extra-long fennec/lynx ears, sharp horizontal cheek flares, cascading chest ruff, 4-pt silver flank/thigh stars, independent bobbing halo, 4-segment tail with flickering violet flame tip, unfurling crystalline wings, real glowing feline eyes.</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  );
};
