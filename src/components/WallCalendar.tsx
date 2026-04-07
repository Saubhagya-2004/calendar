import * as React from "react";
import { DayPicker } from "react-day-picker";
import type { DateRange } from "react-day-picker";
import { format, isSameMonth, isWeekend } from "date-fns";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  StickyNoteIcon,
  CalendarDaysIcon,
  TrashIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Month images (Unsplash free-to-use) ─────────────────────────────────────
const MONTH_IMAGES: Record<number, { url: string; alt: string }> = {
  0:  { url: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=900&q=80", alt: "January - mountain hiker" },
  1:  { url: "https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=900&q=80", alt: "February - snowy forest" },
  2:  { url: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=900&q=80", alt: "March - cherry blossoms" },
  3:  { url: "https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?w=900&q=80", alt: "April - spring flowers" },
  4:  { url: "https://images.unsplash.com/photo-1431440869543-efaf3388c585?w=900&q=80", alt: "May - green hills" },
  5:  { url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80", alt: "June - summer beach" },
  6:  { url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80", alt: "July - epic mountain" },
  7:  { url: "https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=900&q=80", alt: "August - adventure trail" },
  8:  { url: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=900&q=80", alt: "September - autumn forest" },
  9:  { url: "https://images.unsplash.com/photo-1477601263568-180e2c6d046e?w=900&q=80", alt: "October - fall leaves" },
  10: { url: "https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=900&q=80", alt: "November - misty valley" },
  11: { url: "https://images.unsplash.com/photo-1418985991508-e47386d96a71?w=900&q=80", alt: "December - winter snow" },
};

// ─── Note type ────────────────────────────────────────────────────────────────
interface Note {
  id: string;
  text: string;
  dateLabel: string;
  createdAt: string;
}

// ─── Helper: persist to localStorage ─────────────────────────────────────────
function loadNotes(): Note[] {
  try {
    const raw = localStorage.getItem("wall-calendar-notes");
    return raw ? (JSON.parse(raw) as Note[]) : [];
  } catch {
    return [];
  }
}
function saveNotes(notes: Note[]) {
  localStorage.setItem("wall-calendar-notes", JSON.stringify(notes));
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function WallCalendar() {
  const today = new Date();
  const [month, setMonth] = React.useState<Date>(today);
  const [range, setRange] = React.useState<DateRange | undefined>();
  const [noteText, setNoteText] = React.useState("");
  const [notes, setNotes] = React.useState<Note[]>(loadNotes);
  const [isFlipping, setIsFlipping] = React.useState(false);
  const [flipDir, setFlipDir] = React.useState<"next" | "prev">("next");
  const [activeTab, setActiveTab] = React.useState<"calendar" | "notes">("calendar");

  const hero = MONTH_IMAGES[month.getMonth()];
  const monthName = format(month, "MMMM");
  const year = format(month, "yyyy");

  function navigate(dir: "next" | "prev") {
    if (isFlipping) return;
    setFlipDir(dir);
    setIsFlipping(true);
    setTimeout(() => {
      setMonth((prev) => {
        const next = new Date(prev);
        next.setMonth(next.getMonth() + (dir === "next" ? 1 : -1));
        return next;
      });
      setIsFlipping(false);
    }, 350);
  }

  function addNote() {
    if (!noteText.trim()) return;
    let dateLabel = format(month, "MMMM yyyy");
    if (range?.from) {
      dateLabel = range.to
        ? `${format(range.from, "MMM d")} – ${format(range.to, "MMM d, yyyy")}`
        : format(range.from, "MMM d, yyyy");
    }
    const newNote: Note = {
      id: crypto.randomUUID(),
      text: noteText.trim(),
      dateLabel,
      createdAt: new Date().toISOString(),
    };
    const updated = [newNote, ...notes];
    setNotes(updated);
    saveNotes(updated);
    setNoteText("");
  }

  function deleteNote(id: string) {
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    saveNotes(updated);
  }

  const rangeLabel = React.useMemo(() => {
    if (!range?.from) return "No dates selected";
    if (!range.to) return format(range.from, "MMMM d, yyyy");
    return `${format(range.from, "MMM d")} – ${format(range.to, "MMM d, yyyy")}`;
  }, [range]);

  return (
    /* ── Outer wrapper ────────────────────────────────────────────────────── */
    <div
      className="
        flex flex-col items-center w-full max-w-[580px]
        font-[Inter,system-ui,sans-serif]
      "
    >
      {/* ── Ring binding ──────────────────────────────────────────────────── */}
      {/* <div
        aria-hidden="true"
        className="flex justify-center gap-7 w-[88%] px-5 relative z-2 -mb-1"
      >
        {Array.from({ length: 14 }).map((_, i) => (
          <div
            key={i}
            className="
              ring-pin
              w-[18px] h-[22px] shrink-0 relative
              border-[3px] border-[#8a9bb5] rounded-t-full
              bg-linear-to-b from-[#c8d6e8] to-[#8a9bb5]
            "
          />
        ))}
      </div> */}

      {/* ── Calendar card ─────────────────────────────────────────────────── */}
      <div
        className={cn(
          "bg-white rounded-2xl w-full overflow-hidden origin-top",
          "shadow-[0_20px_60px_rgba(0,0,0,0.18),0_8px_24px_rgba(0,0,0,0.1)]",
          "transition-[transform,opacity] duration-350",
          isFlipping && `flip-${flipDir}`
        )}
      >
        {/* ── Hero image ──────────────────────────────────────────────────── */}
        <div className="relative h-[220px] max-sm:h-[200px] max-[640px]:h-[180px] overflow-hidden">
          <img
            src={hero.url}
            alt={hero.alt}
            key={hero.url}
            className="w-full h-full object-cover object-[center_30%] block transition-opacity duration-400"
          />

          {/* Wave overlay */}
          <div className="absolute inset-0 flex flex-col justify-end">
            <svg
              viewBox="0 0 800 120"
              preserveAspectRatio="none"
              className="w-full h-[90px] block"
            >
              <path d="M0 80 L320 30 L490 80 L800 10 L800 120 L0 120 Z" fill="#1888d4" />
              <path d="M0 95 L320 45 L490 95 L800 25 L800 120 L0 120 Z" fill="#0f6db5" opacity="0.6" />
            </svg>

            {/* Month/year label */}
            <div className="absolute bottom-3.5 right-6 text-right text-white z-2">
              <span
                className="
                  block font-[Montserrat,sans-serif] text-[20px] max-[640px]:text-[16px]
                  font-bold tracking-[1px] leading-none
                "
              >
                {year}
              </span>
              <span
                className="
                  block font-[Montserrat,sans-serif] text-[28px] max-[640px]:text-[22px]
                  font-black tracking-[2px] leading-none mt-0.5
                "
              >
                {monthName.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Prev button */}
          <button
            id="cal-prev-month"
            onClick={() => navigate("prev")}
            aria-label="Previous month"
            className="
              absolute top-3 left-2.5 z-10
              w-[34px] h-[34px] flex items-center justify-center
              bg-white/85 hover:bg-white
              border-none rounded-full cursor-pointer
              text-[#0f6db5]
              shadow-[0_2px_8px_rgba(0,0,0,0.08)]
              backdrop-blur-xs
              transition-[background,transform] duration-200
              hover:scale-110
            "
          >
            <ChevronLeftIcon className="size-5" />
          </button>

          {/* Next button */}
          <button
            id="cal-next-month"
            onClick={() => navigate("next")}
            aria-label="Next month"
            className="
              absolute top-3 right-2.5 z-10
              w-[34px] h-[34px] flex items-center justify-center
              bg-white/85 hover:bg-white
              border-none rounded-full cursor-pointer
              text-[#0f6db5]
              shadow-[0_2px_8px_rgba(0,0,0,0.08)]
              backdrop-blur-xs
              transition-[background,transform] duration-200
              hover:scale-110
            "
          >
            <ChevronRightIcon className="size-5" />
          </button>
        </div>

        {/* ── Mobile tab bar (hidden above 540px) ─────────────────────────── */}
        <div
          className="
            hidden max-[540px]:flex
            border-b border-[#e0e5ee] bg-[#f7fbff]
          "
        >
          <button
            id="tab-calendar"
            onClick={() => setActiveTab("calendar")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2",
              "text-[13px] font-medium bg-none border-none cursor-pointer",
              "border-b-2 transition-[color,border-color] duration-200",
              activeTab === "calendar"
                ? "text-[#1888d4] border-[#1888d4] bg-[rgba(24,136,212,0.04)]"
                : "text-[#718096] border-transparent"
            )}
          >
            <CalendarDaysIcon className="size-4" />
            Calendar
          </button>
          <button
            id="tab-notes"
            onClick={() => setActiveTab("notes")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2",
              "text-[13px] font-medium bg-none border-none cursor-pointer",
              "border-b-2 transition-[color,border-color] duration-200",
              activeTab === "notes"
                ? "text-[#1888d4] border-[#1888d4] bg-[rgba(24,136,212,0.04)]"
                : "text-[#718096] border-transparent"
            )}
          >
            <StickyNoteIcon className="size-4" />
            Notes{" "}
            {notes.length > 0 && (
              <span
                className="
                  bg-[#1888d4] text-white rounded-full
                  px-1.5 py-px text-[11px] font-bold ml-0.5
                "
              >
                {notes.length}
              </span>
            )}
          </button>
        </div>

        {/* ── Lower section: notes + calendar ─────────────────────────────── */}
        <div className="flex flex-row max-[540px]:flex-col">

          {/* ── Notes panel ─────────────────────────────────────────────── */}
          <div
            className={cn(
              "w-[180px] shrink-0 border-r border-[#e0e5ee]",
              "p-4 flex flex-col gap-2 bg-[#fafcff] min-h-[340px]",
              // on mobile: hidden unless active tab
              "max-[540px]:w-full max-[540px]:border-r-0 max-[540px]:border-t max-[540px]:border-[#e0e5ee]",
              "max-[540px]:min-h-0 max-[540px]:max-h-[300px]",
              activeTab === "notes"
                ? "max-[540px]:flex"
                : "max-[540px]:hidden",
              "max-[640px]:w-[160px] max-[640px]:px-2.5 max-[640px]:py-3"
            )}
          >
            {/* Title */}
            <p
              className="
                flex items-center gap-1.5 text-[12px] font-bold uppercase
                tracking-[0.8px] text-[#718096]
                pb-1 border-b border-[#e0e5ee]
              "
            >
              <StickyNoteIcon className="size-3.5" />
              Notes
            </p>

            {/* Range pill */}
            {range?.from && (
              <div
                className="
                  flex items-center gap-1.5 bg-[#e8f4fd] rounded-[20px]
                  px-2 py-1 text-[10.5px] font-semibold text-[#0f6db5]
                  wrap-break-word
                "
              >
                <span className="w-[7px] h-[7px] rounded-full shrink-0 bg-[#1888d4]" />
                {rangeLabel}
              </div>
            )}

            {/* Textarea */}
            <textarea
              id="note-input"
              rows={3}
              placeholder={
                range?.from
                  ? "Add note for selected range..."
                  : "Add a note for this month..."
              }
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) addNote();
              }}
              className="
                w-full border border-[#e0e5ee] rounded-lg
                px-2.5 py-2 text-[12px] font-[Inter,sans-serif] text-[#2d3748]
                resize-y outline-none bg-white min-h-[60px]
                transition-[border-color,box-shadow] duration-200
                placeholder:text-[#b0bcd0]
                focus:border-[#1888d4] focus:shadow-[0_0_0_3px_rgba(24,136,212,0.12)]
              "
            />

            {/* Add note button */}
            <button
              id="add-note-btn"
              onClick={addNote}
              disabled={!noteText.trim()}
              className="
                bg-[#1888d4] text-white border-none rounded-[7px]
                py-[7px] px-2.5 text-[12px] font-semibold cursor-pointer
                transition-[background,transform] duration-200
                hover:not-disabled:bg-[#0f6db5] hover:not-disabled:-translate-y-px
                disabled:opacity-45 disabled:cursor-not-allowed
              "
            >
              + Add Note
            </button>

            {/* Saved notes list */}
            <div className="overflow-y-auto flex-1 flex flex-col gap-2">
              {notes.length === 0 ? (
                <div className="text-center py-5 text-[#718096] text-[11.5px]">
                  <p>No notes yet.</p>
                  <p className="text-[10px] text-[#aab8cc] mt-1">
                    Select a date range then jot something down.
                  </p>
                </div>
              ) : (
                notes.map((n) => (
                  <div
                    key={n.id}
                    className="
                      note-slide-in
                      bg-white border border-[#e0e5ee] rounded-lg
                      px-[9px] py-2 text-[11.5px]
                      transition-shadow duration-200
                      hover:shadow-[0_2px_8px_rgba(24,136,212,0.12)]
                    "
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="
                          text-[10px] font-semibold text-[#1888d4]
                          bg-[#e8f4fd] rounded px-[5px] py-px
                        "
                      >
                        {n.dateLabel}
                      </span>
                      <button
                        id={`delete-note-${n.id}`}
                        onClick={() => deleteNote(n.id)}
                        aria-label="Delete note"
                        className="
                          bg-none border-none cursor-pointer text-[#c0c8d8]
                          flex items-center rounded p-0.5
                          transition-[color,background] duration-200
                          hover:text-[#e05c5c] hover:bg-[#fef2f2]
                        "
                      >
                        <TrashIcon className="size-3.5" />
                      </button>
                    </div>
                    <p className="text-[#2d3748] text-[11.5px] leading-normal wrap-break-word">
                      {n.text}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* ── Calendar grid panel ──────────────────────────────────────── */}
          <div
            className={cn(
              "flex-1 min-w-0 p-4 pb-3.5",
              "max-[540px]:px-2.5 max-[540px]:py-3",
              activeTab === "calendar"
                ? "max-[540px]:block"
                : "max-[540px]:hidden"
            )}
          >
            <DayPicker
              mode="range"
              month={month}
              onMonthChange={setMonth}
              selected={range}
              onSelect={setRange}
              showOutsideDays
              classNames={{
                root: "rdp-root",
                months: "rdp-months",
                month: "rdp-month",
                month_caption: "rdp-month-caption",
                caption_label: "rdp-caption-label",
                nav: "rdp-nav",
                button_previous: "rdp-button-prev",
                button_next: "rdp-button-next",
                weekdays: "rdp-weekdays",
                weekday: "rdp-weekday",
                week: "rdp-week",
                day: "rdp-day",
                day_button: "rdp-day-button",
                today: "rdp-today",
                selected: "rdp-selected",
                range_start: "rdp-range-start",
                range_middle: "rdp-range-middle",
                range_end: "rdp-range-end",
                outside: "rdp-outside",
                disabled: "rdp-disabled",
                hidden: "rdp-hidden",
              }}
              components={{
                DayButton: ({ day, modifiers, ...btnProps }) => {
                  const isWeekendDay = isWeekend(day.date);
                  const isOutside = !isSameMonth(day.date, month);
                  const isStart = modifiers.range_start;
                  const isEnd = modifiers.range_end;
                  const isMid = modifiers.range_middle;
                  const isToday = modifiers.today;

                  return (
                    <button
                      {...(btnProps as React.ButtonHTMLAttributes<HTMLButtonElement>)}
                      className={cn(
                        // base
                        "w-full aspect-square flex items-center justify-center",
                        "border-none bg-none rounded-full",
                        "font-[Inter,sans-serif] text-[13px] max-[640px]:text-[12px] max-[540px]:text-[11px]",
                        "font-normal text-[#2d3748] cursor-pointer",
                        "transition-[background,color,transform] duration-150",
                        "p-0.5 relative z-1",
                        // modifiers
                        isWeekendDay && !isOutside && "text-[#1888d4] font-semibold",
                        isOutside && "text-[#c0c8d8] font-light",
                        isToday &&
                          "bg-[#dbeafe] text-[#1e40af] font-bold border border-[#5fb3e8]",
                        (isStart || isEnd) &&
                          "bg-[#1888d4]! text-white! font-bold rounded-full shadow-[0_2px_8px_rgba(24,136,212,0.4)]",
                        isMid &&
                          "bg-none text-[#1e3a5f] rounded-none font-medium",
                        // hover (only when not outside/range-start/range-end)
                        !isOutside &&
                          !isStart &&
                          !isEnd &&
                          "hover:bg-[#e8f4fd] hover:text-[#0f6db5] hover:scale-110"
                      )}
                    >
                      {format(day.date, "d")}
                    </button>
                  );
                },
                Nav: () => null,
              }}
            />

            {/* Range status bar */}
            {range?.from && (
              <div
                className="
                  note-slide-in
                  flex items-center gap-2 mt-2.5
                  px-3 py-2 bg-[#e8f4fd] rounded-lg
                  border border-[rgba(24,136,212,0.2)]
                "
              >
                <span className="text-[14px]">📅</span>
                <span className="flex-1 text-[12px] font-semibold text-[#0f6db5]">
                  {rangeLabel}
                </span>
                <button
                  id="clear-range-btn"
                  onClick={() => setRange(undefined)}
                  className="
                    bg-none border border-[#5fb3e8] rounded-[5px]
                    px-2 py-0.5 text-[11px] font-semibold text-[#1888d4]
                    cursor-pointer transition-[background,color] duration-200
                    hover:bg-[#1888d4] hover:text-white
                  "
                >
                  Clear
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
