import {
  BANKRUPT_RANK,
  BASE_UPKEEP_COST,
  CROPS,
  CROP_ORDER,
  PLOT_COUNT,
  RANKS,
  STARTING_CASH,
  WEATHERS,
} from './data';
import type {
  CropId,
  EventReport,
  MarketState,
  PlotState,
  RandomEvent,
  RankInfo,
  StorageItem,
  WeatherInfo,
} from './types';

export function createInitialPlots(): PlotState[] {
  return Array.from({ length: PLOT_COUNT }, (_, idx) => ({
    id: idx,
    cropId: null,
    ageMonths: 0,
    health: 100,
    bonusYieldPct: 0,
    wateredThisMonth: false,
    fertilizedThisMonth: false,
    hasPestTrap: false,
    investedCost: 0,
    withered: false,
  }));
}

export function formatBaht(amount: number, showSign = false): string {
  const rounded = Math.round(amount);
  const absFormatted = Math.abs(rounded).toLocaleString('th-TH');
  if (rounded < 0) return `-฿${absFormatted}`;
  if (showSign && rounded > 0) return `+฿${absFormatted}`;
  return `฿${absFormatted}`;
}

export function getHealthLabel(health: number): { text: string; tone: 'good' | 'warn' | 'bad' } {
  if (health >= 70) return { text: 'แข็งแรง', tone: 'good' };
  if (health >= 40) return { text: 'ปานกลาง', tone: 'warn' };
  return { text: 'อ่อนแอ', tone: 'bad' };
}

export function calculateQualityMultiplier(plot: PlotState): number {
  // Health contributes 0.5x to 1.05x, fertilizer adds up to +0.45x
  const healthFactor = plot.health >= 85 ? 1.05 : Math.max(0.45, plot.health / 95);
  const fertBonus = plot.bonusYieldPct / 100;
  return Number((healthFactor + fertBonus).toFixed(2));
}

export function calculateStorageSalePrice(item: StorageItem, marketPrice: number): number {
  const crop = CROPS[item.cropId];
  const spoilageLoss = Math.min(0.6, item.monthsStored * crop.spoilageRate);
  const freshnessFactor = 1 - spoilageLoss;
  return Math.max(100, Math.round(marketPrice * item.qualityMultiplier * freshnessFactor));
}

export function rollWeather(prevId?: string): WeatherInfo {
  const pool = WEATHERS.map((w) => ({
    item: w,
    weight: w.id === prevId ? 0.6 : w.isHazard ? 1.0 : 1.35,
  }));
  const total = pool.reduce((sum, x) => sum + x.weight, 0);
  let r = Math.random() * total;
  for (const entry of pool) {
    r -= entry.weight;
    if (r <= 0) return entry.item;
  }
  return WEATHERS[0];
}

export function rollMarket(eventBoost?: Partial<Record<CropId, number>>): MarketState {
  const prices = {} as Record<CropId, number>;
  const deltasPct = {} as Record<CropId, number>;

  let topGainCrop: CropId = 'rice';
  let topGain = -999;
  let topDropCrop: CropId = 'rice';
  let topDrop = 999;

  for (const cropId of CROP_ORDER) {
    const base = CROPS[cropId].basePrice;
    // Normal supply/demand swing -22% to +26%
    const swing = (Math.random() * 0.48) - 0.22;
    const boost = eventBoost?.[cropId] ?? 0;
    const multiplier = Math.max(0.62, Math.min(1.65, 1 + swing + boost));
    const finalPrice = Math.round((base * multiplier) / 50) * 50;
    const pct = Math.round(((finalPrice - base) / base) * 100);
    prices[cropId] = finalPrice;
    deltasPct[cropId] = pct;

    if (pct > topGain) {
      topGain = pct;
      topGainCrop = cropId;
    }
    if (pct < topDrop) {
      topDrop = pct;
      topDropCrop = cropId;
    }
  }

  let headline = 'ราคาตลาดเกษตรทรงตัว ซื้อขายคล่องตัว';
  if (topGain >= 20) {
    headline = `${CROPS[topGainCrop].shortName}ราคาพุ่ง +${topGain}% จากความต้องการสูง`;
  } else if (topDrop <= -16) {
    headline = `${CROPS[topDropCrop].shortName}ล้นตลาด ราคาอ่อนตัว ${topDrop}%`;
  }

  return { prices, deltasPct, headline };
}

