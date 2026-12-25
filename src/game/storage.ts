import type { HighScoreRecord } from './types';

const STORAGE_KEY = 'rai_por_piang_highscore_v1';

const DEFAULT_RECORD: HighScoreRecord = {
  bestProfit: 0,
  bestRankTitle: '',
  totalGames: 0,
  wins: 0,
  lastUpdated: '',
};

export function loadHighScore(): HighScoreRecord {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_RECORD;
    const parsed = JSON.parse(raw) as Partial<HighScoreRecord>;
    return {
      bestProfit: typeof parsed.bestProfit === 'number' ? parsed.bestProfit : 0,
      bestRankTitle: typeof parsed.bestRankTitle === 'string' ? parsed.bestRankTitle : '',
      totalGames: typeof parsed.totalGames === 'number' ? parsed.totalGames : 0,
      wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
      lastUpdated: typeof parsed.lastUpdated === 'string' ? parsed.lastUpdated : '',
    };
  } catch {
    return DEFAULT_RECORD;
  }
}

export function saveGameOutcome(netProfit: number, rankTitle: string, won: boolean): { record: HighScoreRecord; isNewBest: boolean } {
  const prev = loadHighScore();
  const isNewBest = prev.totalGames === 0 || netProfit > prev.bestProfit;
  const next: HighScoreRecord = {
    bestProfit: isNewBest ? netProfit : prev.bestProfit,
    bestRankTitle: isNewBest ? rankTitle : prev.bestRankTitle,
    totalGames: prev.totalGames + 1,
    wins: prev.wins + (won ? 1 : 0),
    lastUpdated: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private mode issues
  }
  return { record: next, isNewBest };
}
