import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArrowRight,
  BarChart3,
  RotateCcw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CropIcon } from './components/CropIcon';
import { EndGameModal } from './components/EndGameModal';
import { EventModal } from './components/EventModal';
import { FinanceChart } from './components/FinanceChart';
import { HarvestModal } from './components/HarvestModal';
import { PlantPickerModal } from './components/PlantPickerModal';
import { PlotCard } from './components/PlotCard';
import { TitleScreen } from './components/TitleScreen';
import { playSound } from './game/audio';
import {
  BASE_UPKEEP_COST,
  CROPS,
  CROP_ORDER,
  INSURANCE_COST,
  MAX_STORAGE_SLOTS,
  STARTING_CASH,
  THAI_MONTHS,
  TOTAL_MONTHS,
} from './game/data';
import {
  advanceMonthSimulation,
  calculateQualityMultiplier,
  calculateStorageSalePrice,
  createInitialPlots,
  formatBaht,
  getRankForProfit,
  rollMarket,
  rollWeather,
} from './game/engine';
import { loadHighScore, saveGameOutcome } from './game/storage';
import type {
  CropId,
  EventReport,
  ExpenseBreakdown,
  FloatingPopup,
  GameState,
  HighScoreRecord,
  MarketState,
  MonthlyRecord,
  PendingHarvest,
  PlotState,
  StorageItem,
  WeatherInfo,
} from './game/types';

