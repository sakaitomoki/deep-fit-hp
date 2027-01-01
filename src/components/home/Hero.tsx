import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { SiInstagram } from "react-icons/si";
import { ChevronRight, ReceiptText } from "lucide-react";
import { gymConfig } from "@/lib/gymConfig";
import { useT } from "@/lib/i18n";
import { heroPlaylist } from "./data";
import { GOOGLE_REVIEWS_URL, GoogleG, LineButton } from "./ui";

// Types the headline one character at a time; hidden characters keep their space so the layout never jumps.
function TypedTitle({ lines, reduced }: { lines: string[]; reduced: boolean }) {
  const chars = lines.map(line => Array.from(line));
  const total = chars.reduce((sum, line) => sum + line.length, 0);
  const [typed, setTyped] = useState(0);
  const key = lines.join("\n");
  useEffect(() => {
    if (reduced) { setTyped(total); return; }
    setTyped(0);
    let count = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => { count += 1; setTyped(count); if (count < total) timer = setTimeout(step, 140); };
    // The opening animation (index.html) covers the headline until heroStartsAt.
    const startsAt = (window as Window & { heroStartsAt?: number }).heroStartsAt ?? 0;
    timer = setTimeout(step, 500 + Math.max(0, startsAt - performance.now()));
    return () => clearTimeout(timer);
  }, [key, reduced, total]);
  let index = 0;
  const done = typed >= total;
  return <span aria-hidden="true" className={`hero-title-visual${done ? " is-typed" : ""}`}>{chars.map((line, row) => <span key={row} className={row === chars.length - 1 ? "hero-accent" : undefined}>{line.map((char, col) => {
    const position = index++;
    const shown = position < typed;
    const caret = position === typed - 1 || (typed === 0 && position === 0);
    return <span key={col} className={`hero-char${shown ? "" : " is-pending"}`}>{char}{caret && <span className={`hero-caret${typed === 0 ? " is-start" : ""}`} />}</span>;
  })}</span>)}</span>;
}

export default function Hero() {
  const t = useT();
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const videoA = useRef<HTMLVideoElement>(null);
  const videoB = useRef<HTMLVideoElement>(null);
  const currentIndex = useRef(0);
  const crossfadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeSlot, setActiveSlot] = useState<"a" | "b">("a");
  const [slotSrc, setSlotSrc] = useState({ a: heroPlaylist[0], b: heroPlaylist[1] });
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const playing = reduced === false && !paused && visible && pageVisible;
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
      incoming?.play().catch(() => {});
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
      <video ref={videoA} src={reduced === false ? slotSrc.a : undefined} poster="/images/class-fitness-poster.webp" muted playsInline preload="metadata" onEnded={activeSlot === "a" ? advanceVideo : undefined} data-testid="video-hero-bg-a" style={{ opacity: activeSlot === "a" ? 1 : 0 }} />
      <video ref={videoB} src={reduced === false ? slotSrc.b : undefined} poster="/images/class-fitness-poster.webp" muted playsInline preload="metadata" onEnded={activeSlot === "b" ? advanceVideo : undefined} data-testid="video-hero-bg-b" style={{ opacity: activeSlot === "b" ? 1 : 0 }} />
    </div>
    <div className="hero-copy">
      <p className="hero-location"><span>{t("JR尼崎駅 徒歩10分")}</span><span className="hero-location-bar" aria-hidden="true">｜</span><span>{t("キックボクシング×ファンクショナルサーキット")}</span></p>
      <h1 id="hero-title" data-testid="text-hero-headline"><span className="sr-only">{t("24時間ジムが続かなかった人へ｜DEEP.FIT（ディープフィット）JR尼崎駅徒歩10分のキックボクシング・サーキットトレーニングジム")}</span><TypedTitle lines={[t("24時間ジム、"), t("続かなかった人へ。")]} reduced={reduced !== false} /></h1>
      <ul className="hero-checks" aria-label={t("こんな経験、ありませんか")}>{["会費だけ払って、行かなくなった", "マシンもメニューも、よく分からない", "ひとりだと、つい甘えてしまう"].map((item, i) => <li key={item} style={{ animationDelay: `${2.9 + i * 0.35}s` }}><span className="hero-check" aria-hidden="true">✓</span>{t(item)}</li>)}</ul>
      <div className="hero-answer" data-testid="text-hero-subheadline"><p className="hero-answer-lead">{t("それ、あなたのせいじゃありません。")}</p><p>{t("DEEP.FITは、時間割に来るだけ。メニューはトレーナーにおまかせ。みんなで動くから、続きます。")}</p></div>
      <div className="hero-actions"><LineButton testId="button-line-cta" /><a href={gymConfig.sns.instagram} target="_blank" rel="noopener noreferrer" className="instagram-button" aria-label={t("Instagramを見る")}><SiInstagram aria-hidden="true" /></a></div>
      <p className="hero-trial-note"><span>{t("「体験希望」をタップするだけ。")}</span>{" "}<span>{t("インスタフォローで体験無料。")}</span></p>
      <div className="hero-sublinks"><a href="#prices" className="hero-sublink hero-sublink-price" data-testid="button-hero-prices"><ReceiptText className="hero-sublink-icon" aria-hidden="true" /><span>{t("料金表を見る")}</span><ChevronRight className="hero-sublink-arrow" aria-hidden="true" /></a><a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="hero-sublink hero-sublink-google" data-testid="link-hero-google-reviews"><GoogleG className="hero-sublink-icon" /><span>{t("Googleの口コミ")}</span><ChevronRight className="hero-sublink-arrow" aria-hidden="true" /></a></div>
    </div>
    {reduced === false && <button type="button" className="hero-pause" onClick={() => setPaused(previous => !previous)} aria-pressed={paused}>{t(paused ? "動画を再生する" : "動画を停止する")}</button>}
  </section>;
}
