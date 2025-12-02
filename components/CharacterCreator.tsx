import React, { useRef, useState, useEffect } from 'react';
import { speak } from '../utils/tts';

interface Props {
  onSave: (imageData: string) => void;
}

export const CharacterCreator: React.FC<Props> = ({ onSave }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(5);
  const isDrawing = useRef(false);

  useEffect(() => {
    // Initialize canvas with white background
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
    
    // Delayed instruction
    const timer = setTimeout(() => {
        speak("Buraya kendi yüzünü çizebilirsin. Renkleri kullanmayı unutma!");
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    isDrawing.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDraw = () => {
    isDrawing.current = false;
  };

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const handleSave = () => {
    if (canvasRef.current) {
      onSave(canvasRef.current.toDataURL());
    }
  };

  return (
    <div className="flex flex-col items-center w-full h-full p-4 bg-purple-100">
      <div className="bg-white p-2 rounded-2xl shadow-lg mb-4">
        <canvas
          ref={canvasRef}
          width={320}
          height={320}
          className="bg-white touch-none rounded-xl border-4 border-dashed border-purple-300 cursor-crosshair"
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />
      </div>

      <div className="flex gap-4 mb-6">
        {['#000000', '#FF0000', '#0000FF', '#00FF00', '#FFA500', '#FFFF00'].map((c) => (
          <button
            key={c}
            onClick={() => {
                setColor(c);
                setLineWidth(5);
                speak("Bu rengi seçtin");
            }}
            className={`w-12 h-12 rounded-full border-4 shadow-md transform transition active:scale-90 ${color === c && lineWidth === 5 ? 'scale-110 border-gray-800' : 'border-white'}`}
            style={{ backgroundColor: c }}
          />
        ))}
        <button
            onClick={() => {
                setColor('#ffffff');
                setLineWidth(20);
                speak("Silgi");
            }}
            className={`w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center border-4 shadow-md ${color === '#ffffff' ? 'border-gray-800 scale-110' : 'border-white'}`}
        >
            🧼
        </button>
      </div>

      <button
        onClick={handleSave}
        className="bg-green-500 hover:bg-green-600 text-white rounded-full px-12 py-4 text-3xl font-bold shadow-xl border-b-8 border-green-700 active:border-b-0 active:translate-y-2 transition-all"
      >
        TAMAM 👍
      </button>
    </div>
  );
};