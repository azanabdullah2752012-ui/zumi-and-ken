import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  CameraPresetId,
  CharacterSelection,
  DEFAULT_KEN_VISIBILITY,
  DEFAULT_ZUMI_ADJUSTMENTS,
  DEFAULT_ZUMI_VISIBILITY,
  KenHeadPartVisibility,
  StudioPreviewAnim,
  ZumiHeadAdjustments,
  ZumiPartVisibility,
} from '../characters/shared/types/characterTypes';
import { CharacterViewer3D } from './CharacterViewer3D';
import { StudioControls3D } from './StudioControls3D';
import './studio3d.css';

interface CharacterStudio3DProps {
  onClose: () => void;
}

export function CharacterStudio3D({ onClose }: CharacterStudio3DProps) {
  const [activeCharacter, setActiveCharacter] = useState<CharacterSelection>('ken');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('threeQuarter');
  const [cameraPresetNonce, setCameraPresetNonce] = useState(0);
  const [previewAnim, setPreviewAnim] = useState<StudioPreviewAnim>('idle');
  const [blinkSignal, setBlinkSignal] = useState(0);
  const [zumiVisibility, setZumiVisibility] = useState<ZumiPartVisibility>(DEFAULT_ZUMI_VISIBILITY);
  const [kenVisibility, setKenVisibility] = useState<KenHeadPartVisibility>(DEFAULT_KEN_VISIBILITY);
  const [adjustments, setAdjustments] = useState<ZumiHeadAdjustments>(DEFAULT_ZUMI_ADJUSTMENTS);
  const [showRefOverlay, setShowRefOverlay] = useState(false);

  const handleSelectCharacter = (char: CharacterSelection) => {
    setActiveCharacter(char);
    setCameraPreset('threeQuarter');
    setCameraPresetNonce((n) => n + 1);
  };

  const handleSelectCamera = (id: CameraPresetId) => {
    setCameraPreset(id);
    setCameraPresetNonce((n) => n + 1);
  };

  const handleToggleZumiPart = (key: keyof ZumiPartVisibility) => {
    setZumiVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggleKenPart = (key: keyof KenHeadPartVisibility) => {
    setKenVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleChangeAdjustment = <K extends keyof ZumiHeadAdjustments>(
    key: K,
    value: ZumiHeadAdjustments[K]
  ) => {
    setAdjustments((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetAdjustments = () => {
    setAdjustments(DEFAULT_ZUMI_ADJUSTMENTS);
    setZumiVisibility(DEFAULT_ZUMI_VISIBILITY);
    setKenVisibility(DEFAULT_KEN_VISIBILITY);
    setPreviewAnim('idle');
    handleSelectCamera('threeQuarter');
  };

  const isKen = activeCharacter === 'ken';

  return (
    <div className="studio3d-shell" role="region" aria-label="3D Character Studio">
      {/* Subtle floating top bar preserving open canvas depth */}
      <header className="studio3d-header">
        <button type="button" className="studio3d-back-btn" onClick={onClose}>
          <ArrowLeft size={16} />
          <span>Back to World</span>
        </button>

        <div className="studio3d-title-block">
          <span className="studio3d-eyebrow">
            {isKen ? 'Full 3D Model · Void-Born Feline' : 'Milestone 02 · Full Body Sculpt'}
          </span>
          <h1>{isKen ? 'Ken — 3D Character Studio' : 'Zumi — 3D Character Studio'}</h1>
        </div>

        <div className="studio3d-char-switch" role="tablist" aria-label="Select character">
          <button
            type="button"
            role="tab"
            aria-selected={!isKen}
            className={`studio3d-switch-btn ${!isKen ? 'is-active' : ''}`}
            onClick={() => handleSelectCharacter('zumi')}
          >
            Zumi
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isKen}
            className={`studio3d-switch-btn ${isKen ? 'is-active' : ''}`}
            onClick={() => handleSelectCharacter('ken')}
          >
            Ken
          </button>
        </div>
      </header>

      <main className="studio3d-workspace">
        <div className="studio3d-stage">
          <CharacterViewer3D
            activeCharacter={activeCharacter}
            cameraPreset={cameraPreset}
            cameraPresetNonce={cameraPresetNonce}
            zumiVisibility={zumiVisibility}
            kenVisibility={kenVisibility}
            adjustments={adjustments}
            previewAnim={previewAnim}
            blinkSignal={blinkSignal}
          />

          {/* Compact hint pill */}
          <div className="studio3d-hint">Drag to orbit · Scroll to zoom · Right-drag to pan</div>

          {/* Optional non-destructive reference sheet peek */}
          {showRefOverlay && (
            <div className="studio3d-ref-card">
              <div className="studio3d-ref-label">
                {isKen ? 'Ken Reference Guide' : 'Zumi Reference Guide'}
              </div>
              <img
                src={isKen ? '/studio-refs/ken-reference.jpg' : '/studio-refs/zumi-reference.jpg'}
                alt={isKen ? 'Ken original character reference sheet' : 'Zumi original character reference sheet'}
              />
            </div>
          )}
        </div>

        <StudioControls3D
          activeCharacter={activeCharacter}
          cameraPreset={cameraPreset}
          onSelectCamera={handleSelectCamera}
          previewAnim={previewAnim}
          onSelectAnim={setPreviewAnim}
          onTriggerBlink={() => setBlinkSignal((n) => n + 1)}
          zumiVisibility={zumiVisibility}
          onToggleZumiPart={handleToggleZumiPart}
          kenVisibility={kenVisibility}
          onToggleKenPart={handleToggleKenPart}
          adjustments={adjustments}
          onChangeAdjustment={handleChangeAdjustment}
          onResetAdjustments={handleResetAdjustments}
          showRefOverlay={showRefOverlay}
          onToggleRefOverlay={() => setShowRefOverlay((v) => !v)}
        />
      </main>
    </div>
  );
}
