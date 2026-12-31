import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useT } from "@/lib/i18n";

export type ScheduleBlock = {
  start: number;
  end: number;
  label: string;
  sublabel?: string;
  color: "fitness" | "personal" | "kids" | "oyako" | "taiai" | "closed" | "free";
};

const dayOrder = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const dayLabelsMap: Record<typeof dayOrder[number], string> = {
  mon: "月", tue: "火", wed: "水", thu: "木", fri: "金", sat: "土", sun: "日",
};

const scheduleBlocks: Record<string, ScheduleBlock[]> = {
  mon: [
    { start: 6,    end: 10,   label: "フリー", color: "free" },
    { start: 10,   end: 13.5, label: "フィットネス", color: "fitness" },
    { start: 13.5, end: 15,   label: "フリー", color: "free" },
    { start: 15,   end: 17,   label: "キッズクラス", color: "kids" },
    { start: 17,   end: 22,   label: "フィットネス", color: "fitness" },
  ],
  tue: [
    { start: 6,    end: 10,   label: "フリー", color: "free" },
    { start: 10,   end: 13.5, label: "フィットネス", color: "fitness" },
    { start: 13.5, end: 15,   label: "フリー", color: "free" },
    { start: 15,   end: 18,   label: "キッズクラス", color: "kids" },
    { start: 18,   end: 22,   label: "フィットネス", color: "fitness" },
  ],
  wed: [
    { start: 6,    end: 10,   label: "フリー", color: "free" },
    { start: 10,   end: 13.5, label: "フィットネス", color: "fitness" },
    { start: 13.5, end: 15,   label: "フリー", color: "free" },
    { start: 15,   end: 17,   label: "キッズクラス", color: "kids" },
    { start: 17,   end: 22,   label: "フィットネス", color: "fitness" },
  ],
  thu: [
    { start: 6,  end: 22, label: "フリー", color: "free" },
  ],
  fri: [
    { start: 6,    end: 10,   label: "フリー", color: "free" },
    { start: 10,   end: 13.5, label: "フィットネス", color: "fitness" },
    { start: 13.5, end: 15,   label: "フリー", color: "free" },
    { start: 15,   end: 17,   label: "キッズクラス", color: "kids" },
    { start: 17,   end: 22,   label: "フィットネス", color: "fitness" },
  ],
  sat: [
    { start: 6,    end: 10,   label: "パーソナル", sublabel: "予約制", color: "personal" },
    { start: 10,   end: 14,   label: "フィットネス", color: "fitness" },
    { start: 14,   end: 15,   label: "親子キッズクラス", color: "oyako" },
    { start: 15,   end: 19.5, label: "パーソナル", sublabel: "予約制", color: "personal" },
    { start: 19.5, end: 21,   label: "サーキット・対人", sublabel: "ドロップイン可", color: "taiai" },
    { start: 21,   end: 22,   label: "パーソナル", sublabel: "予約制", color: "personal" },
  ],
  sun: [
    { start: 6,  end: 10, label: "パーソナル", sublabel: "予約制", color: "personal" },
    { start: 10, end: 14, label: "フィットネス", color: "fitness" },
    { start: 14, end: 22, label: "パーソナル", sublabel: "予約制", color: "personal" },
  ],
};

const TABLE_START = 6;
const TABLE_END = 22;
export const colorStyles: Record<ScheduleBlock["color"], { fill: string; ink: string; shadow: string }> = {
  fitness: { fill: "#F5BC00", ink: "#22242A", shadow: "#0067C5" },
  free: { fill: "#D1126E", ink: "#FFFFFF", shadow: "#F5BC00" },
  personal: { fill: "#0067C5", ink: "#FFFFFF", shadow: "#F5BC00" },
  kids: { fill: "#06A55A", ink: "#FFFFFF", shadow: "#F5BC00" },
  oyako: { fill: "#F28C28", ink: "#FFFFFF", shadow: "#F5BC00" },
  taiai: { fill: "#22242A", ink: "#FFFFFF", shadow: "#F5BC00" },
  closed: { fill: "#E5E7EB", ink: "#22242A", shadow: "#F5BC00" },
};

