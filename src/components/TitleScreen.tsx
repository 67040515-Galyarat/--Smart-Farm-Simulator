import { Play, Trophy } from 'lucide-react';
import { CROPS, CROP_ORDER, STARTING_CASH, TOTAL_MONTHS } from '../game/data';
import { formatBaht } from '../game/engine';
import type { HighScoreRecord } from '../game/types';
import { CropIcon } from './CropIcon';

interface TitleScreenProps {
  highScore: HighScoreRecord;
  onStart: () => void;
}

export function TitleScreen({ highScore, onStart }: TitleScreenProps) {
  return (
    <main className="min-h-screen bg-[#F6F4EC] flex items-center justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-4xl">
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          {/* Left hero copy */}
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-medium text-[#5A6E50]">
              เกมจำลองเศรษฐศาสตร์เกษตร · {TOTAL_MONTHS} เดือน · เล่นจบใน 3–5 นาที
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight text-[#233020] font-display text-balance">
              ไร่พอเพียง
            </h1>
            <p className="text-base sm:text-lg text-[#4D5949] leading-relaxed max-w-xl">
              บริหาร 4 แปลงเกษตรด้วยเงินทุนตั้งต้น{' '}
              <span className="font-semibold text-[#2F4F2F] tabular-nums">{formatBaht(STARTING_CASH)}</span>{' '}
              วางแผนปลูกพืชหมุนเวียน รับมือภัยแล้ง ศัตรูพืช และราคาตลาดผันผวน เพื่อสร้างกำไรสุทธิสูงสุดภายใน 12 เดือนโดยไม่ล้มละลาย
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStart}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#D97706] px-7 text-base font-semibold text-white transition-transform hover:bg-[#B45309] active:scale-[0.98] cursor-pointer shadow-sm whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                เริ่มบริหารฟาร์ม
              </button>

              {highScore.totalGames > 0 && (
                <div className="flex items-center gap-2 px-3 text-sm text-[#4F5B4B] tabular-nums">
                  <Trophy className="w-4 h-4 text-[#C7922E] shrink-0" />
                  <span>
                    สถิติสูงสุด {formatBaht(highScore.bestProfit, true)}
                    {highScore.bestRankTitle ? ` · ${highScore.bestRankTitle}` : ''}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E2DCCB] text-sm">
              <div>
                <p className="font-semibold text-[#263124]">วางแผนแปลง</p>
                <p className="mt-0.5 text-xs text-[#647060] leading-relaxed">เลือกพืช 3 ชนิดที่โตเร็ว-ช้าต่างกัน</p>
              </div>
              <div>
                <p className="font-semibold text-[#263124]">บริหารความเสี่ยง</p>
                <p className="mt-0.5 text-xs text-[#647060] leading-relaxed">กับดักแมลงและประกันภัยพืชผล</p>
              </div>
              <div>
                <p className="font-semibold text-[#263124]">จับจังหวะตลาด</p>
                <p className="mt-0.5 text-xs text-[#647060] leading-relaxed">ขายทันทีหรือเก็บเข้าคลังรอราคา</p>
              </div>
            </div>
          </div>

          {/* Right crop overview card */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E0D9C8] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#4B5647] font-display pb-2 border-b border-[#EFEAE0]">
              ข้อมูลพืชเศรษฐกิจทั้ง 3 ชนิด
            </h2>

            {CROP_ORDER.map((cropId) => {
              const crop = CROPS[cropId];
              return (
                <div key={cropId} className="flex items-center gap-3.5 py-1.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F5F1E6]">
                    <CropIcon cropId={cropId} stage="mature" className="w-12 h-12" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#263124] truncate">{crop.name}</h3>
                      <span className="text-xs text-[#687362] whitespace-nowrap tabular-nums">
                        {crop.growthMonths} เดือน
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#5E6859] tabular-nums">
                      ทุน {formatBaht(crop.seedCost)} · ขายฐาน {formatBaht(crop.basePrice)}
                    </p>
                    <p className="text-[11px] text-[#7A8474]">{crop.resilienceLabel}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
