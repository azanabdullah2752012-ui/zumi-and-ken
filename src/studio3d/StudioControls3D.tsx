import { Eye, EyeOff, RotateCcw, Sparkles } from 'lucide-react';
import {
  CameraPresetId,
  CharacterSelection,
  KenHeadPartVisibility,
  StudioPreviewAnim,
  ZUMI_HEAD_CAMERA_PRESETS,
  ZumiHeadAdjustments,
  ZumiPartVisibility,
} from '../characters/shared/types/characterTypes';

interface StudioControls3DProps {
  activeCharacter: CharacterSelection;
  cameraPreset: CameraPresetId;
  onSelectCamera: (id: CameraPresetId) => void;
  previewAnim: StudioPreviewAnim;
  onSelectAnim: (anim: StudioPreviewAnim) => void;
  onTriggerBlink: () => void;
  zumiVisibility: ZumiPartVisibility;
  onToggleZumiPart: (key: keyof ZumiPartVisibility) => void;
  kenVisibility: KenHeadPartVisibility;
  onToggleKenPart: (key: keyof KenHeadPartVisibility) => void;
  adjustments: ZumiHeadAdjustments;
  onChangeAdjustment: <K extends keyof ZumiHeadAdjustments>(
    key: K,
    value: ZumiHeadAdjustments[K]
  ) => void;
  onResetAdjustments: () => void;
  showRefOverlay: boolean;
  onToggleRefOverlay: () => void;
}

const BODY_PART_LABELS: { key: keyof ZumiPartVisibility; label: string }[] = [
  { key: 'body', label: 'Body' },
  { key: 'chestRuff', label: 'Chest Ruff' },
  { key: 'frontLegs', label: 'Front Legs' },
  { key: 'backLegs', label: 'Back Legs' },
  { key: 'tail', label: 'Tail' },
  { key: 'collar', label: 'Collar' },
];

const PART_LABELS: { key: keyof ZumiPartVisibility; label: string }[] = [
  { key: 'cranium', label: 'Head Form' },
  { key: 'crownFur', label: 'Crown Fur' },
  { key: 'horns', label: 'Horns' },
  { key: 'cheekTufts', label: 'Cheek Tufts' },
  { key: 'ears', label: 'Ears & Plumes' },
  { key: 'eyes', label: 'Eyes' },
  { key: 'eyelids', label: 'Eyelids & Lashes' },
  { key: 'foreheadStar', label: 'Forehead Star' },
  { key: 'muzzle', label: 'Nose & Mouth' },
];

const ANIM_OPTIONS: { id: StudioPreviewAnim; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'blink', label: 'Blink' },
  { id: 'lookAround', label: 'Look' },
  { id: 'static', label: 'Static' },
];

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
  suffix?: string;
}

function SliderRow({ label, value, min, max, step, onChange, suffix = '' }: SliderRowProps) {
  return (
    <label className="studio3d-slider-row">
      <div className="studio3d-slider-meta">
        <span>{label}</span>
        <span className="studio3d-num">
          {value.toFixed(step < 0.1 ? 2 : 0)}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </label>
  );
}

