import React, { useState, useEffect } from 'react';
import { speak } from '../utils/tts';
import { CustomAssets } from '../types';

interface Props {
  currentAssets: CustomAssets;
  onSaveAsset: (key: keyof CustomAssets, colors: any) => void;
  onBack: () => void;
}

// Sub-components for paintable SVGs
const CatSVG = ({ colors, onClickPart }: any) => (
  <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-xl">
      <path d="M50 150 Q100 200 150 150 L150 180 Q100 230 50 180 Z" fill={colors.body} stroke="black" strokeWidth="3" onClick={() => onClickPart('body')} />
      <path d="M40 60 L60 10 L80 60 Z" fill={colors.ears} stroke="black" strokeWidth="3" onClick={() => onClickPart('ears')} />
      <path d="M120 60 L140 10 L160 60 Z" fill={colors.ears} stroke="black" strokeWidth="3" onClick={() => onClickPart('ears')} />
      <circle cx="100" cy="100" r="60" fill={colors.head} stroke="black" strokeWidth="3" onClick={() => onClickPart('head')} />
      <circle cx="80" cy="90" r="5" fill="black" />
      <circle cx="120" cy="90" r="5" fill="black" />
      <circle cx="100" cy="110" r="8" fill={colors.nose} stroke="black" onClick={() => onClickPart('nose')} />
      <line x1="60" y1="110" x2="30" y2="100" stroke="black" strokeWidth="2" />
      <line x1="60" y1="115" x2="30" y2="115" stroke="black" strokeWidth="2" />
      <line x1="140" y1="110" x2="170" y2="100" stroke="black" strokeWidth="2" />
      <line x1="140" y1="115" x2="170" y2="115" stroke="black" strokeWidth="2" />
  </svg>
);

const CarSVG = ({ colors, onClickPart }: any) => (
    <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-xl">
        {/* Wheels */}
        <circle cx="50" cy="150" r="25" fill={colors.wheels} stroke="black" strokeWidth="3" onClick={() => onClickPart('wheels')} />
        <circle cx="150" cy="150" r="25" fill={colors.wheels} stroke="black" strokeWidth="3" onClick={() => onClickPart('wheels')} />
        {/* Body */}
        <path d="M20 150 L180 150 L180 100 L140 60 L60 60 L20 100 Z" fill={colors.body} stroke="black" strokeWidth="3" onClick={() => onClickPart('body')} />
        {/* Window */}
        <path d="M70 70 L130 70 L160 100 L40 100 Z" fill={colors.window} stroke="black" strokeWidth="2" onClick={() => onClickPart('window')} />
    </svg>
);

const RocketSVG = ({ colors, onClickPart }: any) => (
    <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-xl">
        {/* Fire */}
        <path d="M80 160 L100 190 L120 160 Z" fill={colors.fire} onClick={() => onClickPart('fire')} />
        {/* Fins */}
        <path d="M60 140 L40 170 L80 150 Z" fill={colors.fins} stroke="black" strokeWidth="3" onClick={() => onClickPart('fins')} />
        <path d="M140 140 L160 170 L120 150 Z" fill={colors.fins} stroke="black" strokeWidth="3" onClick={() => onClickPart('fins')} />
        {/* Body */}
        <ellipse cx="100" cy="100" rx="40" ry="80" fill={colors.body} stroke="black" strokeWidth="3" onClick={() => onClickPart('body')} />
        {/* Window */}
        <circle cx="100" cy="80" r="20" fill={colors.window} stroke="black" strokeWidth="3" onClick={() => onClickPart('window')} />
    </svg>
);


