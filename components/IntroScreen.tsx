import React from 'react';
import { Play } from 'lucide-react'; // Using lucide-react just for reference, but implementation uses emoji/svg as requested

interface Props {
  onStart: () => void;
}

export const IntroScreen: React.FC<Props> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center animate-bounce-slow">
      <h1 className="text-6xl mb-8 animate-pulse">👋</h1>
      <button 
        onClick={onStart}
        className="bg-orange-400 hover:bg-orange-500 text-white rounded-full p-12 shadow-xl transform transition hover:scale-110 active:scale-95 border-b-8 border-orange-600"
      >
        <span className="text-6xl block">▶️</span>
        <span className="text-2xl font-bold mt-2 block">BAŞLA</span>
      </button>
      <p className="mt-8 text-sky-600 text-xl font-bold">Sesini açmayı unutma! 🔊</p>
    </div>
  );
};