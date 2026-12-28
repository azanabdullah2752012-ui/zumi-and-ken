import React, { useState } from 'react';
import { BookOpen, RotateCcw, Settings2, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { PET_PROFILES, TIME_META } from '../data/catalog';
import { GameSettings, MemoryEntry, PetAnimState, TimePhase } from '../types/pet';
import { KenRig } from './rig/KenRig';
import { ZumiRig } from './rig/ZumiRig';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  memories: MemoryEntry[];
  onClose: () => void;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onReset: () => void;
  onOpenStudio?: () => void;
  onOpenStudio3D?: () => void;
  onOpenSanctuary3D?: () => void;
}

type ModalTab = 'settings' | 'companions' | 'memories';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  memories,
  onClose,
  onUpdateSettings,
  onReset,
  onOpenStudio,
  onOpenStudio3D,
  onOpenSanctuary3D,
}) => {
  const [tab, setTab] = useState<ModalTab>('settings');
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const phases: TimePhase[] = ['morning', 'day', 'sunset', 'night'];

  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Settings and companion info">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'settings'}
              className={`modal-tab ${tab === 'settings' ? 'is-active' : ''}`}
              onClick={() => setTab('settings')}
            >
              <Settings2 size={15} />
              <span>Settings</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'companions'}
              className={`modal-tab ${tab === 'companions' ? 'is-active' : ''}`}
              onClick={() => setTab('companions')}
            >
              <Sparkles size={15} />
              <span>Zumi &amp; Ken</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'memories'}
              className={`modal-tab ${tab === 'memories' ? 'is-active' : ''}`}
              onClick={() => setTab('memories')}
            >
              <BookOpen size={15} />
              <span>Diary</span>
            </button>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close settings">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {tab === 'settings' && (
            <div className="settings-list">
              <div className="setting-row">
                <div>
                  <strong>Cozy Sound Effects</strong>
                  <p>Soft chimes, sparkles, nibbles, and purr feedback.</p>
                </div>
                <button
                  type="button"
                  className={`toggle-btn ${settings.soundEnabled ? 'is-on' : ''}`}
                  onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                  aria-pressed={settings.soundEnabled}
                >
                  {settings.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                  <span>{settings.soundEnabled ? 'On' : 'Muted'}</span>
                </button>
              </div>

              <div className="setting-row">
                <div>
                  <strong>Day / Night Cycle</strong>
                  <p>Follow your local clock or pick a cozy time of day.</p>
                </div>
                <button
                  type="button"
                  className={`toggle-btn ${settings.autoDayNight ? 'is-on' : ''}`}
                  onClick={() => onUpdateSettings({ autoDayNight: !settings.autoDayNight })}
                  aria-pressed={settings.autoDayNight}
                >
                  <span>{settings.autoDayNight ? 'Auto Clock' : 'Manual'}</span>
                </button>
              </div>

              {!settings.autoDayNight && (
                <div className="time-picker-row">
                  {phases.map((phase) => (
                    <button
                      key={phase}
                      type="button"
                      className={`phase-chip ${settings.manualTimePhase === phase ? 'is-active' : ''}`}
                      onClick={() => onUpdateSettings({ manualTimePhase: phase })}
                    >
                      <span>{TIME_META[phase].emoji}</span>
                      <span>{TIME_META[phase].label}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="setting-row">
                <div>
                  <strong>Spontaneous Moments</strong>
                  <p>How often Zumi &amp; Ken wander, play, and cause mischief.</p>
                </div>
                <div className="segmented-control">
                  <button
                    type="button"
                    className={settings.autonomyLevel === 'cozy' ? 'is-active' : ''}
                    onClick={() => onUpdateSettings({ autonomyLevel: 'cozy' })}
                  >
                    Cozy
                  </button>
                  <button
                    type="button"
                    className={settings.autonomyLevel === 'lively' ? 'is-active' : ''}
                    onClick={() => onUpdateSettings({ autonomyLevel: 'lively' })}
                  >
                    Lively
                  </button>
                </div>
              </div>

              <div className="setting-row">
                <div>
                  <strong>Reduced Motion</strong>
                  <p>Calmer idle movement and fewer floating ambient particles.</p>
                </div>
                <button
                  type="button"
                  className={`toggle-btn ${settings.reducedMotion ? 'is-on' : ''}`}
                  onClick={() => onUpdateSettings({ reducedMotion: !settings.reducedMotion })}
                  aria-pressed={settings.reducedMotion}
                >
                  <span>{settings.reducedMotion ? 'On' : 'Off'}</span>
                </button>
              </div>

              <div className="setting-row danger-row">
                <div>
                  <strong>Reset Little World</strong>
                  <p>Clear saved progress, decor, and diary memories from this browser.</p>
                </div>
                {!confirmReset ? (
                  <button
                    type="button"
                    className="reset-btn"
                    onClick={() => setConfirmReset(true)}
                  >
                    <RotateCcw size={15} />
                    <span>Reset</span>
                  </button>
                ) : (
                  <div className="confirm-group">
                    <button
                      type="button"
                      className="reset-confirm-btn"
                      onClick={() => {
                        onReset();
                        setConfirmReset(false);
                        onClose();
                      }}
                    >
                      Yes, Reset
                    </button>
                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={() => setConfirmReset(false)}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'companions' && (
            <div className="companions-wrap">
              {onOpenStudio && (
                <div className="studio-launch-row">
                  <div>
                    <strong>Character Design Studio</strong>
                    <p>Compare Zumi &amp; Ken side-by-side against their original reference sheets and test all 11 animations.</p>
                  </div>
                  <button type="button" className="studio-launch-btn" onClick={onOpenStudio}>
                    <Sparkles size={15} />
                    <span>Open Studio</span>
                  </button>
                </div>
              )}
              {onOpenSanctuary3D && (
                <div className="studio-launch-row">
                  <div>
                    <strong>3D Sanctuary (Zumi &amp; Ken Together)</strong>
                    <p>Visit the floating moonlit 3D island where both 3D Zumi &amp; 3D Ken live together with Twilight, Daylight, and Starlight moods.</p>
                  </div>
                  <button type="button" className="studio-launch-btn" onClick={onOpenSanctuary3D}>
                    <Sparkles size={15} />
                    <span>Enter Sanctuary</span>
                  </button>
                </div>
              )}
              {onOpenStudio3D && (
                <div className="studio-launch-row">
                  <div>
                    <strong>3D Character Studio</strong>
                    <p>Inspect Zumi &amp; Ken up close with orbit controls, lighting presets, and animation previews.</p>
                  </div>
                  <button type="button" className="studio-launch-btn" onClick={onOpenStudio3D}>
                    <Sparkles size={15} />
                    <span>Open 3D Studio</span>
                  </button>
                </div>
              )}
              <div className="companions-grid">
              {(['zumi', 'ken'] as const).map((id) => {
                const p = PET_PROFILES[id];
                return (
                  <article key={id} className="companion-card">
                    <div className="pose-gallery-grid">
                      {(['idle', 'walk', 'run', 'jump', 'sleep'] as PetAnimState[]).map((st) => (
                        <figure key={st} className="pose-thumb">
                          {id === 'zumi' ? (
                            <ZumiRig animState={st} isBlinking={false} lookDir={0} reducedMotion={false} size={56} />
                          ) : (
                            <KenRig animState={st} isBlinking={false} lookDir={0} reducedMotion={false} size={56} />
                          )}
                          <figcaption>{st}</figcaption>
                        </figure>
                      ))}
                    </div>
                    <div className="companion-meta">
                      <h3>{p.name}</h3>
                      <p className="companion-sub">{p.species} · {p.height}</p>
                      <div className="trait-pills">
                        {p.traits.map((t) => (
                          <span key={t} className="trait-pill">{t}</span>
                        ))}
                      </div>
                      <p className="ability-line">
                        <strong>Magic:</strong> {p.abilities.join(', ')}
                      </p>
                    </div>
                  </article>
                );
              })}
              </div>
            </div>
          )}

          {tab === 'memories' && (
            <div className="memories-list">
              {memories.length === 0 ? (
                <p className="empty-state">No memories recorded yet. Play with Zumi &amp; Ken to fill their diary!</p>
              ) : (
                memories.map((m) => (
                  <div key={m.id} className="memory-item">
                    <span className="memory-emoji">{m.emoji}</span>
                    <p className="memory-text">{m.text}</p>
                    <span className="memory-time tabular">{formatTime(m.timestamp)}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
