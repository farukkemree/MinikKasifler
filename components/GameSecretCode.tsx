
import React, { useState, useEffect } from 'react';
import { speak } from '../utils/tts';
import { CustomAssets } from '../types';

interface Props {
  onBack: () => void;
  customAssets: CustomAssets;
}

// Mini SVG Renderers for the game board
const MiniCat = ({ colors }: { colors: any }) => (
    <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-sm">
        <path d="M50 150 Q100 200 150 150 L150 180 Q100 230 50 180 Z" fill={colors.body} stroke="black" strokeWidth="6" />
        <path d="M40 60 L60 10 L80 60 Z" fill={colors.ears} stroke="black" strokeWidth="6" />
        <path d="M120 60 L140 10 L160 60 Z" fill={colors.ears} stroke="black" strokeWidth="6" />
        <circle cx="100" cy="100" r="60" fill={colors.head} stroke="black" strokeWidth="6" />
        <circle cx="100" cy="110" r="8" fill={colors.nose} />
    </svg>
);

const MiniCar = ({ colors }: { colors: any }) => (
    <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-sm">
        <circle cx="50" cy="150" r="25" fill={colors.wheels} stroke="black" strokeWidth="6" />
        <circle cx="150" cy="150" r="25" fill={colors.wheels} stroke="black" strokeWidth="6" />
        <path d="M20 150 L180 150 L180 100 L140 60 L60 60 L20 100 Z" fill={colors.body} stroke="black" strokeWidth="6" />
        <path d="M70 70 L130 70 L160 100 L40 100 Z" fill={colors.window} stroke="black" strokeWidth="4" />
    </svg>
);

const MiniRocket = ({ colors }: { colors: any }) => (
    <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-sm">
        <path d="M80 160 L100 190 L120 160 Z" fill={colors.fire} />
        <path d="M60 140 L40 170 L80 150 Z" fill={colors.fins} stroke="black" strokeWidth="6" />
        <path d="M140 140 L160 170 L120 150 Z" fill={colors.fins} stroke="black" strokeWidth="6" />
        <ellipse cx="100" cy="100" rx="40" ry="80" fill={colors.body} stroke="black" strokeWidth="6" />
        <circle cx="100" cy="80" r="20" fill={colors.window} stroke="black" strokeWidth="6" />
    </svg>
);

// Helper to render either an emoji or a custom SVG
const GameItem = ({ id, assets }: { id: string, assets: CustomAssets }) => {
    if (id === 'cat') return <MiniCat colors={assets.cat} />;
    if (id === 'car') return <MiniCar colors={assets.car} />;
    if (id === 'rocket') return <MiniRocket colors={assets.rocket} />;
    return <span className="text-4xl md:text-5xl">{id}</span>;
};

// --- DATA ---
const ANIMAL_POOL = ['🦁', '🐻', '🐯', '🐼', '🐨', '🦊', '🐸'];
const SHAPE_POOL = ['🔴', '🟦', '🔺', '⭐', '🔶', '💜', '🟢', '🔲'];

interface QuestionRow {
    items: string[];
    result: string[];
}

interface LevelData {
  rows: QuestionRow[]; // The hint rows (e.g. Lion Bear = Star Square)
  questionItems: string[]; // The items in the question row (e.g. Lion ?)
  correctAnswer: string[]; // The shape(s) that replace the question mark
  options: string[][]; // The clickable answers
  levelNum: number;
}

