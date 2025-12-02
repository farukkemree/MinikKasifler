import React, { useState, useEffect } from 'react';
import { speak } from '../utils/tts';

interface Props {
  characterImage: string | null;
  onBack: () => void;
}

export const GameStory: React.FC<Props> = ({ characterImage, onBack }) => {
  const [scene, setScene] = useState(0);

  const scenes = [
    {
      bg: 'bg-indigo-900',
      text: "Karakterimiz uzayda kayboldu. Eve gitmek için roket bulması lazım. Roketi bul!",
      targetEmoji: '🚀',
      targetPos: 'top-20 right-10',
      decor: ['⭐', '🪐', '☄️']
    },
    {
      bg: 'bg-blue-300',
      text: "Şimdi dünyaya indik. Karnı çok acıktı. Ona bir pizza bul!",
      targetEmoji: '🍕',
      targetPos: 'bottom-32 left-10',
      decor: ['☁️', '🌲', '🏡']
    },
    {
      bg: 'bg-yellow-200',
      text: "Karnı doydu. Şimdi uyumak istiyor. Yatağı bul!",
      targetEmoji: '🛏️',
      targetPos: 'top-1/3 left-1/3',
      decor: ['🧸', '⏰', '🖼️']
    }
  ];

  useEffect(() => {
    if (scene < scenes.length) {
      speak(scenes[scene].text);
    }
  }, [scene]);

  const handleNext = () => {
    speak("Harika! Yolu buldun!");
    if (scene < scenes.length - 1) {
      setTimeout(() => setScene(s => s + 1), 2000);
    } else {
      setTimeout(() => {
        speak("Hikaye bitti! Karakterin çok mutlu.");
        onBack();
      }, 2000);
    }
  };

  const current = scenes[scene];

  return (
    <div className={`w-full h-full transition-colors duration-1000 ${current.bg} relative overflow-hidden`}>
      <button onClick={onBack} className="absolute top-4 left-4 text-4xl z-50 bg-white rounded-full p-2">🔙</button>

      {/* Decorations */}
      {current.decor.map((d, i) => (
        <div key={i} className="absolute text-6xl opacity-70 animate-pulse" style={{
            top: `${Math.random() * 80}%`,
            left: `${Math.random() * 80}%`
        }}>{d}</div>
      ))}

      {/* User Character */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 transition-all duration-1000 z-20">
         <div className="bg-white p-1 rounded-full border-4 border-white shadow-xl">
            {characterImage ? (
                <img src={characterImage} className="w-24 h-24 rounded-full bg-white" alt="Karakter" />
            ) : (
                <span className="text-6xl">👤</span>
            )}
         </div>
      </div>

      {/* Target Interaction */}
      <button
        onClick={handleNext}
        className={`absolute ${current.targetPos} text-7xl animate-bounce cursor-pointer z-30 filter drop-shadow-lg transition hover:scale-125`}
      >
        {current.targetEmoji}
      </button>

    </div>
  );
};