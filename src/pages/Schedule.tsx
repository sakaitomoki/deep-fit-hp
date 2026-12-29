import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { motion } from "framer-motion";
import { Heart, Flame, Users, CheckCircle2, Star, Dumbbell, Zap, MapPin, ArrowRight } from "lucide-react";
import { SiLine, SiInstagram } from "react-icons/si";
import { Link } from "wouter";
import SEO from "@/components/SEO";
import MenDualGymCard from "@/components/MenDualGymCard";
import WomenTrialCatch from "@/components/WomenTrialCatch";
import { seoConfig, gymConfig } from "@/lib/gymConfig";
import { useT } from "@/lib/i18n";

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

function PlanLineButton() {
  const t = useT();
  return (
    <a
      href={gymConfig.sns.line}
      target="_blank"
      rel="noopener noreferrer"
      style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 14, background: "#06C755", color: "#ffffff", fontWeight: 900, fontSize: 14, padding: "11px 20px", borderRadius: 999 }}
    >
      <SiLine style={{ width: 18, height: 18 }} />
      {t("LINEで簡単予約")}
    </a>
  );
}

const classTypes = [
  {
    id: "class-fitness",
    icon: Heart,
    title: "フィットネスクラス",
    subtitle: "Fitness Class",
    level: "全レベル",
    time: "通常営業時間内",
    colorBg: "bg-[#F2AC55]/10",
    colorText: "text-[#D99A40]",
    description: "有酸素運動とキックボクシングの要素を組み合わせた人気クラス。楽しく体を動かしながら、ダイエットや体力向上を目指せます。",
  },
  {
    id: "class-personal",
    icon: Flame,
    title: "パーソナルトレーニング",
    subtitle: "Personal Training",
    level: "全レベル",
    time: "予約制",
    colorBg: "bg-[#4D5058]/10",
    colorText: "text-[#4D5058]",
    description: "マンツーマンで目標に合わせたプログラムを提供。ダイエット、筋力アップ、技術向上など、一人ひとりに最適な指導を行います。",
  },
  {
    id: "class-kids",
    icon: Users,
    title: "キッズクラス",
    subtitle: "Kids Class",
    level: "お子様向け",
    time: "60分",
    colorBg: "bg-[#53565E]/10",
    colorText: "text-[#53565E]",
    description: "お子様向けの楽しいクラス。月・水・金曜15:00〜17:00、火曜15:00〜18:00に実施。土曜14:00〜15:00は保護者も一緒に参加できる「親子キッズクラス」も開催しています。",
  },
];