export function rollRandomEvent(weather: WeatherInfo): RandomEvent {
  const events: RandomEvent[] = [
    {
      id: 'export-boom',
      title: 'เทศกาลส่งออกทุเรียนบูม',
      emoji: '🚢',
      severity: 'good',
      description: 'คู่ค้าต่างประเทศสั่งซื้อล็อตใหญ่ ดันราคาทุเรียนและผักคุณภาพสูงขึ้น',
      econLesson: 'อุปสงค์ (Demand) เพิ่มสูงทำให้ราคาสินค้าปรับขึ้นตามกลไกตลาด',
      priceBoost: { durian: 0.32, hydro: 0.12 },
    },
    {
      id: 'rice-festival',
      title: 'โครงการข้าวหอมพรีเมียม',
      emoji: '🏅',
      severity: 'good',
      description: 'โรงสีเปิดรับซื้อข้าวหอมมะลิในราคาสูงกว่าปกติพร้อมโบนัสคุณภาพ',
      econLesson: 'การสร้างมูลค่าเพิ่มให้สินค้าเกษตรช่วยลดความผันผวนของรายได้',
      priceBoost: { rice: 0.3 },
    },
    {
      id: 'organic-subsidy',
      title: 'เงินอุดหนุนเกษตรอินทรีย์',
      emoji: '💰',
      severity: 'good',
      description: 'หน่วยงานท้องถิ่นมอบทุนสนับสนุนการลดสารเคมีและดูแลดิน',
      econLesson: 'นโยบายภาครัฐช่วยลดต้นทุนและเสริมสภาพคล่องให้เกษตรกรรายย่อย',
      cashDelta: 1200,
    },
    {
      id: 'salad-trend',
      title: 'กระแสรักสุขภาพมาแรง',
      emoji: '🥗',
      severity: 'good',
      description: 'ร้านอาหารและผู้บริโภคต้องการผักสลัดปลอดสารเพิ่มขึ้นมาก',
      econLesson: 'พืชหมุนเวียนไวช่วยให้ปรับตัวตามเทรนด์ผู้บริโภคได้ทันเวลา',
      priceBoost: { hydro: 0.35 },
    },
    {
      id: 'pest-outbreak',
      title: 'ศัตรูพืชระบาด',
      emoji: '🐛',
      severity: 'bad',
      description: 'แมลงศัตรูพืชบุกแปลงเกษตร แปลงที่ไม่มีกับดักแมลงจะได้รับความเสียหาย',
      econLesson: 'การลงทุนป้องกันความเสี่ยงล่วงหน้ามักคุ้มกว่าการแก้ไขหลังเกิดความเสียหาย',
      isPestEvent: true,
      requiresTrapProtection: true,
    },
    {
      id: 'pump-repair',
      title: 'ซ่อมบำรุงระบบน้ำและท่อ',
      emoji: '🔧',
      severity: 'bad',
      description: 'ปั๊มน้ำประจำฟาร์มขัดข้อง ต้องจ่ายค่าซ่อมฉุกเฉินเพื่อไม่ให้แปลงขาดน้ำ',
      econLesson: 'การกันเงินสดสำรองฉุกเฉินช่วยให้ธุรกิจไม่สะดุดเมื่อเจอรายจ่ายไม่คาดฝัน',
      cashDelta: -950,
    },
    {
      id: 'oversupply-dip',
      title: 'ผลผลิตล้นตลาด',
      emoji: '📦',
      severity: 'bad',
      description: 'หลายจังหวัดเก็บเกี่ยวพร้อมกัน ทำให้ราคาพืชผลในเดือนนี้อ่อนตัวลง',
      econLesson: 'หากมีคลังเก็บผลผลิต คุณสามารถชะลอการขายเพื่อรอจังหวะราคาฟื้นตัวได้',
      priceBoost: { rice: -0.15, hydro: -0.18, durian: -0.12 },
    },
    {
      id: 'calm-market',
      title: 'เดือนแห่งความพอเพียง',
      emoji: '🏡',
      severity: 'neutral',
      description: 'สถานการณ์ตลาดและอากาศราบรื่น เหมาะแก่การวางแผนรอบการปลูกถัดไป',
      econLesson: 'การกระจายปลูกพืชทั้งระยะสั้นและระยะยาวช่วยให้เงินสดไหลเวียนสม่ำเสมอ',
    },
    {
      id: 'fertile-soil',
      title: 'ดินและน้ำอุดมสมบูรณ์',
      emoji: '✨',
      severity: 'good',
      description: 'อินทรียวัตถุในดินดีเยี่ยม พืชที่กำลังปลูกทุกแปลงสุขภาพดีขึ้น +12%',
      econLesson: 'การดูแลปัจจัยการผลิตอย่างสม่ำเสมอช่วยเพิ่มคุณภาพผลผลิตต่อไร่',
      healthDelta: 12,
    },
  ];

  // Bias slightly toward matching weather
  if (weather.id === 'drought') {
    events.push({
      id: 'heat-wave',
      title: 'คลื่นความร้อนสะสม',
      emoji: '🔥',
      severity: 'bad',
      description: 'อากาศร้อนจัดกว่าปกติ แปลงที่ไม่ได้รดน้ำอาจเหี่ยวเฉาเร็ว',
      econLesson: 'ความเสี่ยงด้านสภาพอากาศเป็นต้นทุนแฝงที่ควรวางแผนรับมือเสมอ',
      isDroughtEvent: true,
    });
  } else if (weather.id === 'storm') {
    events.push({
      id: 'wind-gust',
      title: 'ลมกระโชกแรง',
      emoji: '💨',
      severity: 'bad',
      description: 'ลมฝนพัดกิ่งและต้นพืชเสียหายบางส่วน ประกันภัยพืชผลช่วยชดเชยได้',
      econLesson: 'ประกันภัยช่วยเปลี่ยนความเสี่ยงขนาดใหญ่ที่ไม่แน่นอนให้เป็นต้นทุนที่คาดการณ์ได้',
      isStormEvent: true,
    });
  }

  return events[Math.floor(Math.random() * events.length)];
}

