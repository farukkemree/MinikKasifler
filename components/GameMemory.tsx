import React, { useState, useEffect } from 'react';
import { speak } from '../utils/tts';

interface Props {
  onBack: () => void;
}

interface Card {
  id: number;
  content: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const EMOJIS = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'];

export const GameMemory: React.FC<Props> = ({ onBack }) => {
  const [level, setLevel] = useState(1); // 1, 2, 3
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [isLevelComplete, setIsLevelComplete] = useState(false);

  // Initialize Level
  useEffect(() => {
    startLevel(level);
  }, [level]);

  const startLevel = (lvl: number) => {
    // Determine grid size
    // Lvl 1: 2x2 = 4 cards (2 pairs)
    // Lvl 2: 3x2 = 6 cards (3 pairs)
    // Lvl 3: 4x3 = 12 cards (6 pairs)
    let pairCount = 2;
    if (lvl === 2) pairCount = 3;
    if (lvl === 3) pairCount = 6;

    const selectedEmojis = EMOJIS.slice(0, pairCount);
    const cardContents = [...selectedEmojis, ...selectedEmojis];
    
    // Shuffle
    for (let i = cardContents.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cardContents[i], cardContents[j]] = [cardContents[j], cardContents[i]];
    }

    const newCards = cardContents.map((content, index) => ({
      id: index,
      content,
      isFlipped: false, // Start hidden
      isMatched: false
    }));

    setCards(newCards);
    setFlippedIds([]);
    setIsLocked(false);
    setIsLevelComplete(false);

    speak(lvl === 1 ? "Kartları çevir, eşini bul!" : "Hadi bakalım!");
  };

  const handleCardClick = (id: number) => {
    if (isLocked) return;
    if (flippedIds.includes(id)) return; // Already clicked
    if (cards.find(c => c.id === id)?.isMatched) return; // Already matched

    // Flip card
    setCards(prev => prev.map(c => c.id === id ? { ...c, isFlipped: true } : c));
    
    const newFlipped = [...flippedIds, id];
    setFlippedIds(newFlipped);

    if (newFlipped.length === 2) {
      // Check match
      setIsLocked(true);
      const card1 = cards.find(c => c.id === newFlipped[0]);
      const card2 = cards.find(c => c.id === id); // Current card (not yet in state fully but we know logic)

      // Use current card list to find card1, but card2 is effectively logic-derived
      // Actually simpler: wait for state update isn't reliable in sync logic, read from 'cards' + current id
      // Since setCards is async, let's look at the content array we built.
      // Better: just look up in the current cards state, card2 is valid.
      
      if (card1 && card1.content === cards.find(c => c.id === id)?.content) {
        // MATCH!
        speak("Aferin!");
        setTimeout(() => {
            setCards(prev => prev.map(c => 
                (c.id === newFlipped[0] || c.id === id) ? { ...c, isMatched: true } : c
            ));
            setFlippedIds([]);
            setIsLocked(false);
            checkWin(newFlipped[0], id);
        }, 500);
      } else {
        // NO MATCH
        setTimeout(() => {
            setCards(prev => prev.map(c => 
                (c.id === newFlipped[0] || c.id === id) ? { ...c, isFlipped: false } : c
            ));
            setFlippedIds([]);
            setIsLocked(false);
        }, 1000);
      }
    }
  };

  const checkWin = (id1: number, id2: number) => {
     // Check if all matched
     // We need to count currently matched + the 2 we just matched
     const matchedCount = cards.filter(c => c.isMatched).length;
     if (matchedCount + 2 === cards.length) {
         setIsLevelComplete(true);
         speak("Harikasın! Hepsi bitti.");
         setTimeout(() => {
             if (level < 3) {
                 setLevel(prev => prev + 1);
             } else {
                 speak("Oyun bitti! Tebrikler.");
                 setTimeout(onBack, 2000);
             }
         }, 2000);
     }
  };

  // Dynamic Grid Class
  const getGridClass = () => {
      if (level === 1) return "grid-cols-2";
      if (level === 2) return "grid-cols-2"; // 3 rows
      return "grid-cols-3"; // 4 rows
  };

  return (
    <div className="flex flex-col items-center h-full w-full p-4 bg-purple-100">
      <div className="w-full flex justify-between items-center mb-4">
        <button onClick={onBack} className="text-4xl bg-white rounded-full p-1 shadow">🔙</button>
        <div className="text-2xl font-bold text-purple-800">Seviye {level}</div>
      </div>

      <div className={`grid ${getGridClass()} gap-4 w-full max-w-sm flex-1 place-content-center`}>
        {cards.map(card => (
          <button
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            disabled={card.isMatched}
            className={`aspect-square rounded-2xl shadow-lg text-6xl flex items-center justify-center transition-all duration-500 transform ${card.isFlipped ? 'rotate-y-180 bg-white' : 'bg-purple-500'}`}
            style={{ perspective: '1000px' }}
          >
            {card.isFlipped ? card.content : '❓'}
          </button>
        ))}
      </div>
      
      {isLevelComplete && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-50">
              <div className="text-8xl animate-bounce">👏 ⭐ 👏</div>
          </div>
      )}
    </div>
  );
};