type ScheduleBlock = {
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
const colorStyles: Record<ScheduleBlock["color"], { fill: string; ink: string; shadow: string }> = {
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

function ScheduleBoard() {
  const t = useT();
  const [selected, setSelected] = useState(() => (new Date().getDay() + 6) % 7);
  const [mobile, setMobile] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  const [revealed, setRevealed] = useState<Set<number>>(() => new Set());
  const [hovered, setHovered] = useState<ScheduleBlock["color"]>();
  const [focused, setFocused] = useState<ScheduleBlock["color"]>();
  const [pressed, setPressed] = useState<ScheduleBlock["color"]>();
  const active = pressed ?? hovered ?? focused;
  const selectionRef = useRef(selected);
  selectionRef.current = selected;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const headings = useRef<(HTMLHeadingElement | null)[]>([]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => {
      const element = document.activeElement;
      if (media.matches) {
        const index = panels.current.findIndex(panel => panel?.contains(element));
        if (index >= 0) setSelected(index);
      } else if (tabs.current.some(tab => tab === element)) {
        headings.current[selectionRef.current]?.focus({ preventScroll: true });
      }
      setHovered(undefined);
      setPressed(undefined);
      setMobile(media.matches);
    };
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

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

  const selectDay = (index: number) => {
    setSelected(index);
    setRevealed(previous => new Set(previous).add(index));
    setHovered(undefined);
    setFocused(undefined);
    setPressed(undefined);
  };
  const navigate = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    switch (event.key) {
      case "ArrowRight": case "ArrowDown": next = (index + 1) % 7; break;
      case "ArrowLeft": case "ArrowUp": next = (index + 6) % 7; break;
      case "Home": next = 0; break;
      case "End": next = 6; break;
      default: return;
    }
    event.preventDefault();
    selectDay(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="schedule-timetable">
      <div className="schedule-tabs" role="tablist" aria-label={t("時間割の曜日")} hidden={!mobile}>
        {dayOrder.map((day, index) => (
          <button key={day} ref={node => { tabs.current[index] = node; }} id={`schedule-tab-${day}`}
            type="button" role="tab" aria-label={t(dayNames[index])} aria-selected={selected === index}
            aria-controls={`schedule-day-${day}`} tabIndex={selected === index ? 0 : -1}
            className="schedule-tab" onClick={() => selectDay(index)} onKeyDown={event => navigate(event, index)}>
            {t(dayLabelsMap[day])}
          </button>
        ))}
      </div>
      <div className="schedule-board" data-active={active}>
        <div className="schedule-times" aria-hidden="true">
          {Array.from({ length: TABLE_END - TABLE_START + 1 }, (_, index) => (
            <span key={index} className="schedule-tick" style={{ "--hour": index } as CSSProperties}>{formatTime(TABLE_START + index)}</span>
          ))}
        </div>
        {dayOrder.map((day, index) => (
          <div key={day} ref={node => { panels.current[index] = node; }} id={`schedule-day-${day}`}
            role={mobile ? "tabpanel" : "group"} aria-labelledby={`schedule-${mobile ? "tab" : "heading"}-${day}`}
            hidden={mobile && selected !== index} tabIndex={mobile ? 0 : undefined}
            className={`schedule-day${revealed.has(index) ? " is-revealed" : ""}`}
            style={{ "--day-delay": `${index * 0.06}s` } as CSSProperties}>
            <h3 className="schedule-day-title" id={`schedule-heading-${day}`} tabIndex={-1}
              ref={node => { headings.current[index] = node; }}>{mobile ? t(dayNames[index]) : t(dayLabelsMap[day])}</h3>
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

export default function Schedule() {
  const t = useT();

  return (
    <>
      <SEO title={seoConfig.pages.schedule.title} description={seoConfig.pages.schedule.description} path="/schedule" />

      {/* Hero */}
      <div className="relative" style={{ height: "50vh", minHeight: "400px" }}>
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/images/schedule-hero-kick.webp')" }} />
        <div className="absolute inset-0 bg-[#4D5058]/78" />
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-[#F2AC55] text-xs tracking-[0.3em] uppercase mb-3"
          >
            Classes & Pricing
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-4xl sm:text-5xl font-bold text-white"
          >
            {t("初心者向けフィットネス・パーソナル・キッズクラス")}
          </motion.h1>
        </div>
      </div>

      {/* Class Types */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-14"
          >
            <p className="text-[#F2AC55] text-xs tracking-[0.3em] uppercase mb-3">Our Classes</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#4D5058]">{t("クラス紹介")}</h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {classTypes.map((cls, i) => {
              const Icon = cls.icon;
              return (
                <motion.div
                  key={i}
                  id={cls.id}
                  style={{ scrollMarginTop: "7rem" }}
                  variants={fadeInUp}
                  className="border border-gray-100 rounded-md p-7 bg-white"
                >
                  <div className={`w-12 h-12 ${cls.colorBg} rounded-md flex items-center justify-center mb-4`}>
                    <Icon className={`w-6 h-6 ${cls.colorText}`} />
                  </div>
                  <span className={`text-xs font-medium ${cls.colorText} ${cls.colorBg} px-2 py-0.5 rounded`}>
                    {t(cls.level)}
                  </span>
                  <h3 className="text-[#4D5058] font-bold text-xl mt-3 mb-1">{t(cls.title)}</h3>
                  <p className={`text-xs ${cls.colorText} mb-3`}>{t(cls.time)}</p>
                  <p className="text-[#4D5058]/60 text-sm leading-relaxed">{t(cls.description)}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Schedule Table */}
      <section className="py-20 lg:py-28 bg-[#FAF5EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-12"
          >
            <p className="text-[#F2AC55] text-xs tracking-[0.3em] uppercase mb-3">Weekly Schedule</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#4D5058]">{t("タイムスケジュール")}</h2>
          </motion.div>

          <ScheduleBoard />

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 mt-5">
            {[
              { color: "free",     label: "フリー（会員様の同伴のみドロップイン可・1回1,100円）" },
              { color: "fitness",  label: "フィットネス" },
              { color: "personal", label: "パーソナル（予約制）" },
              { color: "kids",     label: "キッズクラス" },
              { color: "oyako",    label: "親子キッズクラス" },
              { color: "taiai",    label: "対人クラス（ドロップイン可・1回1,100円）" },
              { color: "closed",   label: "定休日" },
            ].map(({ color, label }) => (
              <div key={color} className="flex items-center gap-2">
                <div className="w-4 h-4 shrink-0" style={{ background: colorStyles[color as ScheduleBlock["color"]].fill }} />
                <span className="text-xs text-[#4D5058]/60">{t(label)}</span>
              </div>
            ))}
          </div>
          <p className="text-[#4D5058]/40 text-xs mt-2">
            {t("※ フリーは会員様の同伴のみドロップイン可能なジム開放時間です。対人クラスもドロップイン可（各1回1,100円）。パーソナルトレーニングは要予約。キッズクラスは月・水・金曜15:00〜17:00・火曜15:00〜18:00・土曜14:00〜15:00（親子キッズクラス）。祝日定休。")}
          </p>
        </div>
      </section>

      {/* Summer Campaign */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center gap-2 mb-4" style={{ background: "rgba(242,172,85,0.12)", border: "1px solid rgba(242,172,85,0.4)", borderRadius: 999, padding: "6px 20px" }}>
              <Star className="w-3.5 h-3.5 fill-[#F2AC55] text-[#F2AC55]" />
              <span style={{ color: "#D99A40", fontSize: 12, fontWeight: 800, letterSpacing: "0.18em" }}>{t("期間限定キャンペーン")}</span>
              <Star className="w-3.5 h-3.5 fill-[#F2AC55] text-[#F2AC55]" />
            </div>
            <h2 className="text-[#4D5058] font-bold leading-tight mb-2" style={{ fontSize: "clamp(28px,5vw,52px)" }}>
              {t("今日が、")}<br />
              {t("カラダ作りの始まり。")}
            </h2>
            <p className="font-heading font-bold text-[#D99A40] mb-3" style={{ fontSize: "clamp(40px,8vw,80px)", lineHeight: 1 }}>
              {t("4大特典")}
            </p>
            <p className="text-[#4D5058]/60 text-sm">
              {t("埋まり次第終了。")}<br />
              {t("まずは無料体験から気軽にどうぞ。")}
            </p>
          </motion.div>

          {/* 特典①②③ row */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5"
          >
            {[
              { label: "特典①", title: "体験料", original: "通常 2,000円" },
              { label: "特典②", title: "入会金", original: "通常 10,000円" },
              { label: "特典③", title: "事務手数料", original: "通常 3,000円" },
            ].map((item) => (
              <motion.div key={item.label} variants={fadeInUp}
                className="rounded-2xl px-5 py-4 flex flex-row sm:flex-col items-center sm:items-start gap-3 sm:gap-1 shadow-md"
                style={{ background: "rgba(255,255,255,0.9)", border: "1.5px solid rgba(255,255,255,0.6)" }}
              >
                <span style={{ background: "rgba(242,172,85,0.18)", color: "#D99A40", fontSize: 11, fontWeight: 900, padding: "2px 12px", borderRadius: 999, letterSpacing: "0.1em", whiteSpace: "nowrap" }}>{t(item.label)}</span>
                <div className="flex-1 sm:mt-2">
                  <p className="text-[#4D5058] font-bold text-lg leading-tight">{t(item.title)}</p>
                  <p className="text-[#4D5058]/45 text-xs mt-0.5 line-through">{t(item.original)}</p>
                </div>
                <p className="font-heading font-bold text-[#D99A40] shrink-0" style={{ fontSize: "clamp(26px,3.5vw,36px)", lineHeight: 1 }}>{t("無料")}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* Saving summary */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="rounded-3xl px-8 py-6 text-center mb-8 shadow-lg"
            style={{ background: "rgba(255,255,255,0.88)", border: "1.5px solid rgba(255,255,255,0.6)" }}
          >
            <p className="text-[#4D5058]/60 text-sm mb-1">{t("入会月の節約額")}</p>
            <p className="font-heading font-bold text-[#4D5058]" style={{ fontSize: "clamp(36px,6vw,64px)", lineHeight: 1 }}>
              {t("最大")} <span style={{ color: "#D99A40" }}>{t("15,000円〜")}</span>
            </p>
            <p className="text-[#4D5058]/50 text-xs mt-2">{t("＋月会費永久割引が継続します")}</p>
          </motion.div>

          {/* 特典④ row */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8"
          >
            {/* 特典④ */}
            <motion.div variants={fadeInUp} className="rounded-2xl overflow-hidden" style={{ background: "#ffffff", border: "2px solid #EAA53B", boxShadow: "0 14px 40px -16px rgba(234,165,59,0.5)", position: "relative" }}>
              {/* 今だけ コーナーリボン */}
              <div style={{ position: "absolute", top: 14, right: -40, transform: "rotate(45deg)", background: "linear-gradient(90deg,#E0492B,#F2762F)", color: "#fff", fontSize: 10, fontWeight: 900, letterSpacing: "0.1em", padding: "4px 42px", boxShadow: "0 4px 10px -3px rgba(0,0,0,0.3)", zIndex: 2 }}>
                {t("今だけ")}
              </div>
              {/* ヘッダーバンド（オレンジ） */}
              <div className="px-5 pt-4 pb-4 text-center" style={{ background: "linear-gradient(135deg, #EAA53B 0%, #F5C96A 100%)" }}>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <span style={{ background: "rgba(255,255,255,0.28)", color: "#ffffff", fontSize: 11, fontWeight: 900, padding: "3px 12px", borderRadius: 999, letterSpacing: "0.1em" }}>{t("特典④")}</span>
                  <span style={{ color: "rgba(255,255,255,0.9)", fontSize: 11, letterSpacing: "0.12em", fontWeight: 700 }}>{t("当日入会限定")}</span>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
                  <span style={{ background: "#ffffff", color: "#C0392B", fontSize: 11, fontWeight: 900, padding: "4px 12px", borderRadius: 999, letterSpacing: "0.04em" }}>{t("🔥 残り5名")}</span>
                  <span style={{ background: "#ffffff", color: "#B9791B", fontSize: 11, fontWeight: 900, padding: "4px 12px", borderRadius: 999, letterSpacing: "0.04em" }}>{t("⏰ 埋まり次第終了")}</span>
                </div>
                <p style={{ color: "#ffffff", fontSize: "clamp(22px,3.5vw,36px)", fontWeight: 900, lineHeight: 1.05, margin: "2px 0 0", fontFamily: "Oswald, sans-serif", letterSpacing: "0.02em", textShadow: "0 2px 8px rgba(120,70,0,0.22)" }}>
                  {t("月会費が永久にOFF！！")}
                </p>
              </div>
              <div className="px-5 pt-4 pb-5">
                <div className="mb-3">
                  <p style={{ color: "#D99A40", fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", marginBottom: 2 }}>{t("女性フルタイム")}</p>
                  <div className="flex items-baseline gap-1.5">
                    <span style={{ color: "#A99C92", fontSize: 14, fontWeight: 700 }}>{t("通常")}</span>
                    <span style={{ color: "#A99C92", fontSize: 16, fontWeight: 800, textDecoration: "line-through" }}>{t("11,000円")}</span>
                    <span style={{ color: "#A99C92", fontSize: 14, fontWeight: 700 }}>{t("が")}</span>
                  </div>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span style={{ color: "#3D3530", fontSize: 14, fontWeight: 700 }}>{t("ずっと")}</span>
                    <span style={{ color: "#D99A40", fontSize: "clamp(26px,3.5vw,40px)", fontWeight: 900, lineHeight: 1, fontFamily: "Oswald, sans-serif" }}>{t("9,000円")}</span>
                    <span style={{ color: "#3D3530", fontSize: 13, fontWeight: 700 }}>{t("で通い放題！")}</span>
                  </div>
                  <p style={{ color: "#8C7B72", fontSize: 11, marginTop: 2 }}>{t("（税込 9,900円/月）")}</p>
                </div>
                <div style={{ borderTop: "1px solid rgba(234,165,59,0.25)", paddingTop: 10 }}>
                  <p style={{ color: "#D99A40", fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", marginBottom: 2 }}>{t("男性フルタイム")}</p>
                  <div className="flex items-baseline gap-1.5">
                    <span style={{ color: "#A99C92", fontSize: 14, fontWeight: 700 }}>{t("通常")}</span>
                    <span style={{ color: "#A99C92", fontSize: 16, fontWeight: 800, textDecoration: "line-through" }}>{t("13,200円")}</span>
                    <span style={{ color: "#A99C92", fontSize: 14, fontWeight: 700 }}>{t("が")}</span>
                  </div>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span style={{ color: "#3D3530", fontSize: 14, fontWeight: 700 }}>{t("ずっと")}</span>
                    <span style={{ color: "#D99A40", fontSize: "clamp(26px,3.5vw,40px)", fontWeight: 900, lineHeight: 1, fontFamily: "Oswald, sans-serif" }}>{t("11,000円")}</span>
                    <span style={{ color: "#3D3530", fontSize: 13, fontWeight: 700 }}>{t("で通い放題！")}</span>
                  </div>
                  <p style={{ color: "#8C7B72", fontSize: 11, marginTop: 2 }}>{t("（税込 12,100円/月）")}</p>
                </div>
                <p style={{ color: "#A99C92", fontSize: 11, marginTop: 10, textAlign: "center" }}>{t("継続縛りなし・いつでも退会可")}</p>
                <PlanLineButton />
              </div>
            </motion.div>

          </motion.div>

          {/* 女性限定 3回体験キャンペーン */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="rounded-3xl overflow-hidden mb-6 w-full"
            style={{ background: "#ffffff", border: "2.5px solid #C9457A", boxShadow: "0 14px 40px -16px rgba(155,44,85,0.4)", position: "relative" }}
          >
            <div style={{ position: "absolute", top: 16, right: -42, transform: "rotate(45deg)", background: "linear-gradient(90deg,#9B2C55,#C9457A)", color: "#fff", fontSize: 11, fontWeight: 900, letterSpacing: "0.1em", padding: "5px 44px", boxShadow: "0 4px 10px -3px rgba(0,0,0,0.3)", zIndex: 2 }}>
              {t("女性限定")}
            </div>
            <div className="px-6 pt-6 pb-6 text-center" style={{ background: "linear-gradient(135deg, #9B2C55 0%, #C9457A 100%)" }}>
              <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
                <span style={{ background: "#ffffff", color: "#9B2C55", fontSize: 12, fontWeight: 900, padding: "4px 14px", borderRadius: 999, letterSpacing: "0.04em" }}>{t("👩 女性限定")}</span>
              </div>
              <p style={{ color: "#ffffff", fontSize: "clamp(20px,3vw,26px)", fontWeight: 800, letterSpacing: "0.02em" }}><WomenTrialCatch /></p>
              <div className="flex items-baseline justify-center gap-2" style={{ marginTop: 4 }}>
                <span style={{ color: "#ffffff", fontSize: "clamp(28px,4vw,38px)", fontWeight: 900, fontFamily: "Oswald, sans-serif" }}>{t("3回体験")}</span>
                <span style={{ color: "#ffffff", fontSize: "clamp(38px,6vw,58px)", fontWeight: 900, fontFamily: "Oswald, sans-serif", textShadow: "0 2px 8px rgba(80,20,45,0.3)" }}>¥3,300</span>
              </div>
              <p style={{ color: "#ffffff", fontSize: "clamp(15px,2vw,18px)", fontWeight: 800, marginTop: 10 }}>{t("ご入会いただくと全額返金！")}</p>
            </div>
            <p style={{ color: "#A99C92", fontSize: 11, padding: "14px 20px 4px", textAlign: "center" }}>{t("※入会後、体験料3,300円を全額返金いたします。")}</p>
            <p style={{ color: "#A99C92", fontSize: 11, padding: "0 20px 0", textAlign: "center" }}>{t("※3回体験の有効期限は1ヶ月です。")}</p>
            <div style={{ padding: "0 20px 20px" }}><PlanLineButton /></div>
          </motion.div>

          {/* 男性限定 ジム掛け持ちプラン（月4回コース限定） */}
          <MenDualGymCard />

          {/* ジム乗り換えキャンペーン */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="rounded-3xl overflow-hidden mb-6 w-full"
            style={{ background: "#ffffff", border: "2.5px solid #2563A8", boxShadow: "0 14px 40px -16px rgba(37,99,168,0.4)", position: "relative" }}
          >
            <div style={{ position: "absolute", top: 16, right: -42, transform: "rotate(45deg)", background: "linear-gradient(90deg,#1F4E86,#2563A8)", color: "#fff", fontSize: 11, fontWeight: 900, letterSpacing: "0.1em", padding: "5px 44px", boxShadow: "0 4px 10px -3px rgba(0,0,0,0.3)", zIndex: 2 }}>
              {t("乗り換え限定")}
            </div>
            <div className="px-6 pt-6 pb-6 text-center" style={{ background: "linear-gradient(135deg, #1F4E86 0%, #2563A8 100%)" }}>
              <span style={{ background: "#ffffff", color: "#2563A8", fontSize: 12, fontWeight: 900, padding: "4px 14px", borderRadius: 999, letterSpacing: "0.04em" }}>{t("🔄 他ジムご利用中の方へ")}</span>
              <p style={{ color: "#ffffff", fontSize: "clamp(24px,3.5vw,32px)", fontWeight: 900, marginTop: 14, letterSpacing: "0.02em" }}>{t("ジム乗り換えキャンペーン")}</p>
              <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, fontWeight: 700, marginTop: 8 }}>{t("会員証・アプリ画面のご提示で")}</p>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 12 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "rgba(255,255,255,0.2)", color: "#ffffff", fontSize: 14, fontWeight: 900, padding: "7px 16px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.5)" }}>
                  <span style={{ fontSize: 12 }}>✓</span>{t("入会金無料")}
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "rgba(255,255,255,0.2)", color: "#ffffff", fontSize: 14, fontWeight: 900, padding: "7px 16px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.5)" }}>
                  <span style={{ fontSize: 12 }}>✓</span>{t("翌月会費無料")}
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "rgba(255,255,255,0.2)", color: "#ffffff", fontSize: 14, fontWeight: 900, padding: "7px 16px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.5)" }}>
                  <span style={{ fontSize: 12 }}>✓</span>{t("解約違約金 最大6,600円サポート")}
                </span>
              </div>
              <Link
                href="/gym-switch"
                style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 16, background: "#ffffff", color: "#2563A8", fontSize: 13, fontWeight: 900, padding: "8px 18px", borderRadius: 999 }}
              >
                {t("詳しくはこちら")} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <p style={{ color: "#A99C92", fontSize: 11, padding: "14px 20px 4px", textAlign: "center" }}>{t("※ご入会時に他ジムの会員証またはアプリ画面をご提示ください。")}</p>
            <p style={{ color: "#A99C92", fontSize: 11, padding: "0 20px 4px", textAlign: "center" }}>{t("※ご入会後、3ヶ月継続された方が対象です。")}</p>
            <div style={{ padding: "0 20px 20px" }}><PlanLineButton /></div>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href={gymConfig.sns.line}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="button-campaign-line"
              className="inline-flex items-center gap-3 bg-[#06C755] text-white font-bold px-8 py-4 rounded-full text-base transition-all duration-200 shadow-xl hover:scale-105"
            >
              <SiLine className="w-5 h-5" />
              {t("LINEで体験予約する")}
            </a>
            <a
              href={gymConfig.sns.line}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="button-campaign-contact"
              className="inline-flex items-center gap-2 bg-white text-[#D99A40] font-medium px-7 py-4 rounded-full text-base transition-all duration-200 shadow-md hover:scale-105"
            >
              <SiLine className="w-4 h-4" />
              {t("LINEで相談する")}
            </a>
          </motion.div>
          <p className="text-center text-[#4D5058]/40 text-xs mt-4">{t("体験後、当日入会でキャンペーン適用　※キャンペーンは予告なく終了する場合があります")}</p>
        </div>
      </section>

      {/* Pricing */}
      <section id="price-plans" className="py-20 lg:py-28 bg-white" style={{ scrollMarginTop: 72 }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-12"
          >
            <p className="text-[#F2AC55] text-xs tracking-[0.3em] uppercase mb-3">Pricing</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#4D5058]">PRICE LIST</h2>
            <p className="text-[#4D5058]/50 text-sm mt-3">{t("入会金")} {gymConfig.joinFee} <span className="text-[#4D5058]/40">{t(gymConfig.joinFeeTaxNote)}</span>{t("　※価格は税抜表記です")}</p>
          </motion.div>

          {/* DEEPスタンダード会員（月8回も内包）— 銅 */}
          {(() => {
            const standard = gymConfig.membership.find(p => p.name === "DEEPスタンダード会員");
            const eightTimes = gymConfig.membership.find(p => p.name === "月8回会員");
            if (!standard) return null;
            return (
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                className="rounded-3xl overflow-hidden mb-6 w-full"
                style={{ background: "#ffffff", border: "2.5px solid #C08A55", boxShadow: "0 14px 40px -16px rgba(168,116,74,0.35)" }}
              >
                <div className="flex flex-col sm:flex-row">
                  <div
                    className="px-6 py-6 flex flex-col items-center justify-center text-center sm:w-[42%]"
                    style={{ background: "linear-gradient(160deg, #D9A873 0%, #A9744A 100%)" }}
                  >
                    <span style={{ background: "#ffffff", color: "#8B5E34", fontSize: 12, fontWeight: 900, padding: "4px 16px", borderRadius: 7, letterSpacing: "0.06em" }}>🥉 {t("スタンダードコース")}</span>
                    <p style={{ color: "#ffffff", fontSize: 13, fontWeight: 700, marginTop: 14, letterSpacing: "0.04em" }}>{t("＼ 縛りなしで気軽に ／")}</p>
                    <p style={{ color: "#ffffff", fontSize: "clamp(34px,5vw,50px)", fontWeight: 900, fontFamily: "Oswald, sans-serif", lineHeight: 1, marginTop: 4, letterSpacing: "0.01em", textShadow: "0 2px 8px rgba(80,50,20,0.25)" }}>DEEP Standard</p>
                    <p style={{ color: "#ffffff", fontSize: "clamp(18px,2.4vw,22px)", fontWeight: 900, marginTop: 2 }}>{t("DEEPスタンダード会員")}</p>
                  </div>
                  <div className="flex-1 px-6 py-6">
                    <div className="mb-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p style={{ color: "#B08256", fontSize: 10, fontWeight: 700, marginBottom: 1 }}>{t("男性")}{t("・")}{t("フルタイム")}</p>
                          <p style={{ color: "#3D3530", fontSize: "clamp(22px,3vw,30px)", fontWeight: 900, fontFamily: "Oswald, sans-serif", lineHeight: 1 }}>{standard.malePrice}<span style={{ color: "#6B5D54", fontSize: 12, fontWeight: 700 }}> {t(standard.priceNote)}</span></p>
                          <p style={{ color: "#8C7B72", fontSize: 10, marginTop: 2 }}>{t(standard.malePriceTaxNote)}</p>
                        </div>
                        <div>
                          <p style={{ color: "#B08256", fontSize: 10, fontWeight: 700, marginBottom: 1 }}>{t("女性")}{t("・")}{t("フルタイム")}</p>
                          <p style={{ color: "#3D3530", fontSize: "clamp(22px,3vw,30px)", fontWeight: 900, fontFamily: "Oswald, sans-serif", lineHeight: 1 }}>{standard.femalePrice}<span style={{ color: "#6B5D54", fontSize: 12, fontWeight: 700 }}> {t(standard.priceNote)}</span></p>
                          <p style={{ color: "#8C7B72", fontSize: 10, marginTop: 2 }}>{t(standard.femalePriceTaxNote)}</p>
                        </div>
                      </div>
                    </div>
                    {eightTimes && (
                      <div style={{ borderTop: "1px solid rgba(192,138,85,0.3)", paddingTop: 12 }}>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <p style={{ color: "#B08256", fontSize: 10, fontWeight: 700, marginBottom: 1 }}>{t("男性")}{t("・")}{t("月8回")}</p>
                            <p style={{ color: "#3D3530", fontSize: "clamp(22px,3vw,30px)", fontWeight: 900, fontFamily: "Oswald, sans-serif", lineHeight: 1 }}>{eightTimes.malePrice}<span style={{ color: "#6B5D54", fontSize: 12, fontWeight: 700 }}> {t(eightTimes.priceNote)}</span></p>
                            <p style={{ color: "#8C7B72", fontSize: 10, marginTop: 2 }}>{t(eightTimes.malePriceTaxNote)}</p>
                          </div>
                          <div>
                            <p style={{ color: "#B08256", fontSize: 10, fontWeight: 700, marginBottom: 1 }}>{t("女性")}{t("・")}{t("月8回")}</p>
                            <p style={{ color: "#3D3530", fontSize: "clamp(22px,3vw,30px)", fontWeight: 900, fontFamily: "Oswald, sans-serif", lineHeight: 1 }}>{eightTimes.femalePrice}<span style={{ color: "#6B5D54", fontSize: 12, fontWeight: 700 }}> {t(eightTimes.priceNote)}</span></p>
                            <p style={{ color: "#8C7B72", fontSize: 10, marginTop: 2 }}>{t(eightTimes.femalePriceTaxNote)}</p>
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3">
                      {standard.benefits.map((b, i) => (
                        <span key={i} className="flex items-center gap-1 text-xs text-[#4D5058]/60">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#B08256] shrink-0" />
                          {t(b)}
                        </span>
                      ))}
                    </div>
                    <p style={{ color: "#A99C92", fontSize: 11, marginTop: 12, lineHeight: 1.5 }}>{t("※継続の縛りはありません。いつでも退会可能です。")}</p>
                    <PlanLineButton />
                  </div>
                </div>
              </motion.div>
            );
          })()}

          {/* DEEPライト会員 — 銀 */}
          {(() => {
            const light = gymConfig.lightMembership;
            if (!light) return null;
            return (
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                className="rounded-3xl overflow-hidden mb-6 w-full"
                style={{ background: "#ffffff", border: "2.5px solid #ABB4BC", boxShadow: "0 14px 40px -16px rgba(91,107,122,0.35)" }}
              >
                <div className="flex flex-col sm:flex-row">
                  <div
                    className="px-6 py-6 flex flex-col items-center justify-center text-center sm:w-[42%]"
                    style={{ background: "linear-gradient(160deg, #C4CBD1 0%, #97A1AA 100%)" }}
                  >
                    <span style={{ background: "#ffffff", color: "#5C6670", fontSize: 12, fontWeight: 900, padding: "4px 16px", borderRadius: 7, letterSpacing: "0.06em" }}>🥈 {t(light.condition)}</span>
                    <p style={{ color: "#ffffff", fontSize: "clamp(34px,5vw,50px)", fontWeight: 900, fontFamily: "Oswald, sans-serif", lineHeight: 1, marginTop: 14, letterSpacing: "0.01em", textShadow: "0 2px 8px rgba(50,60,70,0.2)" }}>DEEP Light</p>
                    <p style={{ color: "#ffffff", fontSize: "clamp(18px,2.4vw,22px)", fontWeight: 900, marginTop: 2 }}>{t(light.name)}</p>
                  </div>
                  <div className="flex-1 px-6 py-6">
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
                        <p style={{ color: "#7B8894", fontSize: 11, fontWeight: 800, letterSpacing: "0.12em", marginBottom: 2 }}>{t("男性")}</p>
                        <p style={{ color: "#3D3530", fontSize: "clamp(26px,3.5vw,36px)", fontWeight: 900, fontFamily: "Oswald, sans-serif", lineHeight: 1 }}>{light.malePrice}<span style={{ color: "#6B5D54", fontSize: 13, fontWeight: 700 }}> {t(light.priceNote)}</span></p>
                        <p style={{ color: "#8C7B72", fontSize: 11, marginTop: 2 }}>{t(light.malePriceTaxNote)}</p>
                      </div>
                      <div>
                        <p style={{ color: "#7B8894", fontSize: 11, fontWeight: 800, letterSpacing: "0.12em", marginBottom: 2 }}>{t("女性")}</p>
                        <p style={{ color: "#3D3530", fontSize: "clamp(26px,3.5vw,36px)", fontWeight: 900, fontFamily: "Oswald, sans-serif", lineHeight: 1 }}>{light.femalePrice}<span style={{ color: "#6B5D54", fontSize: 13, fontWeight: 700 }}> {t(light.priceNote)}</span></p>
                        <p style={{ color: "#8C7B72", fontSize: 11, marginTop: 2 }}>{t(light.femalePriceTaxNote)}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                      {light.benefits.map((b, i) => (
                        <span key={i} className="flex items-center gap-1 text-xs text-[#4D5058]/60">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#97A1AA] shrink-0" />
                          {t(b)}
                        </span>
                      ))}
                    </div>
                    <PlanLineButton />
                  </div>
                </div>
              </motion.div>
            );
          })()}

          {/* Premium standalone card — 金 */}
          {(() => {
            const premium = gymConfig.premiumMembership;
            if (!premium) return null;
            return (
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                className="rounded-3xl overflow-hidden mb-8 w-full"
                style={{ background: "#ffffff", border: "2.5px solid #EAA53B", boxShadow: "0 14px 40px -16px rgba(234,165,59,0.5)" }}
              >
                <div className="flex flex-col sm:flex-row">
                  <div
                    className="px-6 py-6 flex flex-col items-center justify-center text-center sm:w-[42%]"
                    style={{ background: "linear-gradient(160deg, #F5C96A 0%, #EAA53B 100%)" }}
                  >
                    <span style={{ background: "#ffffff", color: "#B9791B", fontSize: 12, fontWeight: 900, padding: "4px 16px", borderRadius: 7, letterSpacing: "0.06em" }}>🥇 {t(premium.condition)}</span>
                    <p style={{ color: "#ffffff", fontSize: "clamp(34px,5vw,50px)", fontWeight: 900, fontFamily: "Oswald, sans-serif", lineHeight: 1, marginTop: 14, letterSpacing: "0.01em", textShadow: "0 2px 8px rgba(120,70,0,0.18)" }}>DEEP+</p>
                    <p style={{ color: "#ffffff", fontSize: "clamp(18px,2.4vw,22px)", fontWeight: 900, marginTop: 2 }}>{t(premium.name)}</p>
                  </div>
                  <div className="flex-1 px-6 py-6">
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
                        <p style={{ color: "#D99A40", fontSize: 11, fontWeight: 800, letterSpacing: "0.12em", marginBottom: 2 }}>{t("男性")}</p>
                        <p style={{ color: "#3D3530", fontSize: "clamp(26px,3.5vw,36px)", fontWeight: 900, fontFamily: "Oswald, sans-serif", lineHeight: 1 }}>{premium.malePrice}<span style={{ color: "#6B5D54", fontSize: 13, fontWeight: 700 }}> {t(premium.priceNote)}</span></p>
                        <p style={{ color: "#8C7B72", fontSize: 11, marginTop: 2 }}>{t(premium.malePriceTaxNote)}</p>
                      </div>
                      <div>
                        <p style={{ color: "#D99A40", fontSize: 11, fontWeight: 800, letterSpacing: "0.12em", marginBottom: 2 }}>{t("女性")}</p>
                        <p style={{ color: "#3D3530", fontSize: "clamp(26px,3.5vw,36px)", fontWeight: 900, fontFamily: "Oswald, sans-serif", lineHeight: 1 }}>{premium.femalePrice}<span style={{ color: "#6B5D54", fontSize: 13, fontWeight: 700 }}> {t(premium.priceNote)}</span></p>
                        <p style={{ color: "#8C7B72", fontSize: 11, marginTop: 2 }}>{t(premium.femalePriceTaxNote)}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                      {premium.benefits.map((b, i) => (
                        <span key={i} className="flex items-center gap-1 text-xs text-[#4D5058]/60">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#D99A40] shrink-0" />
                          {t(b)}
                        </span>
                      ))}
                    </div>
                    <PlanLineButton />
                  </div>
                </div>
              </motion.div>
            );
          })()}

          {/* U-22 standalone card */}
          {(() => {
            const u22 = gymConfig.membership.find(p => p.name === "U-22会員");
            if (!u22) return null;
            return (
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                className="rounded-xl overflow-hidden border-2 border-[#2563A8]/40 shadow-sm mb-8"
              >
                <div className="bg-[#2563A8] px-6 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-white text-lg font-bold tracking-wide">{t("U-22会員")}</p>
                    <p className="text-white/60 text-xs mt-0.5">{t("22歳以下限定・通い放題")}</p>
                  </div>
                  <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full">{t("男女同額")}</span>
                </div>
                <div className="bg-white px-6 py-5 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-[#4D5058]">{t(u22.subtitle)}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {u22.benefits.map((b, i) => (
                        <span key={i} className="flex items-center gap-1 text-xs text-[#4D5058]/60">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#2563A8] shrink-0" />
                          {t(b)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="font-heading font-bold text-3xl text-[#2563A8]">{u22.femalePrice}</p>
                    <p className="text-[#4D5058]/40 text-xs">{t(u22.priceNote)}</p>
                    <p className="text-[#4D5058]/30 text-[10px] mt-0.5">{t(u22.femalePriceTaxNote)}</p>
                  </div>
                </div>
              </motion.div>
            );
          })()}

          {/* Benefits note */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="flex flex-wrap gap-x-6 gap-y-2 mb-10"
          >
            {gymConfig.membership[0].benefits.map((b, i) => (
              <span key={i} className="flex items-center gap-1.5 text-sm text-[#4D5058]/60">
                <CheckCircle2 className="w-4 h-4 text-[#F2AC55] shrink-0" />
                {t(b)}
              </span>
            ))}
          </motion.div>

          {/* Kids & Personal Training */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid sm:grid-cols-2 gap-6 mb-6"
          >
            {/* Kids */}
            <motion.div variants={fadeInUp} className="rounded-xl overflow-hidden border border-gray-200 shadow-sm">
              <div className="bg-[#4D5058] px-6 py-4">
                <p className="text-white text-lg font-bold tracking-wide">{t("キッズクラス")}</p>
                <p className="text-white/50 text-xs mt-0.5">{t("小学1年生〜中学3年生まで")}</p>
              </div>
              <div className="bg-white divide-y divide-gray-100">
                {gymConfig.kidsMembership.map((plan, i) => (
                  <div key={i} className="flex items-center justify-between px-6 py-4">
                    <p className="font-medium text-[#4D5058]">{t(plan.name)}</p>
                    <div className="text-right">
                      <p className="font-heading font-bold text-2xl text-[#1F7A3A]">{plan.price}</p>
                      <p className="text-[#4D5058]/40 text-xs">{t(plan.note)}</p>
                      <p className="text-[#4D5058]/30 text-[10px] mt-0.5">{t(plan.priceTaxNote)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Personal Training */}
            <motion.div variants={fadeInUp} className="rounded-xl overflow-hidden border border-gray-200 shadow-sm">
              <div className="bg-[#4D5058] px-6 py-4">
                <p className="text-white text-lg font-bold tracking-wide">{t("パーソナルトレーニング")}</p>
                <p className="text-white/50 text-xs mt-0.5">{t("完全マンツーマン・予約制")}</p>
              </div>
              <div className="bg-white px-6 py-6 flex items-center justify-between">
                <div>
                  <p className="font-medium text-[#4D5058]">{t(gymConfig.personalTraining.duration)} {t("/ 1セッション")}</p>
                  <p className="text-xs text-[#4D5058]/50 mt-1">👥 {t(gymConfig.personalTraining.note)}</p>
                </div>
                <div className="text-right">
                  <p className="font-heading font-bold text-2xl text-[#2563A8]">{gymConfig.personalTraining.price}</p>
                  <p className="text-[#4D5058]/30 text-[10px] mt-0.5">{t(gymConfig.personalTraining.priceTaxNote)}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Trial Lesson highlight */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="rounded-2xl border-2 border-[#F2AC55] overflow-hidden shadow-lg"
          >
            <div className="bg-[#F2AC55] px-6 py-4 flex items-center justify-between">
              <p className="text-white text-lg font-bold tracking-wide">{t("体験レッスン")}</p>
              <p className="text-white/80 text-xs">{t("Trial Lesson　※初回限り・要予約")}</p>
            </div>
            <div className="bg-white px-6 py-6">
              {/* Instagram free - prominent */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-5">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="relative inline-block">
                      <span className="font-heading font-bold text-3xl text-gray-300">{gymConfig.trialLesson.price}</span>
                      <span className="absolute inset-0 flex items-center pointer-events-none">
                        <span className="block w-full h-[3px] bg-[#E74C3C] rotate-[-12deg] rounded-full" />
                      </span>
                    </div>
                    <span className="font-heading font-bold text-4xl text-[#F2AC55]">{t("無料")}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-gradient-to-r from-[#833AB4]/10 via-[#FD1D1D]/10 to-[#F77737]/10 border border-[#F77737]/20 rounded-full px-4 py-1.5 inline-flex">
                    <SiInstagram className="w-4 h-4 text-[#E1306C]" />
                    <span className="text-sm font-bold text-[#4D5058]">{t("インスタフォロワー限定")}</span>
                    <a href={gymConfig.sns.instagram} target="_blank" rel="noopener noreferrer" className="text-[#E1306C] text-xs underline underline-offset-2">@deep.amagasaki</a>
                  </div>
                </div>
              </div>
              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={gymConfig.sns.line}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="button-trial-line"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-[#06C755] text-white font-bold px-6 py-3.5 rounded-full text-base transition-all duration-200 hover:bg-[#04A344] shadow-md"
                >
                  <SiLine className="w-5 h-5" />
                  {t("LINEで体験予約（おすすめ）")}
                </a>
                <a
                  href={gymConfig.sns.line}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="button-contact-schedule"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-white border-2 border-[#F2AC55] text-[#D99A40] font-medium px-6 py-3.5 rounded-full text-base transition-all duration-200 hover:bg-[#FFF8EC]"
                >
                  <SiLine className="w-4 h-4" />
                  {t("LINEで相談する")}
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Equipment & Access */}
      <section className="py-20 lg:py-28 bg-[#FAF5EE]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-12"
          >
            <p className="text-[#F2AC55] text-xs tracking-[0.3em] uppercase mb-3">Facility</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#4D5058]">{t("充実の設備")}</h2>
          </motion.div>

          {/* Smith Machine featured photo */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="mb-6 rounded-2xl overflow-hidden relative"
          >
            <img
              src="/images/smith-machine.jpeg"
              alt={t("DEEP.FITの個室スミスマシン設備（パワーラック・ケーブル完備）")}
              loading="lazy"
              className="w-full h-64 sm:h-80 object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-0 left-0 p-5">
              <p className="text-[#F2AC55] text-xs tracking-widest uppercase mb-1">Equipment</p>
              <p className="text-white font-bold text-lg">{t("オールインワン スミスマシン")}</p>
              <p className="text-white/60 text-xs">{t("パワーラック・ケーブル・プレート全て完備")}</p>
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-12"
          >
            {gymConfig.equipment.map((item, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex items-center gap-3 shadow-sm"
              >
                <Dumbbell className="w-5 h-5 text-[#F2AC55] shrink-0" />
                <span className="text-[#4D5058] text-sm font-medium">{t(item)}</span>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="border-t border-gray-200 pt-10 flex flex-col sm:flex-row items-center justify-center gap-6 text-center"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#F2AC55]/15 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-[#F2AC55]" />
              </div>
              <div className="text-left">
                <p className="text-[#4D5058] font-semibold text-sm">{t(gymConfig.addressShort)}</p>
                {gymConfig.access.map((a, i) => (
                  <p key={i} className="text-[#4D5058]/50 text-xs">{t(a)}</p>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#F2AC55]/15 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-[#F2AC55]" />
              </div>
              <div className="text-left">
                <p className="text-[#4D5058] font-semibold text-sm">{t("営業時間")}</p>
                <p className="text-[#4D5058]/50 text-xs">{t(gymConfig.hours.weekday)}</p>
                <p className="text-[#4D5058]/50 text-xs">{t("定休日：")}{t(gymConfig.hours.closed)}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
