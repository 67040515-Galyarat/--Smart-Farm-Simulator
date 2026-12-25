import { ArrowRight, BookOpen, ShieldCheck } from 'lucide-react';
import { THAI_MONTHS, TOTAL_MONTHS } from '../game/data';
import { formatBaht } from '../game/engine';
import type { EventReport } from '../game/types';

interface EventModalProps {
  report: EventReport;
  onContinue: () => void;
}

export function EventModal({ report, onContinue }: EventModalProps) {
  const monthLabel = THAI_MONTHS[report.month - 1] ?? `เดือน ${report.month}`;
  const severityTone =
    report.event.severity === 'good'
      ? 'bg-[#EDF6EA] border-[#BBD6B3] text-[#265630]'
      : report.event.severity === 'bad'
        ? 'bg-[#FDF1ED] border-[#E8C1B4] text-[#8E2F1E]'
        : 'bg-[#F5F2E8] border-[#DBD4C2] text-[#4C5547]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F291D]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
    >
      <div className="animate-pop-in w-full max-w-lg rounded-2xl bg-[#FCFBF7] border border-[#DFD8C8] p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center gap-2 text-xs text-[#647060] tabular-nums">
          <span>สรุปเข้าสู่เดือนที่ {report.month}/{TOTAL_MONTHS}</span>
          <span aria-hidden="true">·</span>
          <span>{monthLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{report.weather.emoji} {report.weather.name}</span>
        </div>

        <div className={`mt-3 rounded-xl border p-4 ${severityTone}`}>
          <div className="flex items-start gap-3">
            <span className="text-3xl leading-none shrink-0" aria-hidden="true">
              {report.event.emoji}
            </span>
            <div className="min-w-0">
              <h2 id="event-modal-title" className="text-lg font-semibold font-display">
                {report.event.title}
              </h2>
              <p className="mt-1 text-sm leading-relaxed opacity-90">{report.event.description}</p>
            </div>
          </div>
        </div>

        {/* Highlights list */}
        <div className="mt-4 space-y-2 text-sm text-[#394436]">
          <p className="text-xs font-semibold text-[#5E685A]">รายงานประจำเดือน</p>
          <ul className="space-y-1.5 rounded-xl bg-white border border-[#E6E0D2] p-3.5 text-sm">
            <li className="flex items-center justify-between text-[#546050] tabular-nums">
              <span>ค่าน้ำไฟและบำรุงฟาร์มพื้นฐาน</span>
              <span className="font-medium text-[#9A4212]">-{formatBaht(report.upkeepPaid)}</span>
            </li>
            {report.insurancePayout > 0 && (
              <li className="flex items-center justify-between text-[#265630] tabular-nums">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  เงินชดเชยประกันภัยพืชผล
                </span>
                <span className="font-semibold">+{formatBaht(report.insurancePayout)}</span>
              </li>
            )}
            {report.notes.map((note, idx) => (
              <li key={idx} className="pt-1 border-t border-[#F0ECE1] text-[#3F4A3C] leading-snug">
                • {note}
              </li>
            ))}
          </ul>
        </div>

        {/* Market update line */}
        <p className="mt-3 text-xs text-[#5B6656]">
          ข่าวราคาตลาด: <span className="font-medium text-[#2F4F2F]">{report.marketHeadline}</span>
        </p>

        {/* Economic lesson */}
        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#F4F0E2] p-3.5 text-xs text-[#4C5547]">
          <BookOpen className="w-4 h-4 shrink-0 text-[#6A9A56] mt-0.5" />
          <p className="leading-relaxed">
            <span className="font-semibold text-[#2F4F2F]">เกร็ดเศรษฐศาสตร์: </span>
            {report.event.econLesson}
          </p>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#4F7E41] px-4 text-sm font-semibold text-white transition-transform hover:bg-[#3F6933] active:scale-[0.98] cursor-pointer"
        >
          เข้าสู่เดือน {monthLabel}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
