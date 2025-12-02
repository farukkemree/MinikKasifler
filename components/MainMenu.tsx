import React from 'react';
import { Screen } from '../types';

interface Props {
  characterImage: string | null;
  onSelectGame: (game: Screen) => void;
}

export const MainMenu: React.FC<Props> = ({ characterImage, onSelectGame }) => {
  return (
    <div className="relative w-full max-w-lg h-full p-4 flex flex-col items-center justify-center">
      
      {/* User Character Display */}
      <div className="absolute top-4 left-4 z-10 animate-bounce">
        <div className="bg-white p-2 rounded-full border-4 border-yellow-400 shadow-lg">
            {characterImage ? (
            <img src={characterImage} alt="Sen" className="w-20 h-20 rounded-full object-cover" />
            ) : (
            <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center text-4xl">👤</div>
            )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 w-full mt-10">
        <GameButton 
          icon="🧩" 
          label="ŞİFRE"
          color="bg-pink-400" 
          onClick={() => onSelectGame(Screen.GAME_CODE)} 
          borderColor="border-pink-600"
        />
        <GameButton 
          icon="🃏" 
          label="HAFIZA"
          color="bg-purple-400" 
          onClick={() => onSelectGame(Screen.GAME_MEMORY)} 
          borderColor="border-purple-600"
        />
        <GameButton 
          icon="🎨" 
          label="BOYAMA"
          color="bg-green-400" 
          onClick={() => onSelectGame(Screen.GAME_COLORING)} 
          borderColor="border-green-600"
        />
        <GameButton 
          icon="📖" 
          label="HİKAYE"
          color="bg-orange-400" 
          onClick={() => onSelectGame(Screen.GAME_STORY)} 
          borderColor="border-orange-600"
        />
      </div>
    </div>
  );
};

const GameButton = ({ icon, label, color, onClick, borderColor }: any) => (
  <button
    onClick={onClick}
    className={`${color} ${borderColor} w-full aspect-square rounded-3xl border-b-8 shadow-xl flex flex-col items-center justify-center active:border-b-0 active:translate-y-2 transition-all group`}
  >
    <span className="text-7xl mb-2 group-hover:scale-110 transition-transform">{icon}</span>
    <span className="text-white font-bold text-xl tracking-wider">{label}</span>
  </button>
);