export const GameSecretCode: React.FC<Props> = ({ onBack, customAssets }) => {
  const [currentLevel, setCurrentLevel] = useState(1);
  const [streak, setStreak] = useState(0);
  const [levelData, setLevelData] = useState<LevelData | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  // Fisher-Yates Shuffle
  const shuffle = <T,>(array: T[]): T[] => {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  };

  const generateLevel = (level: number) => {
    // 1. Select Items and assign Shapes
    // Include custom assets sometimes
    const useCustom = Math.random() > 0.5;
    const pool = useCustom ? ['cat', 'car', 'rocket', ...ANIMAL_POOL] : ANIMAL_POOL;
    
    // Level 1: 2 items mapping
    // Level 2: 3 items mapping
    // Level 3: 3 items mixed mapping
    const itemCount = level === 1 ? 2 : 3;
    
    const selectedItems = shuffle(pool).slice(0, itemCount);
    const selectedShapes = shuffle(SHAPE_POOL).slice(0, itemCount);

    // Create the SECRET MAP (Logic)
    const map = new Map<string, string>();
    selectedItems.forEach((item, i) => map.set(item, selectedShapes[i]));

    // 2. Generate Hint Rows (The "Equations")
    // Example: [Lion, Bear] -> [Star, Square]
    const rows: QuestionRow[] = [];
    
    // Create a primary row that shows the pattern clearly
    rows.push({
        items: selectedItems,
        result: selectedItems.map(i => map.get(i)!)
    });

    // For level 2+, add a second row with shuffled order to enforce logic
    if (level >= 2) {
        const shuffledItems = shuffle([...selectedItems]);
        rows.push({
            items: shuffledItems,
            result: shuffledItems.map(i => map.get(i)!)
        });
    }

    // 3. Create the Question
    // Level 1: Ask for 1 item. e.g. "Lion = ?"
    // Level 2: Ask for 1 item sequence. e.g. "Bear Lion = ?"
    // Level 3: Ask for partial. e.g. "Lion Bear = Star ?" (Find the missing shape)
    
    let questionItems: string[] = [];
    let correctAnswer: string[] = [];

    if (level === 1) {
        // Simple: Pick 1 item
        const target = selectedItems[Math.floor(Math.random() * selectedItems.length)];
        questionItems = [target];
        correctAnswer = [map.get(target)!];
    } else {
        // Complex: Sequence
        // Pick 2 random items from the set
        const qList = shuffle(selectedItems).slice(0, 2);
        questionItems = qList;
        correctAnswer = qList.map(i => map.get(i)!);
    }

    // 4. Generate Options
    const options: string[][] = [];
    options.push(correctAnswer); // Correct

    // Wrong Option 1: Reverse or Mix
    if (correctAnswer.length > 1) {
        options.push([...correctAnswer].reverse());
    } else {
        const wrongShape = selectedShapes.find(s => s !== correctAnswer[0]) || SHAPE_POOL.find(s => !selectedShapes.includes(s))!;
        options.push([wrongShape]);
    }

    // Wrong Option 2: Random from pool
    const randomDistractor = correctAnswer.map(() => 
        selectedShapes[Math.floor(Math.random() * selectedShapes.length)]
    );
    // Ensure it's not same as correct (simple check)
    if (JSON.stringify(randomDistractor) !== JSON.stringify(correctAnswer)) {
        options.push(randomDistractor);
    } else {
        // Fallback random
        const safeRandom = [SHAPE_POOL.filter(s => !selectedShapes.includes(s))[0] || '⬛'];
        // Adjust length to match answer
        while(safeRandom.length < correctAnswer.length) safeRandom.push('⬛');
        options.push(safeRandom);
    }
    
    // Fill to 3 options if needed
    while (options.length < 3) {
        options.push(shuffle(SHAPE_POOL).slice(0, correctAnswer.length));
    }

    return {
        rows,
        questionItems,
        correctAnswer,
        options: shuffle(options),
        levelNum: level
    };
  };

  useEffect(() => {
    const data = generateLevel(currentLevel);
    setLevelData(data);
    setTimeout(() => {
        if(currentLevel === 1) speak("Hayvanlar hangi şekil olmuş? Soru işaretini bul.");
        else speak("Şifreyi çöz bakalım!");
    }, 500);
  }, [currentLevel, streak]);

  const handleAnswer = (selected: string[]) => {
    if (!levelData) return;
    const isCorrect = JSON.stringify(selected) === JSON.stringify(levelData.correctAnswer);

    if (isCorrect) {
        speak("Bildin!");
        const newStreak = streak + 1;
        if (newStreak >= 3) {
            setShowConfetti(true);
            speak("Harikasın! Seviye atladın.");
            setTimeout(() => {
                setShowConfetti(false);
                setStreak(0);
                setCurrentLevel(prev => Math.min(prev + 1, 3));
            }, 3000);
        } else {
            setStreak(newStreak);
        }
    } else {
        speak("Dikkatli bak.");
    }
  };

  if (!levelData) return <div className="p-10">Yükleniyor...</div>;

  return (
    <div className="flex flex-col items-center h-full w-full p-2 max-w-lg mx-auto relative bg-sky-50">
       {showConfetti && (
           <div className="absolute inset-0 pointer-events-none z-50 flex items-center justify-center bg-black/10">
               <div className="text-6xl animate-bounce">✨ 🏆 ✨</div>
           </div>
       )}

       {/* Top Bar */}
       <div className="w-full flex justify-between items-center mb-2 px-2 pt-2">
            <button onClick={onBack} className="text-4xl bg-white rounded-full p-1 shadow-md">🔙</button>
            <div className="flex flex-col items-end">
                <span className="text-sky-700 font-bold text-lg">SEVİYE {currentLevel}</span>
                <div className="flex gap-1">
                    {[1,2,3].map(i => (
                        <div key={i} className={`w-3 h-3 rounded-full transition-all ${i <= streak ? 'bg-green-500 scale-125' : 'bg-gray-300'}`} />
                    ))}
                </div>
            </div>
       </div>
       
       {/* PUZZLE AREA */}
       <div className="flex-1 w-full flex flex-col justify-center gap-4 px-2">
            
            {/* Logic Rows */}
            <div className="bg-white rounded-3xl p-4 shadow-xl border-4 border-indigo-200">
                {levelData.rows.map((row, idx) => (
                    <div key={idx} className="flex items-center justify-between mb-4 last:mb-0 border-b-2 border-dashed border-gray-100 last:border-0 pb-2 last:pb-0">
                        {/* Items */}
                        <div className="flex gap-2">
                            {row.items.map((item, i) => (
                                <div key={i} className="w-12 h-12 md:w-16 md:h-16 bg-blue-50 rounded-lg flex items-center justify-center shadow-sm">
                                    <GameItem id={item} assets={customAssets} />
                                </div>
                            ))}
                        </div>
                        
                        <span className="text-3xl text-gray-400 font-bold mx-2">→</span>

                        {/* Result Shapes */}
                        <div className="flex gap-2">
                            {row.result.map((shape, i) => (
                                <div key={i} className="w-12 h-12 md:w-16 md:h-16 bg-purple-50 rounded-lg flex items-center justify-center text-3xl md:text-4xl shadow-sm border border-purple-100">
                                    {shape}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Question Row */}
            <div className="bg-yellow-100 rounded-3xl p-4 shadow-xl border-4 border-yellow-300 flex items-center justify-between animate-pulse">
                <div className="flex gap-2">
                    {levelData.questionItems.map((item, i) => (
                        <div key={i} className="w-12 h-12 md:w-16 md:h-16 bg-white rounded-lg flex items-center justify-center shadow-sm">
                            <GameItem id={item} assets={customAssets} />
                        </div>
                    ))}
                </div>
                
                <span className="text-3xl text-yellow-600 font-bold mx-2">=</span>

                <div className="w-24 h-12 md:w-32 md:h-16 bg-white rounded-lg border-2 border-dashed border-gray-400 flex items-center justify-center">
                    <span className="text-4xl">❓</span>
                </div>
            </div>
       </div>

       {/* ANSWER BUTTONS */}
       <div className="w-full mt-4 mb-4 grid grid-cols-3 gap-3 h-24">
           {levelData.options.map((opt, idx) => (
               <button 
                key={idx}
                onClick={() => handleAnswer(opt)}
                className="bg-white hover:bg-green-50 rounded-xl shadow-lg border-b-4 border-gray-200 active:border-b-0 active:translate-y-1 transition-all flex justify-center items-center gap-1"
               >
                   {opt.map((s, i) => (
                       <span key={i} className="text-3xl md:text-4xl drop-shadow-md">{s}</span>
                   ))}
               </button>
           ))}
       </div>
    </div>
  );
};
