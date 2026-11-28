
import React, { useState } from 'react';
import { PlayerState, AppSettings } from '../types';
import { Volume2, Pause, Play, VolumeX, Volume1, Music, SlidersHorizontal } from 'lucide-react';

interface MusicPlayerProps {
  playerState: PlayerState;
  onTogglePause: () => void;
  isPaused: boolean;
  settings: AppSettings;
  onVolumeChange: (volume: number) => void;
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({ 
  playerState, 
  onTogglePause, 
  isPaused, 
  settings,
  onVolumeChange
}) => {
  const [showVolume, setShowVolume] = useState(false);

  if (!playerState.trackName) return null;

  return (
    <div className="fixed top-28 left-4 right-4 z-[450] animate-in slide-in-from-top-4 fade-in duration-300">
      <div className="bg-[#181818]/95 backdrop-blur-xl border border-white/10 p-4 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.6)] flex items-center gap-4 relative">
        
        {/* Indicador de Volumen Actual (Solo visual) */}
        {!isPaused && (
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 flex gap-1 items-end h-3">
            {[1, 2, 3, 4].map(i => (
              <div 
                key={i} 
                className="w-1 bg-primary rounded-full animate-bounce" 
                style={{ 
                  height: `${Math.random() * 100}%`, 
                  animationDelay: `${i * 0.1}s`,
                  backgroundColor: settings.primaryColor 
                }} 
              />
            ))}
          </div>
        )}

        {/* Portada o Icono */}
        <div className="shrink-0 relative">
          <div className={`w-14 h-14 rounded-2xl overflow-hidden border-2 transition-all duration-500 ${isPaused ? 'border-white/10 grayscale scale-95' : 'border-primary shadow-lg shadow-primary/20'}`} style={{ borderColor: !isPaused ? settings.primaryColor : undefined }}>
            {playerState.coverUrl ? (
              <img src={playerState.coverUrl} className="w-full h-full object-cover" alt="Cover" />
            ) : (
              <div className="w-full h-full bg-[#282828] flex items-center justify-center">
                <Music className="text-[#B3B3B3]" size={24} />
              </div>
            )}
          </div>
        </div>

        {/* Info de la música */}
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-black text-sm truncate leading-tight">
            {playerState.trackName}
          </h3>
          <p className="text-[#B3B3B3] text-[10px] font-bold uppercase tracking-widest mt-0.5 truncate flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" style={{ backgroundColor: settings.primaryColor }}></span>
            {playerState.zoneName}
          </p>
        </div>

        {/* Controles Separados */}
        <div className="flex items-center gap-2">
          {/* Botón de Volumen (Abre slider) */}
          <button 
            onClick={() => setShowVolume(!showVolume)}
            className={`p-2.5 rounded-2xl transition-all ${showVolume ? 'bg-white text-black' : 'bg-[#282828] text-[#B3B3B3] hover:text-white'}`}
          >
            {settings.volume === 0 ? <VolumeX size={18} /> : <SlidersHorizontal size={18} />}
          </button>

          {/* BOTÓN DE PAUSA PRINCIPAL (Sin afectar volumen) */}
          <button 
            onClick={onTogglePause}
            className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all active:scale-90 shadow-lg"
            style={{ backgroundColor: settings.primaryColor, color: '#000' }}
          >
            {isPaused ? <Play size={24} fill="currentColor" className="ml-0.5" /> : <Pause size={24} fill="currentColor" />}
          </button>
        </div>

        {/* Slider de Volumen Flotante */}
        {showVolume && (
          <div className="absolute top-full mt-2 right-0 bg-[#282828] p-4 rounded-2xl shadow-2xl border border-white/10 w-48 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-3">
              <Volume1 size={16} className="text-[#B3B3B3]" />
              <input 
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={settings.volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="flex-1 h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-primary"
                style={{ accentColor: settings.primaryColor }}
              />
              <Volume2 size={16} className="text-[#B3B3B3]" />
            </div>
            <div className="text-[10px] font-black text-center mt-2 text-[#B3B3B3] uppercase tracking-widest">
              Volumen: {Math.round(settings.volume * 100)}%
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MusicPlayer;
