import { X } from 'lucide-react';
import { CROPS, CROP_ORDER, TOTAL_MONTHS } from '../game/data';
import { formatBaht } from '../game/engine';
import type { CropId, MarketState } from '../game/types';
import { CropIcon } from './CropIcon';

interface PlantPickerModalProps {
  plotId: number;
  currentMonth: number;
  cash: number;
  market: MarketState;
  onSelect: (plotId: number, cropId: CropId) => void;
  onClose: () => void;
}

export function PlantPickerModal({
  plotId,
  currentMonth,
  cash,
  market,
  onSelect,
  onClose,
}: PlantPickerModalProps) {
  const monthsLeft = TOTAL_MONTHS - currentMonth;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1F291D]/45 p-0 sm:p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="plant-modal-title"
    >
      <div
        className="animate-pop-in w-full max-w-2xl rounded-t-3xl sm:rounded-2xl bg-[#FCFBF7] border border-[#DFD8C8] p-5 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E8E2D4]">
          <div>
            <p className="text-xs text-[#6A7564]">แปลงที่ {plotId + 1} · เงินสดคงเหลือ <span className="tabular-nums font-medium text-[#2F4F2F]">{formatBaht(cash)}</span></p>
            <h2 id="plant-modal-title" className="text-xl font-semibold text-[#263124] font-display">
              เลือกชนิดพืชที่ต้องการปลูก
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5F695B] hover:bg-[#EEE9DC] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {CROP_ORDER.map((cropId) => {
            const crop = CROPS[cropId];
            const canAfford = cash >= crop.seedCost;
            const willFinishInTime = crop.growthMonths <= monthsLeft;
            const estProfit = crop.basePrice - crop.seedCost;

            return (
              <div
                key={cropId}
                className={`flex flex-col rounded-2xl border p-4 transition-colors ${
                  canAfford
                    ? 'bg-white border-[#D9D5C7] hover:border-[#6A9A56]'
                    : 'bg-[#F5F2EA] border-[#E4DEC9] opacity-75'
                }`}
              >
                <div className="flex items-center justify-center h-24 rounded-xl bg-[#F4F0E4] mb-3">
                  <CropIcon cropId={cropId} stage="mature" className="w-20 h-20" />
                </div>

                <h3 className="text-base font-semibold text-[#263124] font-display">{crop.name}</h3>
                <p className="mt-0.5 text-xs text-[#687362]">{crop.resilienceLabel}</p>

                <dl className="mt-3 space-y-1.5 text-xs text-[#4D5748] border-t border-[#ECE7DA] pt-3 tabular-nums">
                  <div className="flex justify-between">
                    <dt className="text-[#6B7465]">ค่าเมล็ดพันธุ์</dt>
                    <dd className="font-semibold text-[#8A5312]">{formatBaht(crop.seedCost)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#6B7465]">ระยะเติบโต</dt>
                    <dd className={`font-medium ${!willFinishInTime ? 'text-[#B91C1C]' : ''}`}>
                      {crop.growthMonths} เดือน
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#6B7465]">ราคาตลาดตอนนี้</dt>
                    <dd className="font-medium text-[#2F4F2F]">
                      {formatBaht(market.prices[cropId])}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#6B7465]">กำไรคาดการณ์</dt>
                    <dd className="font-medium text-[#2F6F3E]">+{formatBaht(estProfit)}</dd>
                  </div>
                </dl>

                <p className="mt-2.5 text-[11px] leading-relaxed text-[#6E7767]">{crop.tip}</p>

                {!willFinishInTime && (
                  <p className="mt-2 text-[11px] font-medium text-[#B91C1C]">
                    เตือน: เหลืออีก {monthsLeft} เดือน อาจโตไม่ทันจบปี
                  </p>
                )}

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onSelect(plotId, cropId)}
                  className={`mt-auto pt-3 w-full`}
                >
                  <span
                    className={`flex h-10 w-full items-center justify-center rounded-xl text-sm font-medium transition-transform active:scale-[0.98] whitespace-nowrap ${
                      canAfford
                        ? 'bg-[#4F7E41] text-white hover:bg-[#3F6933] cursor-pointer'
                        : 'bg-[#DDD8CA] text-[#848A7E] cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? `ปลูก (${formatBaht(crop.seedCost)})` : 'เงินไม่พอ'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