const dayNames = ["月曜", "火曜", "水曜", "木曜", "金曜", "土曜", "日曜"];
const classDestinations: Partial<Record<ScheduleBlock["color"], string>> = {
  fitness: "class-fitness", personal: "class-personal", kids: "class-kids", oyako: "class-kids",
};

function formatTime(h: number) {
  const hours = Math.floor(h);
  const mins = h % 1 === 0.5 ? "30" : "00";
  return `${hours}:${mins}`;
}

export default function ScheduleBoard() {
  const t = useT();
  const [revealed, setRevealed] = useState<Set<number>>(() => new Set());
  const [hovered, setHovered] = useState<ScheduleBlock["color"]>();
  const [focused, setFocused] = useState<ScheduleBlock["color"]>();
  const [pressed, setPressed] = useState<ScheduleBlock["color"]>();
  const active = pressed ?? hovered ?? focused;
  const panels = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const index = panels.current.indexOf(entry.target as HTMLDivElement);
        if (index >= 0) setRevealed(previous => new Set(previous).add(index));
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.05 });
    panels.current.forEach(panel => { if (panel) observer.observe(panel); });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="schedule-timetable">
      <div className="schedule-board" data-active={active}>
        <div className="schedule-times" aria-hidden="true">
          {Array.from({ length: TABLE_END - TABLE_START + 1 }, (_, index) => (
            <span key={index} className="schedule-tick" style={{ "--hour": index } as CSSProperties}>{formatTime(TABLE_START + index)}</span>
          ))}
        </div>
        {dayOrder.map((day, index) => (
          <div key={day} ref={node => { panels.current[index] = node; }} id={`schedule-day-${day}`}
            role="group" aria-labelledby={`schedule-heading-${day}`}
            className={`schedule-day${revealed.has(index) ? " is-revealed" : ""}`}
            style={{ "--day-delay": `${index * 0.06}s` } as CSSProperties}>
            <h3 className="schedule-day-title" id={`schedule-heading-${day}`} aria-label={t(dayNames[index])}>{t(dayLabelsMap[day])}</h3>
            <div className="schedule-track" role="list">
              {scheduleBlocks[day].map((block, blockIndex) => {
                const colors = colorStyles[block.color];
                const target = classDestinations[block.color];
                const time = `${formatTime(block.start)}〜${formatTime(block.end)}`;
                const Tag = target ? "a" : "div";
                return (
                  <div role="listitem" key={blockIndex}>
                    <Tag href={target ? `#${target}` : undefined}
                      aria-label={target ? `${t(dayNames[index])} ${time} ${t(block.label)}` : undefined}
                      data-type={block.color}
                      className={`schedule-block${block.end - block.start <= 1 ? " schedule-short" : ""}${block.end - block.start === 16 ? " schedule-full-day" : ""}${active ? active === block.color ? " is-related" : " is-dimmed" : ""}`}
                      style={{ "--start": block.start - TABLE_START, "--span": block.end - block.start,
                        "--block-bg": colors.fill, "--block-ink": colors.ink, "--block-shadow": colors.shadow } as CSSProperties}
                      onPointerEnter={event => {
                        if (event.pointerType !== "touch" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) setHovered(block.color);
                      }}
                      onPointerLeave={() => { setHovered(undefined); setPressed(undefined); }}
                      onPointerDown={() => setPressed(block.color)} onPointerUp={() => setPressed(undefined)}
                      onPointerCancel={() => setPressed(undefined)}
                      onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setFocused(block.color); }} onBlur={() => setFocused(undefined)}>
                      <span className="schedule-block-inner">
                        <span className="schedule-name">{t(block.label)}</span>
                        {block.sublabel && <span className="schedule-block-note">{t(block.sublabel)}</span>}
                        <span className="schedule-time">{time}</span>
                      </span>
                    </Tag>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