function createInitialBreakdown(): ExpenseBreakdown {
  return { seeds: 0, care: 0, protection: 0, upkeep: 0 };
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [month, setMonth] = useState(1);
  const [cash, setCash] = useState(STARTING_CASH);
  const [plots, setPlots] = useState<PlotState[]>(() => createInitialPlots());
  const [storage, setStorage] = useState<StorageItem[]>([]);
  const [weather, setWeather] = useState<WeatherInfo>(() => rollWeather());
  const [market, setMarket] = useState<MarketState>(() => rollMarket());
  const [insuredNextMonth, setInsuredNextMonth] = useState(false);

  // Financial tracking
  const [history, setHistory] = useState<MonthlyRecord[]>([]);
  const [monthIncome, setMonthIncome] = useState(0);
  const [monthExpense, setMonthExpense] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [breakdown, setBreakdown] = useState<ExpenseBreakdown>(() => createInitialBreakdown());
  const [autoSoldStorageValue, setAutoSoldStorageValue] = useState(0);

  // Modals & UI states
  const [plantPlotId, setPlantPlotId] = useState<number | null>(null);
  const [pendingHarvest, setPendingHarvest] = useState<PendingHarvest | null>(null);
  const [eventReport, setEventReport] = useState<EventReport | null>(null);
  const [pendingBankrupt, setPendingBankrupt] = useState(false);
  const [muted, setMuted] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [cashBounce, setCashBounce] = useState(false);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [highScore, setHighScore] = useState<HighScoreRecord>(() => loadHighScore());
  const [isNewBest, setIsNewBest] = useState(false);

  const popupIdRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const spawnPopup = useCallback(
    (text: string, kind: FloatingPopup['kind'], anchor: FloatingPopup['anchor']) => {
      popupIdRef.current += 1;
      const id = `pop-${popupIdRef.current}`;
      setPopups((prev) => [...prev, { id, text, kind, anchor }]);
      const timer = window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 1400);
      timersRef.current.push(timer);
    },
    []
  );

  const pulseCash = useCallback(() => {
    setCashBounce(false);
    requestAnimationFrame(() => setCashBounce(true));
    const timer = window.setTimeout(() => setCashBounce(false), 380);
    timersRef.current.push(timer);
  }, []);

  const startNewGame = useCallback(() => {
    playSound('click', muted);
    setMonth(1);
    setCash(STARTING_CASH);
    setPlots(createInitialPlots());
    setStorage([]);
    setWeather(rollWeather());
    setMarket(rollMarket());
    setInsuredNextMonth(false);
    setHistory([]);
    setMonthIncome(0);
    setMonthExpense(0);
    setTotalRevenue(0);
    setTotalExpense(0);
    setBreakdown(createInitialBreakdown());
    setAutoSoldStorageValue(0);
    setPlantPlotId(null);
    setPendingHarvest(null);
    setEventReport(null);
    setPendingBankrupt(false);
    setConfirmRestart(false);
    setIsNewBest(false);
    setPopups([]);
    setGameState('PLAYING');
  }, [muted]);

  const recordExpense = useCallback(
    (amount: number, category: keyof ExpenseBreakdown) => {
      setCash((prev) => prev - amount);
      setMonthExpense((prev) => prev + amount);
      setTotalExpense((prev) => prev + amount);
      setBreakdown((prev) => ({ ...prev, [category]: prev[category] + amount }));
      pulseCash();
    },
    [pulseCash]
  );

  const recordIncome = useCallback(
    (amount: number) => {
      setCash((prev) => prev + amount);
      setMonthIncome((prev) => prev + amount);
      setTotalRevenue((prev) => prev + amount);
      pulseCash();
    },
    [pulseCash]
  );

  // Plant a crop in an empty plot
  const handleSelectCrop = (plotId: number, cropId: CropId) => {
    const crop = CROPS[cropId];
    if (cash < crop.seedCost) return;

    playSound('plant', muted);
    recordExpense(crop.seedCost, 'seeds');
    setPlots((prev) =>
      prev.map((p) =>
        p.id === plotId
          ? {
              ...p,
              cropId,
              ageMonths: 0,
              health: 100,
              bonusYieldPct: 0,
              wateredThisMonth: false,
              fertilizedThisMonth: false,
              hasPestTrap: false,
              investedCost: crop.seedCost,
              withered: false,
            }
          : p
      )
    );
    spawnPopup(`-${formatBaht(crop.seedCost)}`, 'expense', `plot-${plotId}`);
    spawnPopup(`-${formatBaht(crop.seedCost)}`, 'expense', 'cash');
    setPlantPlotId(null);
  };

  // Water a plot
  const handleWater = (plotId: number) => {
    const plot = plots.find((p) => p.id === plotId);
    if (!plot || !plot.cropId || plot.withered || plot.wateredThisMonth) return;
    const crop = CROPS[plot.cropId];
    if (cash < crop.waterCost) return;

    playSound('water', muted);
    const boost = weather.id === 'drought' ? 25 : 16;
    recordExpense(crop.waterCost, 'care');
    setPlots((prev) =>
      prev.map((p) =>
        p.id === plotId
          ? {
              ...p,
              wateredThisMonth: true,
              health: Math.min(100, p.health + boost),
              investedCost: p.investedCost + crop.waterCost,
            }
          : p
      )
    );
    spawnPopup(`+${boost}% สุขภาพ`, 'info', `plot-${plotId}`);
    spawnPopup(`-${formatBaht(crop.waterCost)}`, 'expense', 'cash');
  };

  // Fertilize a plot
  const handleFertilize = (plotId: number) => {
    const plot = plots.find((p) => p.id === plotId);
    if (!plot || !plot.cropId || plot.withered || plot.fertilizedThisMonth || plot.bonusYieldPct >= 45) return;
    const crop = CROPS[plot.cropId];
    if (cash < crop.fertilizerCost) return;

    playSound('fertilize', muted);
    recordExpense(crop.fertilizerCost, 'care');
    setPlots((prev) =>
      prev.map((p) =>
        p.id === plotId
          ? {
              ...p,
              fertilizedThisMonth: true,
              bonusYieldPct: Math.min(45, p.bonusYieldPct + 15),
              health: Math.min(100, p.health + 12),
              investedCost: p.investedCost + crop.fertilizerCost,
            }
          : p
      )
    );
    spawnPopup(`+15% ผลผลิต`, 'info', `plot-${plotId}`);
    spawnPopup(`-${formatBaht(crop.fertilizerCost)}`, 'expense', 'cash');
  };

  // Place pest trap on a plot
  const handlePlaceTrap = (plotId: number) => {
    const plot = plots.find((p) => p.id === plotId);
    if (!plot || !plot.cropId || plot.withered || plot.hasPestTrap) return;
    const crop = CROPS[plot.cropId];
    if (cash < crop.trapCost) return;

    playSound('click', muted);
    recordExpense(crop.trapCost, 'protection');
    setPlots((prev) =>
      prev.map((p) =>
        p.id === plotId
          ? {
              ...p,
              hasPestTrap: true,
              investedCost: p.investedCost + crop.trapCost,
            }
          : p
      )
    );
    spawnPopup(`ติดตั้งกับดักแล้ว`, 'info', `plot-${plotId}`);
    spawnPopup(`-${formatBaht(crop.trapCost)}`, 'expense', 'cash');
  };

  // Clear withered plot
  const handleClearWithered = (plotId: number) => {
    playSound('click', muted);
    setPlots((prev) =>
      prev.map((p) =>
        p.id === plotId
          ? {
              ...p,
              cropId: null,
              ageMonths: 0,
              health: 100,
              bonusYieldPct: 0,
              wateredThisMonth: false,
              fertilizedThisMonth: false,
              hasPestTrap: false,
              investedCost: 0,
              withered: false,
            }
          : p
      )
    );
    spawnPopup('เคลียร์แปลงแล้ว', 'info', `plot-${plotId}`);
  };

  // Open harvest decision modal
  const handleOpenHarvest = (plotId: number) => {
    const plot = plots.find((p) => p.id === plotId);
    if (!plot || !plot.cropId || plot.withered) return;
    const crop = CROPS[plot.cropId];
    if (plot.ageMonths < crop.growthMonths) return;

    const qualityMultiplier = calculateQualityMultiplier(plot);
    const currentSalePrice = Math.round(market.prices[plot.cropId] * qualityMultiplier);
    playSound('harvest', muted);
    setPendingHarvest({
      plotId,
      cropId: plot.cropId,
      qualityMultiplier,
      currentSalePrice,
      investedCost: plot.investedCost,
      health: plot.health,
      bonusYieldPct: plot.bonusYieldPct,
    });
  };

  const resetPlotEmpty = (plotId: number) => {
    setPlots((prev) =>
      prev.map((p) =>
        p.id === plotId
          ? {
              ...p,
              cropId: null,
              ageMonths: 0,
              health: 100,
              bonusYieldPct: 0,
              wateredThisMonth: false,
              fertilizedThisMonth: false,
              hasPestTrap: false,
              investedCost: 0,
              withered: false,
            }
          : p
      )
    );
  };

  const handleSellHarvestNow = () => {
    if (!pendingHarvest) return;
    playSound('coin', muted);
    recordIncome(pendingHarvest.currentSalePrice);
    resetPlotEmpty(pendingHarvest.plotId);
    spawnPopup(`+${formatBaht(pendingHarvest.currentSalePrice)}`, 'income', `plot-${pendingHarvest.plotId}`);
    spawnPopup(`+${formatBaht(pendingHarvest.currentSalePrice)}`, 'income', 'cash');
    setPendingHarvest(null);
  };

  const handleStoreHarvest = () => {
    if (!pendingHarvest || storage.length >= MAX_STORAGE_SLOTS) return;
    playSound('click', muted);
    const newItem: StorageItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      cropId: pendingHarvest.cropId,
      qualityMultiplier: pendingHarvest.qualityMultiplier,
      investedCost: pendingHarvest.investedCost,
      monthsStored: 0,
      harvestedMonth: month,
    };
    setStorage((prev) => [...prev, newItem]);
    resetPlotEmpty(pendingHarvest.plotId);
    spawnPopup('เก็บเข้าคลังแล้ว', 'info', `plot-${pendingHarvest.plotId}`);
    setPendingHarvest(null);
  };

  // Sell an item from warehouse
  const handleSellStorageItem = (itemId: string) => {
    const item = storage.find((s) => s.id === itemId);
    if (!item) return;
    const price = calculateStorageSalePrice(item, market.prices[item.cropId]);
    playSound('coin', muted);
    recordIncome(price);
    setStorage((prev) => prev.filter((s) => s.id !== itemId));
    spawnPopup(`+${formatBaht(price)}`, 'income', 'cash');
  };

  // Buy crop insurance for upcoming month transition
  const handleBuyInsurance = () => {
    if (insuredNextMonth || cash < INSURANCE_COST) return;
    playSound('click', muted);
    recordExpense(INSURANCE_COST, 'protection');
    setInsuredNextMonth(true);
    spawnPopup(`ประกัน -${formatBaht(INSURANCE_COST)}`, 'expense', 'cash');
  };

  // Finalize game at month 12 or bankruptcy
  const finalizeGame = useCallback(
    (finalCash: number, finalRevenue: number, finalExpense: number, soldStorage: number, bankrupt: boolean) => {
      const finalNetProfit = finalCash - STARTING_CASH;
      const rank = getRankForProfit(finalNetProfit, bankrupt);
      const { record, isNewBest: newBest } = saveGameOutcome(finalNetProfit, rank.title, !bankrupt);
      setHighScore(record);
      setIsNewBest(newBest);
      setAutoSoldStorageValue(soldStorage);
      setTotalRevenue(finalRevenue);
      setTotalExpense(finalExpense);
      setCash(finalCash);
      playSound(bankrupt ? 'lose' : 'victory', muted);
      setGameState(bankrupt ? 'GAME_OVER' : 'VICTORY');
    },
    [muted]
  );

  // Advance to next month or conclude year 12
  const handleNextMonth = () => {
    if (month >= TOTAL_MONTHS) {
      // Auto-sell stored crops at Month 12 market price
      const storedValue = storage.reduce(
        (sum, item) => sum + calculateStorageSalePrice(item, market.prices[item.cropId]),
        0
      );
      const finalCash = cash + storedValue;
      const finalMonthIncome = monthIncome + storedValue;
      const finalRevenue = totalRevenue + storedValue;
      const finalRecord: MonthlyRecord = {
        month,
        income: finalMonthIncome,
        expense: monthExpense,
        endingCash: finalCash,
        cumulativeProfit: finalCash - STARTING_CASH,
      };
      setHistory((prev) => [...prev, finalRecord]);
      setStorage([]);
      finalizeGame(finalCash, finalRevenue, totalExpense, storedValue, finalCash < 0);
      return;
    }

    const result = advanceMonthSimulation({
      currentMonth: month,
      cash,
      plots,
      storage,
      currentWeather: weather,
      insuredForNextMonth: insuredNextMonth,
    });

    const completedMonthIncome = monthIncome + result.monthIncome;
    const completedMonthExpense = monthExpense + result.monthExpense;
    const completedRecord: MonthlyRecord = {
      month,
      income: completedMonthIncome,
      expense: completedMonthExpense,
      endingCash: result.nextCash,
      cumulativeProfit: result.nextCash - STARTING_CASH,
    };

    const upkeepAndEventExpense = result.monthExpense;
    const nextTotalRev = totalRevenue + result.monthIncome;
    const nextTotalExp = totalExpense + upkeepAndEventExpense;

    setHistory((prev) => [...prev, completedRecord]);
    setPlots(result.nextPlots);
    setStorage(result.nextStorage);
    setWeather(result.nextWeather);
    setMarket(result.nextMarket);
    setCash(result.nextCash);
    setTotalRevenue(nextTotalRev);
    setTotalExpense(nextTotalExp);
    setBreakdown((prev) => ({ ...prev, upkeep: prev.upkeep + upkeepAndEventExpense }));
    setMonthIncome(0);
    setMonthExpense(0);
    setInsuredNextMonth(false);
    setMonth((prev) => prev + 1);
    setEventReport(result.report);
    pulseCash();

    if (result.nextCash < 0) {
      setPendingBankrupt(true);
      playSound('warning', muted);
    } else if (result.report.event.severity === 'bad') {
      playSound('warning', muted);
    } else {
      playSound('next', muted);
    }
  };

  const handleCloseEventModal = () => {
    setEventReport(null);
    if (pendingBankrupt) {
      setPendingBankrupt(false);
      finalizeGame(cash, totalRevenue, totalExpense, 0, true);
    }
  };

  if (gameState === 'TITLE_MENU') {
    return <TitleScreen highScore={highScore} onStart={startNewGame} />;
  }

  const netProfit = cash - STARTING_CASH;
  const matureReadyCount = plots.filter(
    (p) => p.cropId && !p.withered && p.ageMonths >= CROPS[p.cropId].growthMonths
  ).length;
  const cashPopups = popups.filter((p) => p.anchor === 'cash');
  const currentMonthLabel = THAI_MONTHS[month - 1] ?? `เดือน ${month}`;
  const totalStorageValue = storage.reduce(
    (sum, item) => sum + calculateStorageSalePrice(item, market.prices[item.cropId]),
    0
  );

  return (
    <div className="min-h-screen bg-[#F6F4EC] text-[#2B3328] flex flex-col">
      {/* Compact sticky top status bar */}
      <header className="sticky top-0 z-30 border-b border-[#E0DAC9] bg-[#FCFBF7]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-base sm:text-lg font-bold tracking-tight text-[#233020] font-display whitespace-nowrap shrink-0">
              ไร่พอเพียง
            </span>
            <span className="hidden sm:inline text-[#C9C2B0]" aria-hidden="true">|</span>
            <span className="text-xs sm:text-sm text-[#546050] whitespace-nowrap shrink-0 tabular-nums">
              เดือน {month}/{TOTAL_MONTHS} · {currentMonthLabel}
            </span>
          </div>

          {/* Right zone: live cash + audio + restart */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="relative">
              <div
                className={`flex items-center gap-1.5 rounded-xl bg-[#EDF5EA] border border-[#CFE0C8] px-3 py-1.5 text-sm sm:text-base font-bold tabular-nums whitespace-nowrap ${
                  cash < 0 ? 'bg-[#FDF1ED] border-[#E7BDB0] text-[#B91C1C]' : 'text-[#265630]'
                } ${cashBounce ? 'animate-cash-bounce' : ''}`}
              >
                <span aria-hidden="true">💰</span>
                <span>{formatBaht(cash)}</span>
              </div>
              <div className="pointer-events-none absolute left-1/2 top-full mt-1 z-40 flex flex-col items-center gap-1">
                {cashPopups.map((p) => (
                  <span
                    key={p.id}
                    className={`animate-float-up whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums shadow-sm ${
                      p.kind === 'income' ? 'bg-[#2F6F3E] text-white' : 'bg-[#B45309] text-white'
                    }`}
                  >
                    {p.text}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'เปิดเสียงประกอบ' : 'ปิดเสียงประกอบ'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFD8C8] bg-white text-[#4B5647] hover:bg-[#F3EFE2] cursor-pointer shrink-0"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {confirmRestart ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={startNewGame}
                  className="h-9 rounded-xl bg-[#B91C1C] px-2.5 text-xs font-medium text-white hover:bg-[#991B1B] cursor-pointer whitespace-nowrap"
                >
                  ยืนยันเริ่มใหม่
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRestart(false)}
                  className="h-9 rounded-xl border border-[#DFD8C8] bg-white px-2.5 text-xs text-[#4B5647] hover:bg-[#F3EFE2] cursor-pointer whitespace-nowrap"
                >
                  ยกเลิก
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmRestart(true)}
                aria-label="เริ่มเกมใหม่"
                title="เริ่มเกมใหม่"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFD8C8] bg-white text-[#4B5647] hover:bg-[#F3EFE2] cursor-pointer shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main workspace */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-6">
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Primary farm zone */}
          <section className="lg:col-span-8 space-y-5">
            {/* Weather & Market price strip */}
            <div className="rounded-2xl bg-white border border-[#E0DAC9] p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[#EFEAE0]">
                <div className="flex items-start gap-3">
                  <span className="text-2xl leading-none mt-0.5" aria-hidden="true">
                    {weather.emoji}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#647060]">
                      <span>อากาศเดือน{currentMonthLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className={weather.isHazard ? 'font-medium text-[#B45309]' : 'text-[#2E6B3E] font-medium'}>
                        {weather.isHazard ? 'ควรระวัง' : 'เอื้ออำนวย'}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold text-[#263124] font-display">
                      {weather.name}
                    </h2>
                    <p className="text-xs text-[#5E6859] mt-0.5">{weather.description}</p>
                  </div>
                </div>

                {matureReadyCount > 0 && (
                  <p className="text-xs font-semibold text-[#B45309] whitespace-nowrap shrink-0">
                    พร้อมเก็บเกี่ยว {matureReadyCount} แปลง
                  </p>
                )}
              </div>

              {/* Market ticker */}
              <div className="pt-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                  <p className="text-xs font-semibold text-[#4B5647]">ราคารับซื้อตลาดกลางเดือนนี้</p>
                  <p className="text-xs text-[#647060]">{market.headline}</p>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {CROP_ORDER.map((cropId) => {
                    const crop = CROPS[cropId];
                    const price = market.prices[cropId];
                    const delta = market.deltasPct[cropId];
                    const up = delta > 0;
                    const down = delta < 0;
                    return (
                      <div
                        key={cropId}
                        className="rounded-xl bg-[#FAF8F2] border border-[#EAE4D5] px-3 py-2 text-xs tabular-nums"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-medium text-[#3E4A3B] truncate">{crop.shortName}</span>
                          <span
                            className={`inline-flex items-center gap-0.5 font-medium shrink-0 ${
                              up ? 'text-[#2E6B3E]' : down ? 'text-[#B91C1C]' : 'text-[#687362]'
                            }`}
                          >
                            {up && <TrendingUp className="w-3 h-3" />}
                            {down && <TrendingDown className="w-3 h-3" />}
                            {delta > 0 ? `+${delta}%` : `${delta}%`}
                          </span>
                        </div>
                        <p className="mt-0.5 text-sm font-semibold text-[#263124]">{formatBaht(price)}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 2x2 Farm plots grid */}
            <div className="grid gap-4 sm:grid-cols-2">
              {plots.map((plot) => (
                <PlotCard
                  key={plot.id}
                  plot={plot}
                  cash={cash}
                  marketPrice={plot.cropId ? market.prices[plot.cropId] : 0}
                  isRainy={weather.id === 'rainy'}
                  popups={popups.filter((p) => p.anchor === `plot-${plot.id}`)}
                  onOpenPlant={(id) => {
                    playSound('click', muted);
                    setPlantPlotId(id);
                  }}
                  onWater={handleWater}
                  onFertilize={handleFertilize}
                  onPlaceTrap={handlePlaceTrap}
                  onHarvest={handleOpenHarvest}
                  onClearWithered={handleClearWithered}
                />
              ))}
            </div>

            {/* Turn action & insurance strip */}
            <div className="rounded-2xl bg-white border border-[#E0DAC9] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleBuyInsurance}
                  disabled={insuredNextMonth || cash < INSURANCE_COST || month >= TOTAL_MONTHS}
                  className={`flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors whitespace-nowrap ${
                    insuredNextMonth
                      ? 'border-[#B9D8B3] bg-[#EDF6EA] text-[#265630] cursor-default'
                      : cash < INSURANCE_COST || month >= TOTAL_MONTHS
                        ? 'border-[#E6E2D6] bg-[#F5F2EA] text-[#9BA194] cursor-not-allowed'
                        : 'border-[#C8D4C0] bg-[#FAFBF8] text-[#2F4F2F] hover:bg-[#EEF4EA] cursor-pointer active:scale-[0.98]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  {insuredNextMonth
                    ? 'ซื้อประกันพืชผลแล้ว'
                    : `ซื้อประกันภัย (${formatBaht(INSURANCE_COST)})`}
                </button>
                <p className="text-xs text-[#647060] tabular-nums">
                  {month >= TOTAL_MONTHS
                    ? 'เดือนสุดท้ายแล้ว เก็บเกี่ยวและกดสรุปผลได้เลย'
                    : `ค่าน้ำไฟสิ้นเดือน ${formatBaht(BASE_UPKEEP_COST)}`}
                </p>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#D97706] px-6 text-sm sm:text-base font-semibold text-white transition-transform hover:bg-[#B45309] active:scale-[0.98] cursor-pointer shadow-sm whitespace-nowrap shrink-0"
              >
                {month >= TOTAL_MONTHS ? 'สรุปผลประกอบการ 12 เดือน' : `จบเดือน${currentMonthLabel} (เดือนถัดไป)`}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </section>

          {/* Right side panel: Storage & Live Financial Dashboard */}
          <aside className="lg:col-span-4 space-y-5">
            {/* Warehouse / Storage */}
            <div className="rounded-2xl bg-white border border-[#E0DAC9] p-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFEAE0]">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[#263124] font-display">
                  <Archive className="w-4 h-4 text-[#6A9A56]" />
                  คลังผลผลิต
                </h2>
                <span className="text-xs text-[#667062] tabular-nums">
                  {storage.length}/{MAX_STORAGE_SLOTS} ช่อง
                </span>
              </div>

              {storage.length === 0 ? (
                <p className="py-5 text-center text-xs text-[#747E6F] leading-relaxed">
                  ยังไม่มีผลผลิตในคลัง<br />
                  เมื่อเก็บเกี่ยวสามารถเลือกเก็บไว้รอราคาขึ้นได้
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {storage.map((item) => {
                    const crop = CROPS[item.cropId];
                    const salePrice = calculateStorageSalePrice(item, market.prices[item.cropId]);
                    const spoilagePct = Math.min(60, Math.round(item.monthsStored * crop.spoilageRate * 100));
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-xl bg-[#FAF8F2] border border-[#EAE4D5] p-2.5"
                      >
                        <CropIcon cropId={item.cropId} stage="mature" className="w-10 h-10 shrink-0" />
                        <div className="min-w-0 flex-1 text-xs">
                          <p className="font-semibold text-[#263124] truncate">{crop.shortName}</p>
                          <p className="text-[#667062] tabular-nums">
                            เก็บ {item.monthsStored} เดือน
                            {spoilagePct > 0 ? ` · เสื่อม -${spoilagePct}%` : ' · สดคงที่'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSellStorageItem(item.id)}
                          className="h-9 rounded-lg bg-[#D97706] px-3 text-xs font-semibold text-white hover:bg-[#B45309] cursor-pointer whitespace-nowrap tabular-nums shrink-0"
                        >
                          ขาย {formatBaht(salePrice)}
                        </button>
                      </div>
                    );
                  })}
                  <div className="flex justify-between pt-2 text-xs text-[#546050] border-t border-[#EFEAE0] tabular-nums">
                    <span>มูลค่ารวมในคลัง</span>
                    <span className="font-semibold text-[#2F4F2F]">{formatBaht(totalStorageValue)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Live financial dashboard */}
            <div className="rounded-2xl bg-white border border-[#E0DAC9] p-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFEAE0]">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[#263124] font-display">
                  <BarChart3 className="w-4 h-4 text-[#6A9A56]" />
                  สรุปผลประกอบการ
                </h2>
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    netProfit >= 0 ? 'text-[#2E6B3E]' : 'text-[#B91C1C]'
                  }`}
                >
                  กำไร {formatBaht(netProfit, true)}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs tabular-nums mb-4">
                <div className="rounded-xl bg-[#F2F7F0] p-2.5">
                  <p className="text-[#566652]">รายรับสะสม</p>
                  <p className="mt-0.5 text-sm font-bold text-[#2E6B3E]">+{formatBaht(totalRevenue)}</p>
                </div>
                <div className="rounded-xl bg-[#FAF2E9] p-2.5">
                  <p className="text-[#725941]">รายจ่ายสะสม</p>
                  <p className="mt-0.5 text-sm font-bold text-[#A24E12]">-{formatBaht(totalExpense)}</p>
                </div>
              </div>

              <FinanceChart
                history={history}
                currentMonth={month}
                liveIncome={monthIncome}
                liveExpense={monthExpense}
              />

              <p className="mt-3 pt-3 border-t border-[#EFEAE0] text-xs text-[#647060] leading-relaxed">
                คำแนะนำ: {weather.tip}
              </p>
            </div>
          </aside>
        </div>
      </main>

      {/* Modals */}
      {plantPlotId !== null && (
        <PlantPickerModal
          plotId={plantPlotId}
          currentMonth={month}
          cash={cash}
          market={market}
          onSelect={handleSelectCrop}
          onClose={() => setPlantPlotId(null)}
        />
      )}

      {pendingHarvest && (
        <HarvestModal
          pending={pendingHarvest}
          storageCount={storage.length}
          marketDeltaPct={market.deltasPct[pendingHarvest.cropId]}
          onSellNow={handleSellHarvestNow}
          onStore={handleStoreHarvest}
          onClose={() => setPendingHarvest(null)}
        />
      )}

      {eventReport && (
        <EventModal report={eventReport} onContinue={handleCloseEventModal} />
      )}

      {(gameState === 'VICTORY' || gameState === 'GAME_OVER') && (
        <EndGameModal
          bankrupt={gameState === 'GAME_OVER'}
          endingCash={cash}
          netProfit={cash - STARTING_CASH}
          totalRevenue={totalRevenue}
          totalExpense={totalExpense}
          autoSoldStorageValue={autoSoldStorageValue}
          breakdown={breakdown}
          rank={getRankForProfit(cash - STARTING_CASH, gameState === 'GAME_OVER')}
          highScore={highScore}
          isNewBest={isNewBest}
          history={history}
          onPlayAgain={startNewGame}
        />
      )}
    </div>
  );
}
