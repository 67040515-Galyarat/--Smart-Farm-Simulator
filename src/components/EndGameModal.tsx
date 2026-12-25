import { Check, RotateCcw, Share2, Trophy } from 'lucide-react';
import { useState } from 'react';
import { formatBaht } from '../game/engine';
import type { ExpenseBreakdown, HighScoreRecord, MonthlyRecord, RankInfo } from '../game/types';
import { FinanceChart } from './FinanceChart';

interface EndGameModalProps {
  bankrupt: boolean;
  endingCash: number;
  netProfit: number;
  totalRevenue: number;
  totalExpense: number;
  autoSoldStorageValue: number;
  breakdown: ExpenseBreakdown;
  rank: RankInfo;
  highScore: HighScoreRecord;
  isNewBest: boolean;
  history: MonthlyRecord[];
  onPlayAgain: () => void;
}

export function EndGameModal({
  bankrupt,
  endingCash,
  netProfit,
  totalRevenue,
  totalExpense,
  autoSoldStorageValue,
  breakdown,
  rank,
  highScore,
  isNewBest,
  history,
  onPlayAgain,
}: EndGameModalProps) {
  const [copied, setCopied] = useState(false);

  const roiPct = totalExpense > 0 ? Math.round((netProfit / totalExpense) * 100) : 0;

  const handleShare = async () => {
    const shareText = [
      `🌾 ไร่พอเพียง — สรุปผลประกอบการ 12 เดือน`,
      `ฉายา: ${rank.badgeEmoji} ${rank.title}`,
      `กำไรสุทธิ: ${formatBaht(netProfit, true)} (ROI ${roiPct >= 0 ? '+' : ''}${roiPct}%)`,
      `เงินสดปลายปี: ${formatBaht(endingCash)}`,
      `มาลองแข่งบริหารฟาร์มกัน!`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for restricted clipboard contexts
      const ta = document.createElement('textarea');
      ta.value = shareText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F291D]/55 p-3 sm:p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="endgame-title"
    >
      <div className="animate-pop-in w-full max-w-xl rounded-2xl bg-[#FCFBF7] border border-[#DFD8C8] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F4F0E2] text-4xl">
            {rank.badgeEmoji}
          </div>
          <p className="mt-3 text-xs font-medium text-[#647060]">
            {bankrupt ? 'จบเกม — เงินทุนติดลบ' : 'จบปีการเพาะปลูกครบ 12 เดือน'}
            {isNewBest && !bankrupt ? ' · สถิติสูงสุดใหม่!' : ''}
          </p>
          <h2 id="endgame-title" className="mt-1 text-2xl font-bold text-[#263124] font-display">
            {rank.title}
          </h2>
          <p className="mt-1.5 text-sm text-[#596455] leading-relaxed max-w-md mx-auto">
            {rank.summary}
          </p>
        </div>

        {/* Key Metrics */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 text-center tabular-nums">
          <div className="rounded-xl bg-white border border-[#E6E0D2] p-3">
            <p className="text-[11px] text-[#667062]">กำไรสุทธิ</p>
            <p
              className={`mt-0.5 text-lg font-bold ${
                netProfit >= 0 ? 'text-[#2E6B3E]' : 'text-[#B91C1C]'
              }`}
            >
              {formatBaht(netProfit, true)}
            </p>
          </div>
          <div className="rounded-xl bg-white border border-[#E6E0D2] p-3">
            <p className="text-[11px] text-[#667062]">เงินสดปลายปี</p>
            <p className="mt-0.5 text-lg font-bold text-[#263124]">{formatBaht(endingCash)}</p>
          </div>
          <div className="rounded-xl bg-white border border-[#E6E0D2] p-3">
            <p className="text-[11px] text-[#667062]">ผลตอบแทน ROI</p>
            <p
              className={`mt-0.5 text-lg font-bold ${
                roiPct >= 0 ? 'text-[#2E6B3E]' : 'text-[#B91C1C]'
              }`}
            >
              {roiPct >= 0 ? '+' : ''}{roiPct}%
            </p>
          </div>
        </div>

        {autoSoldStorageValue > 0 && (
          <p className="mt-3 text-center text-xs text-[#3C6A38] tabular-nums">
            ขายผลผลิตคงเหลือในคลังอัตโนมัติ ณ สิ้นปี +{formatBaht(autoSoldStorageValue)}
          </p>
        )}

        {/* Financial breakdown */}
        <div className="mt-4 rounded-xl bg-white border border-[#E6E0D2] p-4">
          <h3 className="text-xs font-semibold text-[#566152] mb-2.5">สรุปรายรับ – รายจ่ายตลอดรอบ</h3>
          <dl className="space-y-1.5 text-sm tabular-nums">
            <div className="flex justify-between text-[#2E6B3E]">
              <dt>รายรับรวมทั้งหมด</dt>
              <dd className="font-semibold">+{formatBaht(totalRevenue)}</dd>
            </div>
            <div className="flex justify-between text-[#5F695B] text-xs pt-1 border-t border-[#F1ECE0]">
              <dt>ค่าเมล็ดพันธุ์</dt>
              <dd>-{formatBaht(breakdown.seeds)}</dd>
            </div>
            <div className="flex justify-between text-[#5F695B] text-xs">
              <dt>ค่าน้ำและปุ๋ยดูแลแปลง</dt>
              <dd>-{formatBaht(breakdown.care)}</dd>
            </div>
            <div className="flex justify-between text-[#5F695B] text-xs">
              <dt>ค่ากับดักแมลงและประกันภัย</dt>
              <dd>-{formatBaht(breakdown.protection)}</dd>
            </div>
            <div className="flex justify-between text-[#5F695B] text-xs">
              <dt>ค่าบำรุงพื้นฐานและเหตุฉุกเฉิน</dt>
              <dd>-{formatBaht(breakdown.upkeep)}</dd>
            </div>
            <div className="flex justify-between font-semibold text-[#8A5312] pt-1.5 border-t border-[#E8E2D4]">
              <dt>รายจ่ายรวมทั้งหมด</dt>
              <dd>-{formatBaht(totalExpense)}</dd>
            </div>
          </dl>
        </div>

        {/* Yearly bar chart */}
        <div className="mt-4 rounded-xl bg-white border border-[#E6E0D2] p-4">
          <FinanceChart history={history} currentMonth={13} liveIncome={0} liveExpense={0} compact />
        </div>

        {/* Best score from localStorage */}
        <div className="mt-3 flex items-center justify-between px-1 text-xs text-[#616C5D] tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-[#C7922E]" />
            สถิติสูงสุด: {formatBaht(highScore.bestProfit, true)}
            {highScore.bestRankTitle ? ` (${highScore.bestRankTitle})` : ''}
          </span>
          <span>เล่นแล้ว {highScore.totalGames} รอบ</span>
        </div>

        {/* Actions */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleShare}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#C9D2C0] bg-white px-4 text-sm font-medium text-[#2F4F2F] transition-colors hover:bg-[#F3F7EE] cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-4 h-4 text-[#2E6B3E]" /> : <Share2 className="w-4 h-4" />}
            {copied ? 'คัดลอกผลคะแนนแล้ว' : 'แชร์ผลคะแนน'}
          </button>

          <button
            type="button"
            onClick={onPlayAgain}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 text-sm font-semibold text-white transition-transform hover:bg-[#B45309] active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            เริ่มเล่นใหม่อีกครั้ง
          </button>
        </div>
      </div>
    </div>
  );
}
