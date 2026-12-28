import React from 'react';
import { Settings, Sparkles, Star } from 'lucide-react';
import { ROOMS, TIME_META } from '../data/catalog';
import { RoomId, TimePhase } from '../types/pet';

interface TopBarProps {
  room: RoomId;
  timePhase: TimePhase;
  stardust: number;
  bondLevel: number;
  onRoomChange: (room: RoomId) => void;
  onCycleTime: () => void;
  onOpenSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  room,
  timePhase,
  stardust,
  bondLevel,
  onRoomChange,
  onCycleTime,
  onOpenSettings,
}) => {
  const timeInfo = TIME_META[timePhase];

  return (
    <header className="top-bar">
      {/* Brand Mark */}
      <div className="brand-pill">
        <span className="brand-stars" aria-hidden="true">
          <Sparkles size={16} />
        </span>
        <div className="brand-text">
          <h1>Zumi &amp; Ken</h1>
          <span>Little World</span>
        </div>
      </div>

      {/* Compact Room Switcher */}
      <nav className="room-nav" aria-label="Rooms">
        {ROOMS.map((r) => {
          const active = r.id === room;
          return (
            <button
              key={r.id}
              type="button"
              className={`room-tab ${active ? 'is-active' : ''}`}
              onClick={() => onRoomChange(r.id)}
              aria-pressed={active}
            >
              <span aria-hidden="true">{r.emoji}</span>
              <span className="room-tab-label">{r.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right Telemetry & Settings */}
      <div className="top-utils">
        <button
          type="button"
          className="util-pill time-pill"
          onClick={onCycleTime}
          title={`Time: ${timeInfo.label} (click to cycle)`}
          aria-label={`Change time of day, currently ${timeInfo.label}`}
        >
          <span aria-hidden="true">{timeInfo.emoji}</span>
          <span className="util-label">{timeInfo.label}</span>
        </button>

        <div className="util-pill star-pill" title="Stardust for cozy room decor">
          <Star size={14} className="star-icon" />
          <span className="tabular">{stardust}</span>
        </div>

        <div className="util-pill bond-pill" title={`Best friends bond level ${bondLevel}`}>
          <span aria-hidden="true">💜</span>
          <span className="tabular">Lv.{bondLevel}</span>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          title="Settings, References & Memories"
          aria-label="Open settings menu"
        >
          <Settings size={18} />
        </button>
      </div>
    </header>
  );
};
