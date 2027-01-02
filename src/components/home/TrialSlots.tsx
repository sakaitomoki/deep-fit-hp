import { useState } from "react";
import { SiLine } from "react-icons/si";
import { gymConfig } from "@/lib/gymConfig";
import { useLang, useT } from "@/lib/i18n";
import { upcomingTrialDays, type TrialDay } from "@/lib/trialSlots";
import { Heading } from "./ui";
import "./trialSlots.css";

const JA_DAYS = ["日", "月", "火", "水", "木", "金", "土"];
const EN_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// LINE opens a chat with the text already typed only in its phone apps. Computers get the booking dialog with the QR code.
const isPhone = () => /iPhone|iPad|Android/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const chatUrl = (text: string) => `https://line.me/R/oaMessage/${encodeURIComponent(gymConfig.sns.lineId)}/?${encodeURIComponent(text)}`;

export function TrialSlots() {
  const t = useT();
  const { lang } = useLang();
  const [days] = useState(() => upcomingTrialDays(7));
  const [phone] = useState(isPhone);
  const [dayIndex, setDayIndex] = useState(0);
  const [time, setTime] = useState<string | null>(null);
  const day = days[dayIndex];
  const names = lang === "ja" ? JA_DAYS : EN_DAYS;
  const label = (d: TrialDay) => lang === "ja" ? `${d.month}/${d.date}(${JA_DAYS[d.weekday]})` : `${EN_DAYS[d.weekday]} ${d.month}/${d.date}`;
  const groups = [
    { name: "午前・昼", times: day.times.filter(item => parseInt(item) < 15) },
    { name: "夕方・夜", times: day.times.filter(item => parseInt(item) >= 15) },
  ].filter(group => group.times.length);
  // Staff read this message, so it stays in Japanese.
  const message = `体験希望です。\n${day.month}月${day.date}日(${JA_DAYS[day.weekday]}) ${time}〜`;

  return <section className="trial-slots section-space" id="trial-slots"><div className="tk-container">
    <p className="trial-either">{t("予約方法は、どちらでもOK")}</p>
    <Heading phrases={["日時を選んで、", "申し込む。"]} />
    <div className="trial-slots-body">
      <div className="trial-days" role="group" aria-label={t("日にち")}>{days.map((item, i) => <button key={`${item.month}-${item.date}`} type="button" className="trial-day" aria-pressed={i === dayIndex} aria-label={label(item)} onClick={() => { setDayIndex(i); if (time && !item.times.includes(time)) setTime(null); }}>
        <span className="trial-day-month">{i === 0 || days[i - 1].month !== item.month ? (lang === "ja" ? `${item.month}月` : `${item.month}/`) : ""}</span>
        <strong>{item.date}</strong><span>{names[item.weekday]}</span>
      </button>)}</div>
      {groups.map(group => <div className="trial-times" key={group.name} role="group" aria-label={t(group.name)}><p>{t(group.name)}</p><div>{group.times.map(item => <button key={item} type="button" className="trial-time" aria-pressed={item === time} onClick={() => setTime(item)}>{item}</button>)}</div></div>)}
      <div className="trial-send">
        {time
          ? <a className="tk-line-button" href={phone ? chatUrl(message) : gymConfig.sns.line} target="_blank" rel="noopener noreferrer" data-line-inquiry={phone ? "" : undefined} data-testid="button-trial-slot"><SiLine aria-hidden="true" /><span>{t("{slot} で申し込む").replace("{slot}", `${label(day)} ${time}`)}</span><span className="send-circle" aria-hidden="true">➤</span></a>
          : <p className="trial-send-empty">{t("時間をえらんでください")}</p>}
        <p className="trial-send-note">{t(phone ? "日時が入ったLINEが開きます。送ると、スタッフが空きを確認してお返事します。" : "スマホでQRコードを読み取り、希望の日時をLINEで送ってください。スタッフが空きを確認してお返事します。")}</p>
      </div>
    </div>
  </div></section>;
}
