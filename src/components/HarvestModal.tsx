import { Archive, Banknote, X } from 'lucide-react';
import { CROPS, MAX_STORAGE_SLOTS } from '../game/data';
import { formatBaht } from '../game/engine';
import type { PendingHarvest } from '../game/types';
import { CropIcon } from './CropIcon';

interface HarvestModalProps {
  pending: PendingHarvest;
  storageCount: number;
  marketDeltaPct: number;
  onSellNow: () => void;
  onStore: () => void;
  onClose: () => void;
}

export function HarvestModal({
  pending,
  storageCount,
  marketDeltaPct,
  onSellNow,
  onStore,
  onClose,
}: HarvestModalProps) {
  const crop = CROPS[pending.cropId];
  const profit = pending.currentSalePrice - pending.investedCost;
  const storageFull = storageCount >= MAX_STORAGE_SLOTS;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1F291D]/45 p-0 sm:p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="harvest-modal-title"
    >
      <div
        className="animate-pop-in w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-[#FCFBF7] border border-[#DFD8C8] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-[#6A7564]">แปลงที่ {pending.plotId + 1} · เก็บเกี่ยวผลผลิต</p>
            <h2 id="harvest-modal-title" className="text-xl font-semibold text-[#263124] font-display">
              {crop.name} พร้อมแล้ว!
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

        <div className="my-5 flex items-center gap-4 rounded-xl bg-[#F4F0E2] p-4">
          <CropIcon cropId={pending.cropId} stage="mature" className="w-16 h-16 shrink-0" />
          <div className="text-sm space-y-1 tabular-nums">
            <div className="flex items-center gap-2 text-[#546050]">
              <span>คุณภาพผลผลิต</span>
              <span className="font-semibold text-[#2F4F2F]">×{pending.qualityMultiplier.toFixed(2)}</span>
            </div>
            <div className="flex items-center gap-2 text-[#546050]">
              <span>ราคาตลาดเดือนนี้</span>
              <span
                className={`font-medium ${
                  marketDeltaPct > 0 ? 'text-[#2E6B3E]' : marketDeltaPct < 0 ? 'text-[#B45309]' : 'text-[#546050]'
                }`}
              >
                {marketDeltaPct > 0 ? `▲ +${marketDeltaPct}%` : marketDeltaPct < 0 ? `▼ ${marketDeltaPct}%` : 'ทรงตัว'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[#546050]">
              <span>ต้นทุนรวม</span>
              <span>{formatBaht(pending.investedCost)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onSellNow}
            className="flex w-full items-center justify-between rounded-xl bg-[#D97706] px-4 py-3.5 text-left text-white transition-transform hover:bg-[#B45309] active:scale-[0.98] cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Banknote className="w-5 h-5 shrink-0" />
              <span>
                <span className="block text-sm font-semibold">ขายทันที</span>
                <span className="block text-xs opacity-90 tabular-nums">
                  {profit >= 0 ? `กำไรสุทธิ +${formatBaht(profit)}` : `ขาดทุน ${formatBaht(profit)}`}
                </span>
              </span>
            </span>
            <span className="text-base font-bold tabular-nums">{formatBaht(pending.currentSalePrice)}</span>
          </button>

          <button
            type="button"
            disabled={storageFull}
            onClick={onStore}
            className={`flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left transition-colors ${
              storageFull
                ? 'border-[#E0DACB] bg-[#F2EEE4] text-[#8F9689] cursor-not-allowed'
                : 'border-[#C8D4C0] bg-white text-[#263124] hover:bg-[#F3F7EE] cursor-pointer active:scale-[0.98]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Archive className="w-5 h-5 shrink-0 text-[#4F7E41]" />
              <span>
                <span className="block text-sm font-semibold">
                  {storageFull ? 'คลังผลผลิตเต็มแล้ว' : 'เก็บเข้าคลังรอราคาขึ้น'}
                </span>
                <span className="block text-xs text-[#647060]">
                  {crop.spoilageRate === 0
                    ? 'ข้าวเก็บได้ไม่เสื่อมราคา'
                    : `เสื่อมราคาเดือนละ ${Math.round(crop.spoilageRate * 100)}%`}
                </span>
              </span>
            </span>
            <span className="text-xs font-medium text-[#546050] tabular-nums whitespace-nowrap">
              {storageCount}/{MAX_STORAGE_SLOTS}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
