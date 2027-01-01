import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { SiInstagram } from "react-icons/si";
import { playSilently } from "@/lib/autoplay";
import { gymConfig } from "@/lib/gymConfig";
import { useLang, useT } from "@/lib/i18n";
import { yen } from "@/lib/price";
import { LineButton } from "@/components/home/ui";
import "@/components/home/home.css";
import "./page-layout.css";

export function PageLayout({ page, children }: { page: "schedule" | "kids" | "program"; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const { lang } = useLang();
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("tk-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .08 });
    root.current?.querySelectorAll("[data-reveal]").forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return <div ref={root} className={`tk-home tk-page tk-${page}`} lang={lang}>{children}</div>;
}

export function PageHero({ eyebrow, phrases, text, image, alt, video, children }: {
  eyebrow: string; phrases: string[]; text: string; image: string; alt: string; video?: string; children?: ReactNode;
}) {
  const t = useT();
  const { lang } = useLang();
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = player.current;
    if (!video) return;
    if (paused || reducedMotion) { video.pause(); return; }
    // If autoplay is refused, the first tap anywhere starts the video.
    const start = () => playSilently(video, () => document.addEventListener("touchend", start, { once: true }));
    start();
    return () => document.removeEventListener("touchend", start);
  }, [paused, reducedMotion]);
  return <header className="page-hero">
    <div className="page-hero-copy" data-reveal>
      <p className="page-eyebrow">{eyebrow}</p>
      <h1>{phrases.map((phrase, i) => <Fragment key={phrase}>{i > 0 && lang === "en" ? " " : null}<span className="phrase"><span>{t(phrase)}</span></span></Fragment>)}</h1>
      <p className="page-hero-lead">{t(text)}</p>
      {children}
    </div>
    <div className="page-hero-media">
      {video && !reducedMotion ? <video ref={player} src={video} poster={image} muted loop playsInline preload="metadata" aria-label={t(alt)} /> : <img src={image} alt={t(alt)} width="1000" height="800" fetchPriority="high" />}
      {video && !reducedMotion && <button type="button" className="page-video-toggle" aria-pressed={paused} onClick={() => setPaused(!paused)}>{t(paused ? "動画を再生" : "動画を停止")}</button>}
    </div>
  </header>;
}

export function InstagramLink({ children }: { children?: ReactNode }) {
  const t = useT();
  return <a className="page-instagram" href={gymConfig.sns.instagram} target="_blank" rel="noopener noreferrer"><SiInstagram aria-hidden="true" /><span>{children ?? t("Instagramを見る")}</span><span aria-hidden="true">↗</span></a>;
}

export function TrialCard({ phone = false }: { phone?: boolean }) {
  const t = useT();
  return <div className="page-trial" data-reveal>
    <p className="page-eyebrow">{t("まずは、体験から。")}</p><h3>{t("体験レッスン")}</h3>
    <p className="page-trial-price"><s>{yen(gymConfig.trialLesson.priceNumber)}</s><span aria-hidden="true"> → </span><strong>{t("無料")}</strong></p>
    <p>{t("インスタフォローで体験無料")}</p><p className="fine-print">{t("※初回限り・要予約")}</p>
    <InstagramLink>@deep.amagasaki</InstagramLink>
    <LineButton testId="button-trial-line">{t("LINEで体験予約（おすすめ）")}</LineButton>
    <p className="fine-print">{t("友だち追加をして「体験希望」をタップすると、スタッフが日時をご案内します。")}</p>
    {phone && <a className="text-link" href={`tel:${gymConfig.phone}`} data-testid="button-trial-phone">{gymConfig.phone}</a>}
  </div>;
}