export function StudioControls3D({
  activeCharacter,
  cameraPreset,
  onSelectCamera,
  previewAnim,
  onSelectAnim,
  onTriggerBlink,
  zumiVisibility,
  onToggleZumiPart,
  kenVisibility,
  onToggleKenPart,
  adjustments,
  onChangeAdjustment,
  onResetAdjustments,
  showRefOverlay,
  onToggleRefOverlay,
}: StudioControls3DProps) {
  const isKen = activeCharacter === 'ken';
  return (
    <aside className="studio3d-inspector" aria-label="3D Character Inspector">
      <section className="studio3d-panel-section">
        <div className="studio3d-section-head">
          <h3>Camera Angle</h3>
          <button
            type="button"
            className={`studio3d-mini-btn ${showRefOverlay ? 'is-active' : ''}`}
            onClick={onToggleRefOverlay}
          >
            {showRefOverlay ? 'Hide Ref' : 'Show Ref'}
          </button>
        </div>
        <div className="studio3d-chip-grid">
          {(Object.keys(ZUMI_HEAD_CAMERA_PRESETS) as CameraPresetId[]).map((id) => (
            <button
              key={id}
              type="button"
              className={`studio3d-chip ${cameraPreset === id ? 'is-active' : ''}`}
              onClick={() => onSelectCamera(id)}
              aria-pressed={cameraPreset === id}
            >
              {ZUMI_HEAD_CAMERA_PRESETS[id].label}
            </button>
          ))}
        </div>
      </section>

      <section className="studio3d-panel-section">
        <div className="studio3d-section-head">
          <h3>Preview Motion</h3>
          <button type="button" className="studio3d-mini-btn" onClick={onTriggerBlink}>
            <Sparkles size={12} />
            <span>Blink</span>
          </button>
        </div>
        <div className="studio3d-chip-grid">
          {ANIM_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`studio3d-chip ${previewAnim === opt.id ? 'is-active' : ''}`}
              onClick={() => onSelectAnim(opt.id)}
              aria-pressed={previewAnim === opt.id}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {isKen ? (
        <>
          <section className="studio3d-panel-section">
            <div className="studio3d-section-head">
              <h3>Body Parts</h3>
              <button type="button" className="studio3d-mini-btn" onClick={onResetAdjustments}>
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            </div>
            <div className="studio3d-parts-list">
              {(
                [
                  { key: 'body', label: 'Body & Mane' },
                  { key: 'legs', label: 'Legs & Paws' },
                  { key: 'tail', label: 'Flame Tail' },
                  { key: 'bodyMarkings', label: 'Body Stars' },
                  { key: 'wings', label: 'Energy Wings' },
                ] as const
              ).map(({ key, label }) => {
                const visible = kenVisibility[key];
                return (
                  <button
                    key={key}
                    type="button"
                    className={`studio3d-part-toggle ${visible ? 'is-on' : 'is-off'}`}
                    onClick={() => onToggleKenPart(key)}
                    aria-pressed={visible}
                  >
                    <span>{label}</span>
                    {visible ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="studio3d-panel-section">
            <div className="studio3d-section-head">
              <h3>Head Parts</h3>
            </div>
            <div className="studio3d-parts-list">
              {(
                [
                  { key: 'head', label: 'Head & Muzzle' },
                  { key: 'eyes', label: 'Eyes & Lids' },
                  { key: 'ears', label: 'Lynx Ears' },
                  { key: 'foreheadFur', label: 'Crown & Bangs' },
                  { key: 'cheekRuffs', label: 'Cheek Ruffs' },
                  { key: 'starMarkings', label: 'Face Stars' },
                  { key: 'halo', label: 'Celestial Halo' },
                ] as const
              ).map(({ key, label }) => {
                const visible = kenVisibility[key];
                return (
                  <button
                    key={key}
                    type="button"
                    className={`studio3d-part-toggle ${visible ? 'is-on' : 'is-off'}`}
                    onClick={() => onToggleKenPart(key)}
                    aria-pressed={visible}
                  >
                    <span>{label}</span>
                    {visible ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                );
              })}
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="studio3d-panel-section">
            <div className="studio3d-section-head">
              <h3>Body Parts</h3>
            </div>
            <div className="studio3d-parts-list">
              {BODY_PART_LABELS.map(({ key, label }) => {
                const visible = zumiVisibility[key];
                return (
                  <button
                    key={key}
                    type="button"
                    className={`studio3d-part-toggle ${visible ? 'is-on' : 'is-off'}`}
                    onClick={() => onToggleZumiPart(key)}
                    aria-pressed={visible}
                  >
                    <span>{label}</span>
                    {visible ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="studio3d-panel-section">
            <div className="studio3d-section-head">
              <h3>Head Parts</h3>
            </div>
            <div className="studio3d-parts-list">
              {PART_LABELS.map(({ key, label }) => {
                const visible = zumiVisibility[key];
                return (
                  <button
                    key={key}
                    type="button"
                    className={`studio3d-part-toggle ${visible ? 'is-on' : 'is-off'}`}
                    onClick={() => onToggleZumiPart(key)}
                    aria-pressed={visible}
                  >
                    <span>{label}</span>
                    {visible ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="studio3d-panel-section">
            <div className="studio3d-section-head">
              <h3>Sculpt Adjustments</h3>
              <button type="button" className="studio3d-mini-btn" onClick={onResetAdjustments}>
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            </div>

            <div className="studio3d-sliders">
          <SliderRow
            label="Head Width"
            value={adjustments.headWidth}
            min={0.85}
            max={1.2}
            step={0.01}
            onChange={(v) => onChangeAdjustment('headWidth', v)}
          />
          <SliderRow
            label="Eye Scale"
            value={adjustments.eyeScale}
            min={0.8}
            max={1.25}
            step={0.01}
            onChange={(v) => onChangeAdjustment('eyeScale', v)}
          />
          <SliderRow
            label="Eye Spacing"
            value={adjustments.eyeSpacing}
            min={0.82}
            max={1.18}
            step={0.01}
            onChange={(v) => onChangeAdjustment('eyeSpacing', v)}
          />
          <SliderRow
            label="Eyelid Open"
            value={adjustments.eyelidOpen}
            min={0}
            max={1}
            step={0.01}
            onChange={(v) => onChangeAdjustment('eyelidOpen', v)}
          />
          <SliderRow
            label="Gaze X"
            value={adjustments.lookX}
            min={-1}
            max={1}
            step={0.02}
            onChange={(v) => onChangeAdjustment('lookX', v)}
          />
          <SliderRow
            label="Gaze Y"
            value={adjustments.lookY}
            min={-1}
            max={1}
            step={0.02}
            onChange={(v) => onChangeAdjustment('lookY', v)}
          />
          <SliderRow
            label="Horn Scale"
            value={adjustments.hornScale}
            min={0.75}
            max={1.35}
            step={0.01}
            onChange={(v) => onChangeAdjustment('hornScale', v)}
          />
          <SliderRow
            label="Horn Tilt"
            value={adjustments.hornTilt}
            min={-18}
            max={18}
            step={1}
            suffix="°"
            onChange={(v) => onChangeAdjustment('hornTilt', v)}
          />
          <SliderRow
            label="Cheek Spread"
            value={adjustments.cheekSpread}
            min={0.8}
            max={1.22}
            step={0.01}
            onChange={(v) => onChangeAdjustment('cheekSpread', v)}
          />
          <SliderRow
            label="Crown Scale"
            value={adjustments.crownScale}
            min={0.78}
            max={1.25}
            step={0.01}
            onChange={(v) => onChangeAdjustment('crownScale', v)}
          />
          <SliderRow
            label="Ear Scale"
            value={adjustments.earScale}
            min={0.75}
            max={1.25}
            step={0.01}
            onChange={(v) => onChangeAdjustment('earScale', v)}
          />
          <SliderRow
            label="Star Scale"
            value={adjustments.starScale}
            min={0.7}
            max={1.4}
            step={0.01}
            onChange={(v) => onChangeAdjustment('starScale', v)}
          />
          <SliderRow
            label="Fur Sheen"
            value={adjustments.furSheen}
            min={0.0}
            max={1.0}
            step={0.02}
            onChange={(v) => onChangeAdjustment('furSheen', v)}
          />
          <SliderRow
            label="Fur Roughness"
            value={adjustments.furRoughness}
            min={0.55}
            max={1.0}
            step={0.01}
            onChange={(v) => onChangeAdjustment('furRoughness', v)}
          />
        </div>
      </section>
        </>
      )}
    </aside>
  );
}
