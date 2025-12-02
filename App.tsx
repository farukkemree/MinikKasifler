import React, { useState } from 'react';
import { Screen, CustomAssets, DEFAULT_ASSETS } from './types';
import { speak } from './utils/tts';
import { IntroScreen } from './components/IntroScreen';
import { CharacterCreator } from './components/CharacterCreator';
import { MainMenu } from './components/MainMenu';
import { GameSecretCode } from './components/GameSecretCode';
import { GameMemory } from './components/GameMemory'; // New component
import { GameColoring } from './components/GameColoring';
import { GameStory } from './components/GameStory';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.INTRO);
  const [characterImage, setCharacterImage] = useState<string | null>(null);
  
  // MASTER FEATURE: Global state for painted assets
  const [customAssets, setCustomAssets] = useState<CustomAssets>(DEFAULT_ASSETS);

  const navigateTo = (screen: Screen, speechText?: string) => {
    setCurrentScreen(screen);
    if (speechText) {
      setTimeout(() => speak(speechText), 500);
    }
  };

  const handleAssetUpdate = (assetKey: keyof CustomAssets, colors: any) => {
    setCustomAssets(prev => ({
        ...prev,
        [assetKey]: colors
    }));
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.INTRO:
        return (
          <IntroScreen 
            onStart={() => navigateTo(Screen.CREATOR, "Merhaba! Önce kendi karakterini çizelim mi?")} 
          />
        );
      case Screen.CREATOR:
        return (
          <CharacterCreator 
            onSave={(img) => {
              setCharacterImage(img);
              navigateTo(Screen.MENU, "Harika görünüyor! Şimdi ne oynamak istersin?");
            }} 
          />
        );
      case Screen.MENU:
        return (
          <MainMenu 
            characterImage={characterImage}
            onSelectGame={(game) => {
              let speech = "";
              if (game === Screen.GAME_CODE) speech = "Gizli şifreyi çözelim! Bakalım boyadığın resimleri görecek misin?";
              if (game === Screen.GAME_MEMORY) speech = "Hafıza kartları! Eşlerini bulalım.";
              if (game === Screen.GAME_COLORING) speech = "Haydi boyama yapalım! Boyadıklarını diğer oyunda kullanacağız.";
              if (game === Screen.GAME_STORY) speech = "Karakterinle bir maceraya çıkalım!";
              navigateTo(game, speech);
            }}
          />
        );
      case Screen.GAME_CODE:
        // Pass customAssets so the game can use the child's artwork
        return <GameSecretCode customAssets={customAssets} onBack={() => navigateTo(Screen.MENU, "Ana menüye döndük.")} />;
      case Screen.GAME_MEMORY:
        return <GameMemory onBack={() => navigateTo(Screen.MENU, "Ana menüye döndük.")} />;
      case Screen.GAME_COLORING:
        return (
          <GameColoring 
            currentAssets={customAssets}
            onSaveAsset={handleAssetUpdate}
            onBack={() => navigateTo(Screen.MENU, "Ana menüye döndük.")} 
          />
        );
      case Screen.GAME_STORY:
        return <GameStory characterImage={characterImage} onBack={() => navigateTo(Screen.MENU, "Ana menüye döndük.")} />;
      default:
        return null;
    }
  };

  return (
    <div className="w-full h-screen bg-sky-100 flex flex-col items-center justify-center overflow-hidden relative">
      {renderScreen()}
    </div>
  );
};

export default App;