export enum Screen {
  INTRO = 'INTRO',
  CREATOR = 'CREATOR',
  MENU = 'MENU',
  GAME_CODE = 'GAME_CODE',
  GAME_MEMORY = 'GAME_MEMORY', // Changed from GAME_HIDDEN
  GAME_COLORING = 'GAME_COLORING',
  GAME_STORY = 'GAME_STORY'
}

export interface GameConfig {
  voiceEnabled: boolean;
}

// Definition for the paintable assets
export interface PaintablePart {
  [key: string]: string; // e.g., body: '#FF0000'
}

export interface CustomAssets {
  cat: PaintablePart;
  car: PaintablePart;
  rocket: PaintablePart;
}

export const DEFAULT_ASSETS: CustomAssets = {
  cat: { body: '#FFFFFF', head: '#FFFFFF', ears: '#FFFFFF', nose: '#FFC0CB' },
  car: { body: '#FFFFFF', wheels: '#333333', window: '#ADD8E6' },
  rocket: { body: '#FFFFFF', fins: '#FF0000', window: '#ADD8E6', fire: '#FFA500' }
};