export interface AdvanceMonthResult {
  nextPlots: PlotState[];
  nextStorage: StorageItem[];
  nextWeather: WeatherInfo;
  nextMarket: MarketState;
  nextCash: number;
  monthIncome: number;
  monthExpense: number;
  upkeepPaid: number;
  insurancePayout: number;
  report: EventReport;
}

export function advanceMonthSimulation(params: {
  currentMonth: number;
  cash: number;
  plots: PlotState[];
  storage: StorageItem[];
  currentWeather: WeatherInfo;
  insuredForNextMonth: boolean;
}): AdvanceMonthResult {
  const { currentMonth, cash, plots, storage, currentWeather, insuredForNextMonth } = params;
  const notes: string[] = [];
  let insurancePayout = 0;
  let monthIncome = 0;
  let monthExpense = BASE_UPKEEP_COST;
  const upkeepPaid = BASE_UPKEEP_COST;

  // Roll the upcoming month's weather, event & market
  const nextWeather = rollWeather(currentWeather.id);
  const event = rollRandomEvent(nextWeather);
  const nextMarket = rollMarket(event.priceBoost);

  // Apply cash event delta
  let cashEventDelta = 0;
  if (event.cashDelta) {
    if (event.cashDelta > 0) {
      cashEventDelta = event.cashDelta;
      monthIncome += event.cashDelta;
      notes.push(`ได้รับเงินสนับสนุน +${formatBaht(event.cashDelta)}`);
    } else {
      const loss = Math.abs(event.cashDelta);
      if (insuredForNextMonth) {
        const payout = Math.round(loss * 0.5);
        insurancePayout += payout;
        monthIncome += payout;
        cashEventDelta = event.cashDelta + payout;
        monthExpense += loss;
        notes.push(`จ่ายค่าเสียหายฉุกเฉิน -${formatBaht(loss)} (ประกันชดเชย +${formatBaht(payout)})`);
      } else {
        cashEventDelta = event.cashDelta;
        monthExpense += loss;
        notes.push(`จ่ายค่าซ่อมแซมฉุกเฉิน -${formatBaht(loss)}`);
      }
    }
  }

  let witheredCount = 0;
  let matureReadyCount = 0;
  let damageEventsCount = 0;

  // Update each plot (growing during currentWeather + hit by event)
  const nextPlots = plots.map((plot) => {
    if (!plot.cropId || plot.withered) {
      return { ...plot, wateredThisMonth: false, fertilizedThisMonth: false };
    }

    const crop = CROPS[plot.cropId];
    let health = plot.health;
    let age = plot.ageMonths;
    let hasPestTrap = plot.hasPestTrap;

    // 1. Aging (only grow if not already mature)
    if (age < crop.growthMonths) {
      age += 1;
    }

    // 2. Weather impact based on the month that just passed
    if (currentWeather.id === 'rainy') {
      health = Math.min(100, health + 10);
    } else if (currentWeather.id === 'drought' && !plot.wateredThisMonth) {
      const penalty = crop.droughtVulnerability;
      health -= penalty;
      damageEventsCount += 1;
      notes.push(`แปลง ${plot.id + 1} (${crop.shortName}) ขาดน้ำช่วงแล้ง -${penalty}% สุขภาพ`);
    } else if (currentWeather.id === 'storm') {
      const rawPenalty = plot.wateredThisMonth ? Math.round(crop.stormVulnerability * 0.75) : crop.stormVulnerability;
      const penalty = insuredForNextMonth ? Math.round(rawPenalty * 0.5) : rawPenalty;
      health -= penalty;
      damageEventsCount += 1;
      notes.push(
        `แปลง ${plot.id + 1} (${crop.shortName}) เจอพายุฝน -${penalty}%${insuredForNextMonth ? ' (ประกันช่วยลดความเสียหาย)' : ''}`
      );
    } else if (!plot.wateredThisMonth && currentWeather.id !== 'breeze') {
      health -= 8;
    } else if (plot.wateredThisMonth) {
      health = Math.min(100, health + 5);
    }

    // 3. Random event impact
    if (event.healthDelta) {
      health = Math.min(100, health + event.healthDelta);
    }

    if (event.isPestEvent) {
      if (hasPestTrap) {
        hasPestTrap = false;
        notes.push(`กับดักแมลงช่วยปกป้องแปลง ${plot.id + 1} (${crop.shortName}) สำเร็จ`);
      } else {
        const rawPenalty = crop.pestVulnerability;
        const penalty = insuredForNextMonth ? Math.round(rawPenalty * 0.55) : rawPenalty;
        health -= penalty;
        damageEventsCount += 1;
        notes.push(
          `แมลงระบาดแปลง ${plot.id + 1} (${crop.shortName}) -${penalty}% สุขภาพ${insuredForNextMonth ? ' (ประกันช่วยลดผลกระทบ)' : ''}`
        );
      }
    }

    if (event.isDroughtEvent && !plot.wateredThisMonth) {
      const penalty = 12;
      health -= penalty;
      damageEventsCount += 1;
      notes.push(`คลื่นความร้อนกระทบแปลง ${plot.id + 1} -${penalty}% สุขภาพ`);
    }

    if (event.isStormEvent) {
      const penalty = insuredForNextMonth ? 8 : 16;
      health -= penalty;
      damageEventsCount += 1;
      notes.push(`ลมกระโชกกระทบแปลง ${plot.id + 1} -${penalty}% สุขภาพ`);
    }

    // Check wither
    let withered = false;
    if (health <= 0) {
      health = 0;
      withered = true;
      witheredCount += 1;
      notes.push(`แปลง ${plot.id + 1} (${crop.shortName}) เหี่ยวเฉาเสียหายทั้งหมด`);
      if (insuredForNextMonth) {
        const indemnity = Math.round(plot.investedCost * 0.5);
        insurancePayout += indemnity;
        monthIncome += indemnity;
        cashEventDelta += indemnity;
        notes.push(`ประกันภัยชดเชยต้นทุนแปลง ${plot.id + 1} +${formatBaht(indemnity)}`);
      }
    } else if (age >= crop.growthMonths) {
      matureReadyCount += 1;
    }

    return {
      ...plot,
      ageMonths: age,
      health: Math.round(Math.max(0, Math.min(100, health))),
      wateredThisMonth: false,
      fertilizedThisMonth: false,
      hasPestTrap,
      withered,
    };
  });

  // Small insurance compensation if plants suffered damage without withering
  if (insuredForNextMonth && damageEventsCount > 0 && witheredCount === 0 && !event.cashDelta) {
    const partialPayout = Math.min(1200, damageEventsCount * 350);
    insurancePayout += partialPayout;
    monthIncome += partialPayout;
    cashEventDelta += partialPayout;
    notes.push(`ประกันภัยพืชผลจ่ายค่าชดเชยความเสียหาย +${formatBaht(partialPayout)}`);
  }

  // Age stored items
  const nextStorage = storage.map((item) => ({
    ...item,
    monthsStored: item.monthsStored + 1,
  }));

  if (nextStorage.some((item) => CROPS[item.cropId].spoilageRate > 0)) {
    notes.push('ผัก/ทุเรียนในคลังมีอายุเพิ่มขึ้น ควรตรวจดูราคาขายเพื่อลดการเสื่อมสภาพ');
  }

  if (notes.length === 0) {
    notes.push('พืชทุกแปลงเจริญเติบโตเรียบร้อย ไม่มีเหตุเสียหายรุนแรง');
  }

  const nextCash = cash - BASE_UPKEEP_COST + cashEventDelta;

  return {
    nextPlots,
    nextStorage,
    nextWeather,
    nextMarket,
    nextCash,
    monthIncome,
    monthExpense,
    upkeepPaid,
    insurancePayout,
    report: {
      month: currentMonth + 1,
      weather: nextWeather,
      event,
      notes,
      insurancePayout,
      upkeepPaid,
      harvestedCount: matureReadyCount,
      witheredCount,
      marketHeadline: nextMarket.headline,
    },
  };
}

export function getRankForProfit(netProfit: number, bankrupt: boolean): RankInfo {
  if (bankrupt) return BANKRUPT_RANK;
  for (const rank of RANKS) {
    if (netProfit >= rank.minProfit) return rank;
  }
  return RANKS[RANKS.length - 1];
}

export function getInitialCash(): number {
  return STARTING_CASH;
}
