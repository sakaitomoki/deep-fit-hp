import type { MouseEvent } from "react";
import { useLocation } from "wouter";
import { CalendarDays, JapaneseYen, Phone } from "lucide-react";
import { SiInstagram, SiLine } from "react-icons/si";
import { gymConfig } from "@/lib/gymConfig";
import { useT } from "@/lib/i18n";
import "./MobileContactBar.css";

export default function MobileContactBar() {
  const t = useT();
  const [location] = useLocation();
  const home = location === "/";
  const timetable = home ? "#timetable" : "/schedule#timetable";
  const prices = home ? "#prices" : "/schedule#price-plans";
  function scrollToSection(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    window.history.pushState(null, "", `#${id}`);
    section.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return <nav className="tk-mobile-bar" aria-label={t("モバイルメニュー")}>
    <a href={timetable} data-testid="mobile-bar-timetable" onClick={event => scrollToSection(event, "timetable")}><CalendarDays aria-hidden="true" /><span>{t("時間割")}</span></a>
    <a href={prices} data-testid="mobile-bar-plans" onClick={event => scrollToSection(event, home ? "prices" : "price-plans")}><JapaneseYen aria-hidden="true" /><span>{t("料金")}</span></a>
    <a className="tk-mobile-bar-line" href={gymConfig.sns.line} target="_blank" rel="noopener noreferrer" data-testid="mobile-bar-line"><span className="tk-mobile-hint">{t("「体験希望」をタップするだけ")}</span><span className="tk-mobile-action"><SiLine aria-hidden="true" /><span>{t("LINEで体験予約")}</span></span></a>
    <a className="tk-mobile-bar-phone" href={`tel:${gymConfig.phone}`} data-testid="mobile-bar-phone" aria-label={`${t("電話")} ${gymConfig.phone}`}><Phone aria-hidden="true" /><span>{t("電話")}</span></a>
    <a className="tk-mobile-bar-instagram" href={gymConfig.sns.instagram} target="_blank" rel="noopener noreferrer" data-testid="mobile-bar-instagram" aria-label="Instagram"><span className="tk-mobile-instagram-mark"><SiInstagram aria-hidden="true" /></span><span>{t("インスタ")}</span></a>
  </nav>;
}
