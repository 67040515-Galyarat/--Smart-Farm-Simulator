import { Droplets, ShieldCheck, Sparkles, Sprout, Trash2, Bug, ShoppingBasket } from 'lucide-react';
import { CROPS } from '../game/data';
import { calculateQualityMultiplier, formatBaht, getHealthLabel } from '../game/engine';
import type { FloatingPopup, PlotState } from '../game/types';
import { CropIcon } from './CropIcon';

interface PlotCardProps {
  plot: PlotState;
  cash: number;
  marketPrice: number;
  isRainy: boolean;
  popups: FloatingPopup[];
  onOpenPlant: (plotId: number) => void;
  onWater: (plotId: number) => void;
  onFertilize: (plotId: number) => void;
  onPlaceTrap: (plotId: number) => void;
  onHarvest: (plotId: number) => void;
  onClearWithered: (plotId: number) => void;
}

export function PlotCard({
  plot,
  cash,
  marketPrice,
  isRainy,
  popups,
  onOpenPlant,
  onWater,
  onFertilize,
  onPlaceTrap,
  onHarvest,
  onClearWithered,
}: PlotCardProps) {
  const crop = plot.cropId ? CROPS[plot.cropId] : null;
  const isMature = crop ? plot.ageMonths >= crop.growthMonths && !plot.withered : false;

  let stage: 'empty' | 'sprout' | 'growing' | 'mature' | 'withered' = 'empty';
  if (crop) {
    if (plot.withered) stage = 'withered';
    else if (plot.ageMonths >= crop.growthMonths) stage = 'mature';
    else if (plot.ageMonths === 0) stage = 'sprout';
    else stage = 'growing';
  }

  const healthMeta = getHealthLabel(plot.health);
  const growthPct = crop ? Math.min(100, Math.round((plot.ageMonths / crop.growthMonths) * 100)) : 0;
  const estSalePrice = crop ? Math.round(marketPrice * calculateQualityMultiplier(plot)) : 0;

  return (
    <article
      className={`relative flex flex-col justify-between rounded-2xl p-5 transition-colors duration-200 border ${
        isMature
          ? 'bg-[#FDFBF2] border-[#D9A738]'
          : plot.withered
            ? 'bg-[#F5EFEA] border-[#CEB6A3]'
            : crop
              ? 'bg-white border-[#D6DEC9]'
              : 'bg-[#FAF8F2] border-dashed border-[#C7BEA8] hover:border-[#6A9A56]'
      }`}
    >
      {/* Floating feedback popups anchored to this plot */}
      <div className="pointer-events-none absolute inset-x-0 top-6 z-20 flex flex-col items-center gap-1">
        {popups.map((p) => (
          <span
            key={p.id}
            className={`animate-float-up rounded-lg px-2.5 py-1 text-sm font-semibold tabular-nums shadow-sm ${
              p.kind === 'income'
                ? 'bg-[#2F6F3E] text-white'
                : p.kind === 'expense'
                  ? 'bg-[#B45309] text-white'
                  : p.kind === 'warning'
                    ? 'bg-[#B91C1C] text-white'
                    : 'bg-[#364A32] text-white'
            }`}
          >
            {p.text}
          </span>
        ))}
      </div>

      {/* Header metadata (clean unboxed text with separators) */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-[#65705F]">
            <span>แปลงที่ {plot.id + 1}</span>
            {crop && !plot.withered && (
              <>
                <span aria-hidden="true">·</span>
                <span>{isMature ? 'พร้อมเก็บเกี่ยว' : `เติบโต ${plot.ageMonths}/${crop.growthMonths} เดือน`}</span>
              </>
            )}
            {plot.withered && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#9E3A24] font-medium">เสียหาย</span>
              </>
            )}
          </div>
          <h3 className="mt-0.5 text-lg font-semibold text-[#263124] truncate font-display">
            {crop ? crop.name : 'แปลงว่างพร้อมปลูก'}
          </h3>
        </div>

        {plot.hasPestTrap && crop && !plot.withered && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2E6B40] whitespace-nowrap shrink-0" title="ติดตั้งกับดักแมลงแล้ว">
            <ShieldCheck className="w-4 h-4" />
            มีกับดัก
          </span>
        )}
      </div>

      {/* Central illustration area */}
      <div className="my-4 flex items-center gap-4">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-[#F3EFE2]">
          <CropIcon cropId={plot.cropId} stage={stage} className="w-20 h-20" />
        </div>

        {!crop ? (
          <div className="min-w-0 flex-1 text-sm text-[#5F695B] leading-relaxed">
            <p>เลือกพืชที่เหมาะกับเงินทุนและความเสี่ยงของคุณ</p>
            <p className="mt-1 text-xs text-[#798272]">ผักโตไว 1 เดือน · ข้าว 2 เดือน · ทุเรียน 4 เดือน</p>
          </div>
        ) : plot.withered ? (
          <div className="min-w-0 flex-1 text-sm text-[#6E4F3A] leading-relaxed">
            <p>พืชเหี่ยวเฉาเนื่องจากสุขภาพเหลือ 0%</p>
            <p className="mt-1 text-xs tabular-nums">ต้นทุนรอบนี้ {formatBaht(plot.investedCost)}</p>
          </div>
        ) : (
          <div className="min-w-0 flex-1 space-y-2.5">
            {/* Growth progress */}
            <div>
              <div className="flex items-center justify-between text-xs text-[#546050] mb-1">
                <span>การเติบโต</span>
                <span className="tabular-nums font-medium">{growthPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8E2D2]">
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{
                    width: `${growthPct}%`,
                    backgroundColor: isMature ? '#D97706' : '#6A9A56',
                  }}
                />
              </div>
            </div>

            {/* Health progress */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-[#546050]">สุขภาพ</span>
                <span
                  className={`tabular-nums font-medium ${
                    healthMeta.tone === 'good'
                      ? 'text-[#2E6B3E]'
                      : healthMeta.tone === 'warn'
                        ? 'text-[#B45309]'
                        : 'text-[#B91C1C]'
                  }`}
                >
                  {plot.health}% · {healthMeta.text}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8E2D2]">
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{
                    width: `${plot.health}%`,
                    backgroundColor:
                      healthMeta.tone === 'good'
                        ? '#4D9354'
                        : healthMeta.tone === 'warn'
                          ? '#D97706'
                          : '#DC2626',
                  }}
                />
              </div>
            </div>

            {/* Estimated sale & invested cost */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C6658] tabular-nums">
              <span>ลงทุน {formatBaht(plot.investedCost)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#2F4F2F]">คาดขาย {formatBaht(estSalePrice)}</span>
              {plot.bonusYieldPct > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#B45309] font-medium">ปุ๋ย +{plot.bonusYieldPct}%</span>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action buttons */}
      {!crop ? (
        <button
          type="button"
          onClick={() => onOpenPlant(plot.id)}
          className="mt-auto flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#4F7E41] px-4 text-sm font-medium text-white transition-transform duration-150 hover:bg-[#3F6933] active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F7E41]"
        >
          <Sprout className="w-4 h-4 shrink-0" />
          เลือกพืชลงปลูก
        </button>
      ) : plot.withered ? (
        <button
          type="button"
          onClick={() => onClearWithered(plot.id)}
          className="mt-auto flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#8B6543] px-4 text-sm font-medium text-white transition-transform duration-150 hover:bg-[#735133] active:scale-[0.98] whitespace-nowrap cursor-pointer"
        >
          <Trash2 className="w-4 h-4 shrink-0" />
          เคลียร์แปลงเพื่อปลูกใหม่
        </button>
      ) : (
        <div className="mt-auto space-y-2">
          {isMature && (
            <button
              type="button"
              onClick={() => onHarvest(plot.id)}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#B45309] active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
            >
              <ShoppingBasket className="w-4 h-4 shrink-0" />
              เก็บเกี่ยวผลผลิต (~{formatBaht(estSalePrice)})
            </button>
          )}

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onWater(plot.id)}
              disabled={plot.wateredThisMonth || cash < crop.waterCost}
              title={isRainy ? 'เดือนนี้ฝนตกชุ่มฉ่ำ ไม่ต้องรดน้ำก็ได้' : `รดน้ำ (${formatBaht(crop.waterCost)})`}
              className={`flex h-10 flex-col items-center justify-center rounded-xl border px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                plot.wateredThisMonth
                  ? 'border-[#C9DEC3] bg-[#EDF5EA] text-[#3B6B38] cursor-default'
                  : cash < crop.waterCost
                    ? 'border-[#E6E2D6] bg-[#F5F2EA] text-[#9BA194] cursor-not-allowed'
                    : 'border-[#BFD6E0] bg-[#EFF7FA] text-[#1E5D74] hover:bg-[#E1F0F6] cursor-pointer active:scale-[0.97]'
              }`}
            >
              <span className="flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 shrink-0" />
                {plot.wateredThisMonth ? 'รดแล้ว' : 'รดน้ำ'}
              </span>
              {!plot.wateredThisMonth && (
                <span className="text-[11px] opacity-80 tabular-nums">{formatBaht(crop.waterCost)}</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onFertilize(plot.id)}
              disabled={plot.fertilizedThisMonth || plot.bonusYieldPct >= 45 || cash < crop.fertilizerCost}
              className={`flex h-10 flex-col items-center justify-center rounded-xl border px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                plot.fertilizedThisMonth || plot.bonusYieldPct >= 45
                  ? 'border-[#DFD5BC] bg-[#F7F1E1] text-[#7D6630] cursor-default'
                  : cash < crop.fertilizerCost
                    ? 'border-[#E6E2D6] bg-[#F5F2EA] text-[#9BA194] cursor-not-allowed'
                    : 'border-[#E3CC93] bg-[#FDF7E8] text-[#8A5B12] hover:bg-[#F7EBCB] cursor-pointer active:scale-[0.97]'
              }`}
            >
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                {plot.bonusYieldPct >= 45 ? 'เต็มแล้ว' : plot.fertilizedThisMonth ? 'ใส่แล้ว' : 'ใส่ปุ๋ย'}
              </span>
              {!(plot.fertilizedThisMonth || plot.bonusYieldPct >= 45) && (
                <span className="text-[11px] opacity-80 tabular-nums">{formatBaht(crop.fertilizerCost)}</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onPlaceTrap(plot.id)}
              disabled={plot.hasPestTrap || cash < crop.trapCost}
              className={`flex h-10 flex-col items-center justify-center rounded-xl border px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                plot.hasPestTrap
                  ? 'border-[#C6DEC8] bg-[#ECF5EC] text-[#2F683A] cursor-default'
                  : cash < crop.trapCost
                    ? 'border-[#E6E2D6] bg-[#F5F2EA] text-[#9BA194] cursor-not-allowed'
                    : 'border-[#D5CCB8] bg-[#F8F5EE] text-[#5C4932] hover:bg-[#EFE9DC] cursor-pointer active:scale-[0.97]'
              }`}
            >
              <span className="flex items-center gap-1">
                <Bug className="w-3.5 h-3.5 shrink-0" />
                {plot.hasPestTrap ? 'กันแล้ว' : 'กันแมลง'}
              </span>
              {!plot.hasPestTrap && (
                <span className="text-[11px] opacity-80 tabular-nums">{formatBaht(crop.trapCost)}</span>
              )}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