export const GameColoring: React.FC<Props> = ({ currentAssets, onSaveAsset, onBack }) => {
  const [selectedModel, setSelectedModel] = useState<keyof CustomAssets | null>(null);
  const [tempColors, setTempColors] = useState<any>(null);
  const [selectedColor, setSelectedColor] = useState('#FF0000');

  useEffect(() => {
    speak("Ne boyamak istersin? Araba, Kedi veya Roket seçebilirsin.");
  }, []);

  const handleSelectModel = (model: keyof CustomAssets) => {
    setSelectedModel(model);
    setTempColors({ ...currentAssets[model] });
    speak("Harika seçim! Hadi boyayalım.");
  };

  const handleFill = (part: string) => {
    if (!tempColors) return;
    setTempColors({ ...tempColors, [part]: selectedColor });
    speak("Çok yakıştı!");
  };

  const handleSave = () => {
    if (selectedModel && tempColors) {
        onSaveAsset(selectedModel, tempColors);
        speak("Kaydettim! Bu resmi diğer oyunlarda kullanacağım.");
        setTimeout(onBack, 2000);
    }
  };

  // --- SELECTION SCREEN ---
  if (!selectedModel) {
    return (
        <div className="flex flex-col items-center justify-center h-full w-full p-4 gap-6">
            <button onClick={onBack} className="self-start text-4xl bg-white p-2 rounded-full">🔙</button>
            <h2 className="text-3xl font-bold text-sky-700">Ne Boyayalım?</h2>
            <div className="flex gap-4">
                <button onClick={() => handleSelectModel('car')} className="p-4 bg-white rounded-2xl shadow-xl hover:scale-105 transition">
                    <div className="w-32 h-32"><CarSVG colors={currentAssets.car} onClickPart={() => {}} /></div>
                    <span className="text-2xl font-bold mt-2 block">Araba</span>
                </button>
                <button onClick={() => handleSelectModel('cat')} className="p-4 bg-white rounded-2xl shadow-xl hover:scale-105 transition">
                    <div className="w-32 h-32"><CatSVG colors={currentAssets.cat} onClickPart={() => {}} /></div>
                    <span className="text-2xl font-bold mt-2 block">Kedi</span>
                </button>
                <button onClick={() => handleSelectModel('rocket')} className="p-4 bg-white rounded-2xl shadow-xl hover:scale-105 transition">
                    <div className="w-32 h-32"><RocketSVG colors={currentAssets.rocket} onClickPart={() => {}} /></div>
                    <span className="text-2xl font-bold mt-2 block">Roket</span>
                </button>
            </div>
        </div>
    );
  }

  // --- PAINTING SCREEN ---
  return (
    <div className="flex flex-col items-center justify-between h-full py-4 bg-white">
      <div className="w-full flex justify-between px-4">
          <button onClick={() => setSelectedModel(null)} className="text-4xl bg-gray-100 p-2 rounded-full">🔙</button>
          <button onClick={handleSave} className="text-2xl bg-green-500 text-white px-6 py-2 rounded-full font-bold shadow-lg animate-pulse">
              KAYDET ✅
          </button>
      </div>
      
      <div className="flex-1 w-full max-w-sm flex items-center justify-center p-4">
        {selectedModel === 'cat' && <CatSVG colors={tempColors} onClickPart={handleFill} />}
        {selectedModel === 'car' && <CarSVG colors={tempColors} onClickPart={handleFill} />}
        {selectedModel === 'rocket' && <RocketSVG colors={tempColors} onClickPart={handleFill} />}
      </div>

      {/* Palette */}
      <div className="flex gap-2 p-4 bg-gray-100 rounded-2xl mb-4 shadow-inner overflow-x-auto w-full max-w-md justify-center">
        {['#FF0000', '#FFA500', '#FFFF00', '#008000', '#0000FF', '#4B0082', '#EE82EE', '#A52A2A', '#808080', '#FFFFFF', '#000000'].map((c) => (
          <button
            key={c}
            onClick={() => {
                setSelectedColor(c);
                speak("Boya alındı.");
            }}
            style={{ backgroundColor: c }}
            className={`w-10 h-10 rounded-full border-4 flex-shrink-0 ${selectedColor === c ? 'border-black scale-110' : 'border-white'}`}
          />
        ))}
      </div>
    </div>
  );
};