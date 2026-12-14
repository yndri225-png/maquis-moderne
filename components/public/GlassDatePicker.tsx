"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const WEEKDAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MONTHS_FR = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

function toYmd(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function formatDisplayDateFr(ymd: string): string {
  if (!ymd) return "";
  const dt = new Date(`${ymd}T12:00:00Z`);
  if (Number.isNaN(dt.getTime())) return ymd;
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Abidjan",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dt);
}

/**
 * Sélecteur de date moderne avec calendrier interactif en verre dépoli.
 * - Clic sur le champ ou sur l'icône -> ouvre le calendrier.
 * - Les lundis (fermés) et les dates hors fenêtre [minDate..maxDate] sont désactivés.
 */
export function GlassDatePicker({
  name,
  minDate,
  maxDate,
  value,
  onChange,
  hasError,
}: {
  name: string;
  minDate: string;
  maxDate: string;
  value: string;
  onChange: (nextDate: string) => void;
  hasError?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const initialRefDate = value || minDate;
  const [viewYear, setViewYear] = useState(() =>
    Number(initialRefDate.slice(0, 4))
  );
  const [viewMonth, setViewMonth] = useState(
    () => Number(initialRefDate.slice(5, 7)) - 1
  );

  // Ferme au clic extérieur ou avec la touche Échap
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(Date.UTC(viewYear, viewMonth, 1));
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    // Convertit getUTCDay() (0=Dim..6=Sam) en index lundi=0..dimanche=6
    const startOffset = (firstDay.getUTCDay() + 6) % 7;

    const cells: Array<{
      day: number | null;
      ymd?: string;
      isMonday?: boolean;
      disabled?: boolean;
    }> = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const ymd = toYmd(viewYear, viewMonth, day);
      const dayOfWeek = new Date(Date.UTC(viewYear, viewMonth, day)).getUTCDay();
      const isMonday = dayOfWeek === 1;
      const outOfRange = ymd < minDate || ymd > maxDate;
      cells.push({
        day,
        ymd,
        isMonday,
        disabled: isMonday || outOfRange,
      });
    }

    return cells;
  }, [viewYear, viewMonth, minDate, maxDate]);

  function goPrevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function goNextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <input type="hidden" name={name} value={value} />

      {/* Bouton champ cliquable (champ + icône calendrier) */}
      <button
        type="button"
        id="date"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full min-h-[48px] items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm backdrop-blur-sm transition-colors cursor-pointer ${
          hasError
            ? "border-[#E8742C] bg-[#1A120B]/70"
            : isOpen
              ? "border-[#E8742C] bg-[#1A120B]/80"
              : "border-[#F5EBDD]/20 bg-[#1A120B]/60 hover:border-[#E8742C]/60"
        }`}
      >
        <span
          className={`capitalize ${
            value ? "text-[#F5EBDD] font-medium" : "text-[#CBBBA8]/55"
          }`}
        >
          {value ? formatDisplayDateFr(value) : "Choisir une date…"}
        </span>

        {/* Icône calendrier */}
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#F5EBDD]/15 bg-[#241A11]/80 text-[#E8742C]"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </span>
      </button>

      {/* Calendrier moderne en verre dépoli */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Calendrier de réservation"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.98 }
            }
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 top-full z-40 mt-2 w-full min-w-[290px] max-w-[340px] rounded-2xl border border-[#F5EBDD]/20 bg-[#1A120B]/85 p-4 backdrop-blur-xl shadow-2xl"
          >
            {/* En-tête mois / année */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F5EBDD]/15">
              <button
                type="button"
                aria-label="Mois précédent"
                onClick={goPrevMonth}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F5EBDD]/15 bg-[#241A11]/70 text-sm text-[#F5EBDD] hover:border-[#E8742C] hover:text-[#E8742C] cursor-pointer"
              >
                ←
              </button>
              <span className="text-sm font-semibold text-[#F5EBDD]">
                {MONTHS_FR[viewMonth]} {viewYear}
              </span>
              <button
                type="button"
                aria-label="Mois suivant"
                onClick={goNextMonth}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F5EBDD]/15 bg-[#241A11]/70 text-sm text-[#F5EBDD] hover:border-[#E8742C] hover:text-[#E8742C] cursor-pointer"
              >
                →
              </button>
            </div>

            {/* Jours de la semaine */}
            <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-medium uppercase text-[#CBBBA8]/70">
              {WEEKDAYS.map((wd) => (
                <span key={wd} className="py-1">
                  {wd}
                </span>
              ))}
            </div>

            {/* Grille des jours */}
            <div className="mt-1 grid grid-cols-7 gap-1">
              {calendarCells.map((cell, idx) => {
                if (!cell.day || !cell.ymd) {
                  return <span key={`empty-${idx}`} className="h-9" />;
                }

                const isSelected = value === cell.ymd;
                const isToday = cell.ymd === minDate;

                return (
                  <button
                    key={cell.ymd}
                    type="button"
                    disabled={cell.disabled}
                    title={
                      cell.isMonday
                        ? "Fermé le lundi"
                        : cell.disabled
                          ? "Date indisponible"
                          : cell.ymd
                    }
                    onClick={() => {
                      onChange(cell.ymd!);
                      setIsOpen(false);
                    }}
                    className={`relative flex h-9 items-center justify-center rounded-lg text-xs font-medium transition-all ${
                      cell.disabled
                        ? "text-[#CBBBA8]/25 cursor-not-allowed line-through"
                        : isSelected
                          ? "border border-[#E8742C] bg-[#E8742C]/35 text-[#F5EBDD] font-semibold cursor-pointer"
                          : isToday
                            ? "border border-[#F5EBDD]/30 bg-[#241A11]/70 text-[#E8742C] hover:border-[#E8742C] cursor-pointer"
                            : "text-[#F5EBDD] hover:bg-[#F5EBDD]/10 cursor-pointer"
                    }`}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 border-t border-[#F5EBDD]/10 pt-2.5 text-center text-[11px] text-[#CBBBA8]/75">
              Les lundis (fermés) sont automatiquement désactivés.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
