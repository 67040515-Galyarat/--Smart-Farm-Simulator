export type CropId = 'rice' | 'durian' | 'hydro';

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'VICTORY' | 'GAME_OVER';

export interface CropDefinition {
  id: CropId;
  name: string;
  shortName: string;
  emoji: string;
  seedCost: number;
  growthMonths: number;
  basePrice: number;
  waterCost: number;
  fertilizerCost: number;
  trapCost: number;
  droughtVulnerability: number; // health penalty if unwatered in dry weather
  pestVulnerability: number; // health penalty during pest outbreak if no trap
  stormVulnerability: number; // health penalty during storm
  spoilageRate: number; // % price loss per extra month kept in storage
  resilienceLabel: string;
  tip: string;
  accentHex: string;
}

export interface PlotState {
  id: number;
  cropId: CropId | null;
  ageMonths: number; // increases at end of month
  health: number; // 0 - 100
  bonusYieldPct: number; // 0 - 45 from fertilizer
  wateredThisMonth: boolean;
  fertilizedThisMonth: boolean;
  hasPestTrap: boolean; // consumed on pest event or lasts until harvested
  investedCost: number; // cumulative cost spent on this crop cycle
  withered: boolean;
}

export interface StorageItem {
  id: string;
  cropId: CropId;
  qualityMultiplier: number; // based on health & fertilizer at harvest
  investedCost: number;
  monthsStored: number;
  harvestedMonth: number;
}

export type WeatherId = 'sunny' | 'rainy' | 'drought' | 'storm' | 'breeze';

export interface WeatherInfo {
  id: WeatherId;
  name: string;
  emoji: string;
  description: string;
  isHazard: boolean;
  tip: string;
}

export interface MarketState {
  prices: Record<CropId, number>;
  deltasPct: Record<CropId, number>; // vs base price
  headline: string;
}

export interface RandomEvent {
  id: string;
  title: string;
  emoji: string;
  severity: 'good' | 'neutral' | 'bad';
  description: string;
  econLesson: string;
  cashDelta?: number;
  priceBoost?: Partial<Record<CropId, number>>; // multiplier delta e.g. +0.30
  healthDelta?: number;
  isPestEvent?: boolean;
  isDroughtEvent?: boolean;
  isStormEvent?: boolean;
  requiresTrapProtection?: boolean;
}

export interface MonthlyRecord {
  month: number;
  income: number;
  expense: number;
  endingCash: number;
  cumulativeProfit: number;
}

export interface ExpenseBreakdown {
  seeds: number;
  care: number; // water + fertilizer
  protection: number; // traps + insurance
  upkeep: number; // monthly base utility & events
}

export interface FloatingPopup {
  id: string;
  text: string;
  kind: 'income' | 'expense' | 'info' | 'warning';
  anchor: 'cash' | `plot-${number}`;
}

export interface EventReport {
  month: number;
  weather: WeatherInfo;
  event: RandomEvent;
  notes: string[];
  insurancePayout: number;
  upkeepPaid: number;
  harvestedCount: number;
  witheredCount: number;
  marketHeadline: string;
}

export interface HighScoreRecord {
  bestProfit: number;
  bestRankTitle: string;
  totalGames: number;
  wins: number;
  lastUpdated: string;
}

export interface RankInfo {
  title: string;
  badgeEmoji: string;
  summary: string;
  minProfit: number;
}

export interface PendingHarvest {
  plotId: number;
  cropId: CropId;
  qualityMultiplier: number;
  currentSalePrice: number;
  investedCost: number;
  health: number;
  bonusYieldPct: number;
}
