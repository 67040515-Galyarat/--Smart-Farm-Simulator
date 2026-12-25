import { THAI_MONTHS, TOTAL_MONTHS } from '../game/data';
import { formatBaht } from '../game/engine';
import type { MonthlyRecord } from '../game/types';

interface FinanceChartProps {
  history: MonthlyRecord[];
  currentMonth: number;
  liveIncome: number;
  liveExpense: number;
  compact?: boolean;
}

export function FinanceChart({
  history,
  currentMonth,
  liveIncome,
  liveExpense,
  compact = false,
}: FinanceChartProps) {
  const rows: { month: number; income: number; expense: number }[] = [];
  for (let m = 1; m <= TOTAL_MONTHS; m += 1) {
    const past = history.find((h) => h.month === m);
    if (past) {
      rows.push({ month: m, income: past.income, expense: past.expense });
    } else if (m === currentMonth) {
      rows.push({ month: m, income: liveIncome, expense: liveExpense });
    } else {
      rows.push({ month: m, income: 0, expense: 0 });
    }
  }

  const maxVal = Math.max(
    4000,
    ...rows.map((r) => Math.max(r.income, r.expense))
  );

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-4 text-xs text-[#5A6456]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#5D944C]" />
            รายรับ
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#D9822B]" />
            รายจ่าย
          </span>
        </div>
        <span className="text-[11px] text-[#758070] tabular-nums">สูงสุด {formatBaht(maxVal)}</span>
      </div>

      <div
        className={`grid grid-cols-12 items-end gap-1 sm:gap-1.5 pt-2 ${compact ? 'h-28' : 'h-40'}`}
        role="img"
        aria-label="กราฟแท่งเปรียบเทียบรายรับและรายจ่ายรายเดือน"
      >
        {rows.map((r) => {
          const incomeH = r.income > 0 ? Math.max(6, Math.round((r.income / maxVal) * 100)) : 0;
          const expenseH = r.expense > 0 ? Math.max(6, Math.round((r.expense / maxVal) * 100)) : 0;
          const isCurrent = r.month === currentMonth;

          return (
            <div key={r.month} className="flex h-full flex-col items-center justify-end gap-1 min-w-0">
              <div className="flex h-full w-full items-end justify-center gap-[2px]">
                <div
                  className="w-1/2 max-w-[10px] rounded-t-xs bg-[#5D944C] transition-[height] duration-300"
                  style={{ height: `${incomeH}%` }}
                  title={`เดือน ${THAI_MONTHS[r.month - 1]} รายรับ ${formatBaht(r.income)}`}
                />
                <div
                  className="w-1/2 max-w-[10px] rounded-t-xs bg-[#D9822B] transition-[height] duration-300"
                  style={{ height: `${expenseH}%` }}
                  title={`เดือน ${THAI_MONTHS[r.month - 1]} รายจ่าย ${formatBaht(r.expense)}`}
                />
              </div>
              <span
                className={`text-[10px] tabular-nums leading-none ${
                  isCurrent ? 'font-bold text-[#2F4F2F]' : 'text-[#788273]'
                }`}
              >
                {r.month}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
