import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "framer-motion";
import { SiInstagram } from "react-icons/si";
import { Check, ChevronRight, ReceiptText } from "lucide-react";
import { playSilently } from "@/lib/autoplay";
import { gymConfig } from "@/lib/gymConfig";
import { useLang, useT } from "@/lib/i18n";
import { heroPlaylist } from "./data";
import { GOOGLE_REVIEWS_URL, GoogleG, LineButton } from "./ui";

// Types the headline one character at a time, then draws a line under the key word (characters `mark[0]` to `mark[1]` of the last line); hidden characters keep their space so the layout never jumps.
function TypedTitle({ lines, mark, reduced, onDone }: { lines: string[]; mark: [from: number, to: number]; reduced: boolean; onDone: () => void }) {
  const chars = lines.map(line => Array.from(line));
  const total = chars.reduce((sum, line) => sum + line.length, 0);
  const [typed, setTyped] = useState(0);
  const key = lines.join("\n");
  useEffect(() => {
    if (reduced) { setTyped(total); onDone(); return; }
    setTyped(0);
    let count = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => { count += 1; setTyped(count); timer = count < total ? setTimeout(step, 105) : setTimeout(onDone, 260); };
    // The opening animation (index.html) covers the headline until heroStartsAt.
    const startsAt = (window as Window & { heroStartsAt?: number }).heroStartsAt ?? 0;
    timer = setTimeout(step, 200 + Math.max(0, startsAt - performance.now()));
    return () => clearTimeout(timer);
  }, [key, reduced, total, onDone]);
  let index = 0;
  const done = typed >= total;
  return <span aria-hidden="true" className={`hero-title-visual${done ? " is-typed" : ""}`}>{chars.map((line, row) => <span key={row} className={row === chars.length - 1 ? "hero-accent" : undefined}>{line.map((char, col) => {
    const position = index++;
    const shown = position < typed;
    const caret = position === typed - 1 || (typed === 0 && position === 0);
    return <span key={col} className={`hero-char${shown ? "" : " is-pending"}${row === chars.length - 1 && col >= mark[0] && col < mark[1] ? " is-marked" : ""}`} style={{ "--i": col } as CSSProperties}>{char}{caret && <span className={`hero-caret${typed === 0 ? " is-start" : ""}`} />}</span>;
  })}</span>)}</span>;
}

export default function Hero() {
  const t = useT();
  const { lang } = useLang();
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const onTyped = useCallback(() => setReady(true), []);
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
      <p className="hero-location"><span>{t("JR尼崎駅 徒歩10分")}</span><span className="hero-location-bar" aria-hidden="true">｜</span><span>{t("キックボクシング×ファンクショナルサーキット")}</span></p>
      <h1 id="hero-title" data-testid="text-hero-headline"><span className="sr-only">{t("運動が続かなかった方が続くジム｜DEEP.FIT（ディープフィット）JR尼崎駅徒歩10分のキックボクシング・サーキットトレーニングジム")}</span><TypedTitle lines={[t("運動が続かなかった"), t("方が続くジム。")]} mark={lang === "ja" ? [2, 6] : [0, 99]} onDone={onTyped} reduced={reduced !== false} /></h1>
      <p className="hero-offer"><span>{t("いつでも予約不要の通い放題")}</span></p>
      <ul className="hero-checks" aria-label={t("こんな経験、ありませんか")}>{["24時間ジム、会費だけ払っていた", "マシンもメニューも、よく分からない", "ひとりだと、つい甘えてしまう"].map((item, i) => <li key={item} style={{ "--i": i } as CSSProperties}><Check className="hero-check" aria-hidden="true" />{t(item)}</li>)}</ul>
      <div className="hero-answer" data-testid="text-hero-subheadline"><p>{t("それ、あなたのせいじゃありません。")}</p><p className="hero-answer-lead"><span>{t("楽しいから続く。")}</span>{" "}<span>{t("みんながいるから頑張れる。")}</span></p></div>
      <div className="hero-actions"><LineButton testId="button-line-cta" /><a href={gymConfig.sns.instagram} target="_blank" rel="noopener noreferrer" className="instagram-button" aria-label={t("Instagramを見る")}><SiInstagram aria-hidden="true" /></a></div>
      <p className="hero-trial-note"><span>{t("「体験希望」をタップするだけ。")}</span>{" "}<span>{t("インスタフォローで体験無料。")}</span></p>
      <div className="hero-sublinks"><a href="#prices" className="hero-sublink hero-sublink-price" data-testid="button-hero-prices"><ReceiptText className="hero-sublink-icon" aria-hidden="true" /><span>{t("料金表を見る")}</span><ChevronRight className="hero-sublink-arrow" aria-hidden="true" /></a><a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="hero-sublink hero-sublink-google" data-testid="link-hero-google-reviews"><GoogleG className="hero-sublink-icon" /><span>{t("Googleの口コミ")}</span><ChevronRight className="hero-sublink-arrow" aria-hidden="true" /></a></div>
    </div>
  </section>;
}
