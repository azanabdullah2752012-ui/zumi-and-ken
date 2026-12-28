import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  CameraPresetId,
  DEFAULT_ZUMI_ADJUSTMENTS,
  DEFAULT_ZUMI_VISIBILITY,
  StudioPreviewAnim,
  ZumiHeadAdjustments,
  ZumiHeadPartVisibility,
} from '../characters/shared/types/characterTypes';
import { CharacterViewer3D } from './CharacterViewer3D';
import { StudioControls3D } from './StudioControls3D';
import './studio3d.css';

interface CharacterStudio3DProps {
  onClose: () => void;
}

export function CharacterStudio3D({ onClose }: CharacterStudio3DProps) {
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('threeQuarter');
  const [cameraPresetNonce, setCameraPresetNonce] = useState(0);
  const [previewAnim, setPreviewAnim] = useState<StudioPreviewAnim>('idle');
  const [blinkSignal, setBlinkSignal] = useState(0);
  const [visibility, setVisibility] = useState<ZumiHeadPartVisibility>(DEFAULT_ZUMI_VISIBILITY);
  const [adjustments, setAdjustments] = useState<ZumiHeadAdjustments>(DEFAULT_ZUMI_ADJUSTMENTS);
  const [showRefOverlay, setShowRefOverlay] = useState(false);

  const handleSelectCamera = (id: CameraPresetId) => {
    setCameraPreset(id);
    setCameraPresetNonce((n) => n + 1);
  };

  const handleTogglePart = (key: keyof ZumiHeadPartVisibility) => {
    setVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleChangeAdjustment = <K extends keyof ZumiHeadAdjustments>(
    key: K,
    value: ZumiHeadAdjustments[K]
  ) => {
    setAdjustments((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetAdjustments = () => {
    setAdjustments(DEFAULT_ZUMI_ADJUSTMENTS);
    setVisibility(DEFAULT_ZUMI_VISIBILITY);
    setPreviewAnim('idle');
    handleSelectCamera('threeQuarter');
  };

  return (
    <div className="studio3d-shell" role="region" aria-label="3D Character Studio">
      {/* Subtle floating top bar preserving open canvas depth */}
      <header className="studio3d-header">
        <button type="button" className="studio3d-back-btn" onClick={onClose}>
          <ArrowLeft size={16} />
          <span>Back to World</span>
        </button>

        <div className="studio3d-title-block">
          <span className="studio3d-eyebrow">Milestone 01 · Sculpt Prototype</span>
          <h1>Zumi — 3D Head Studio</h1>
        </div>

        <div className="studio3d-status-chip">
          <span className="studio3d-status-dot" />
          <span>Interactive WebGL</span>
        </div>
      </header>

      <main className="studio3d-workspace">
        <div className="studio3d-stage">
          <CharacterViewer3D
            cameraPreset={cameraPreset}
            cameraPresetNonce={cameraPresetNonce}
            visibility={visibility}
            adjustments={adjustments}
            previewAnim={previewAnim}
            blinkSignal={blinkSignal}
          />

          {/* Compact hint pill */}
          <div className="studio3d-hint">Drag to orbit · Scroll to zoom · Right-drag to pan</div>

          {/* Optional non-destructive reference sheet peek */}
          {showRefOverlay && (
            <div className="studio3d-ref-card">
              <div className="studio3d-ref-label">Reference Guide (Not Used in 3D Mesh)</div>
              <img
                src="/studio-refs/zumi-reference.jpg"
                alt="Zumi original character reference sheet"
              />
            </div>
          )}
        </div>

        <StudioControls3D
          cameraPreset={cameraPreset}
          onSelectCamera={handleSelectCamera}
          previewAnim={previewAnim}
          onSelectAnim={setPreviewAnim}
          onTriggerBlink={() => setBlinkSignal((n) => n + 1)}
          visibility={visibility}
          onTogglePart={handleTogglePart}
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
