import { Fragment, useEffect, useRef, useState } from "react";
import { SiInstagram } from "react-icons/si";
import { ChevronRight, ReceiptText } from "lucide-react";
import { playSilently } from "@/lib/autoplay";
import { gymConfig } from "@/lib/gymConfig";
import { useT } from "@/lib/i18n";
import { heroPlaylist } from "./data";
import "./hero.css";
import { GOOGLE_REVIEWS_URL, GoogleG, LineButton } from "./ui";

export default function Hero() {
  const t = useT();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // The opening animation (index.html) covers the headline until heroStartsAt.
    const startsAt = (window as Window & { heroStartsAt?: number }).heroStartsAt ?? 0;
    const timer = setTimeout(() => setReady(true), 200 + Math.max(0, startsAt - performance.now()));
    return () => clearTimeout(timer);
  }, []);
  const section = useRef<HTMLElement>(null);
  const videoA = useRef<HTMLVideoElement>(null);
  const videoB = useRef<HTMLVideoElement>(null);
  const currentIndex = useRef(0);
  const crossfadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeSlot, setActiveSlot] = useState<"a" | "b">("a");
  const [slotSrc, setSlotSrc] = useState({ a: heroPlaylist[0], b: heroPlaylist[1] });
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  // When the phone refuses autoplay, a looping animated image takes over, because images may still move.
  const [blocked, setBlocked] = useState(false);
  const playing = !blocked && visible && pageVisible;
  useEffect(() => {
    const update = () => setPageVisible(!document.hidden);
    update(); document.addEventListener("visibilitychange", update);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (section.current) observer.observe(section.current);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);
  useEffect(() => {
    if (playing) {
      const incoming = activeSlot === "a" ? videoA.current : videoB.current;
      if (incoming) playSilently(incoming, () => setBlocked(true));
    } else { videoA.current?.pause(); videoB.current?.pause(); }
  }, [playing, activeSlot]);
  useEffect(() => () => { if (crossfadeTimer.current) clearTimeout(crossfadeTimer.current); }, []);
  function advanceVideo() {
    const next = (currentIndex.current + 1) % heroPlaylist.length;
    const afterNext = (next + 1) % heroPlaylist.length;
    currentIndex.current = next;
    const outgoing = activeSlot;
    setActiveSlot(activeSlot === "a" ? "b" : "a");
    if (crossfadeTimer.current) clearTimeout(crossfadeTimer.current);
    crossfadeTimer.current = setTimeout(() => {
      const previous = outgoing === "a" ? videoA.current : videoB.current;
      if (previous) { previous.pause(); previous.currentTime = 0; }
      setSlotSrc(sources => ({ ...sources, [outgoing]: heroPlaylist[afterNext] }));
    }, 900);
  }
  return <section className="hero" ref={section} aria-labelledby="hero-title">
    <div className="hero-media" aria-hidden="true">
      <video ref={videoA} src={slotSrc.a} poster="/images/class-fitness-poster.webp" muted playsInline preload="auto" onEnded={activeSlot === "a" ? advanceVideo : undefined} data-testid="video-hero-bg-a" style={{ opacity: activeSlot === "a" ? 1 : 0 }} />
      <video ref={videoB} src={slotSrc.b} poster="/images/class-fitness-poster.webp" muted playsInline preload="auto" onEnded={activeSlot === "b" ? advanceVideo : undefined} data-testid="video-hero-bg-b" style={{ opacity: activeSlot === "b" ? 1 : 0 }} />
      {blocked && <img className="hero-motion" src="/images/hero-motion.webp" width="400" height="712" alt="" data-testid="img-hero-motion" />}
    </div>
    <div className={`hero-copy${ready ? " is-ready" : ""}`}>
      <p className="hero-location"><span>{t("JR尼崎駅 徒歩10分")}</span><span className="hero-location-bar" aria-hidden="true">｜</span><span>{t("キックボクシング×ファンクショナルサーキット").split("×").map((part, i) => <Fragment key={part}>{i > 0 && <>×<wbr /></>}{part}</Fragment>)}</span></p>
      <h1 id="hero-title" data-testid="text-hero-headline"><span className="sr-only">{t("運動が続かなかった方が続くジム｜DEEP.FIT（ディープフィット）JR尼崎駅徒歩10分のキックボクシング・サーキットトレーニングジム")}</span><span className="hero-title" aria-hidden="true"><span className="hero-title-lead">{t("運動が続かなかった方が")}</span><span className="hero-title-key">{t("続くジム。")}</span></span></h1>
      <div className="hero-text">
        <p className="hero-offer"><span>{t("いつでも予約不要の")}</span>{" "}<span className="hero-offer-key">{t("通い放題")}</span></p>
        <p className="hero-answer" data-testid="text-hero-subheadline"><span>{t("楽しいから続く。")}</span>{" "}<span>{t("みんながいるから頑張れる。")}</span></p>
      </div>
      <div className="hero-foot">
        <div className="hero-actions"><LineButton testId="button-line-cta" /><a href={gymConfig.sns.instagram} target="_blank" rel="noopener noreferrer" className="instagram-button" aria-label={t("Instagramを見る")}><SiInstagram aria-hidden="true" /></a></div>
        <p className="hero-trial-note"><span>{t("インスタフォローで体験無料。")}</span></p>
        <div className="hero-sublinks"><a href="#prices" className="hero-sublink hero-sublink-price" data-testid="button-hero-prices"><ReceiptText className="hero-sublink-icon" aria-hidden="true" /><span>{t("料金表を見る")}</span><ChevronRight className="hero-sublink-arrow" aria-hidden="true" /></a><a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="hero-sublink hero-sublink-google" data-testid="link-hero-google-reviews"><GoogleG className="hero-sublink-icon" /><span>{t("Googleの口コミ")}</span><ChevronRight className="hero-sublink-arrow" aria-hidden="true" /></a></div>
      </div>
    </div>
  </section>;
}
