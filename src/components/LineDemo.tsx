import { useEffect, useMemo, useRef, useState } from "react";
import { useLang, useT } from "@/lib/i18n";

const deepFitLogo = "/images/deepfit-logo-asset.webp";

type Message = { from: "staff" | "user"; time: string; lines: string[] };
const conversation: Message[] = [
  { from: "staff", time: "19:30", lines: ["友だち追加ありがとうございます！\nDEEP.FIT JR尼崎店です。\n体験をご希望の方は「体験希望」と送ってください。"] },
  { from: "user", time: "19:31", lines: ["体験希望"] },
  { from: "staff", time: "19:33", lines: ["初めまして、ご連絡ありがとうございます😊✨", "体験のご予約ですね！ご希望の日時はありますか？😆"] },
  { from: "user", time: "19:34", lines: ["土曜の17時は空いてますか？"] },
  { from: "staff", time: "19:35", lines: ["土曜17時〜、空いております✨😊", "そちらでご予約承りますね！🙆‍♀️"] },
  { from: "user", time: "19:36", lines: ["よろしくお願いします🙇‍♀️"] },
  { from: "staff", time: "19:38", lines: ["土曜17時でご予約承りました😊🎉 体験は無料です！", "当日は動きやすい服装とお飲み物だけでOKです👟💧", "ご質問等ありましたらお気軽にお声掛けくださいね😊 お待ちしています🥊"] },
];

type Frame = {
  shown: number;
  read: number;
  typing: boolean;
  writing: boolean;
  draft: string;
  sent: boolean;
  friend: "initial" | "tapped" | "added" | "gone";
  clock: string;
};
const initialFrame: Frame = {
  shown: 0, read: 0, typing: false, writing: false, draft: "", sent: false,
  friend: "initial", clock: "19:30",
};

// A timeline in active milliseconds keeps every wait (including partial letters)
// intact when visibility or the visitor's pause control suspends playback.
function makeTimeline(t: (text: string) => string) {
  let at = 0;
  let frame = initialFrame;
  const events = [{ at, frame }];
  const next = (delay: number, patch: Partial<Frame>) => {
    at += delay;
    frame = { ...frame, ...patch };
    events.push({ at, frame });
  };
  next(1300, { friend: "tapped" });
  next(200, { friend: "added" });
  next(900, { friend: "gone" });
  at += 900;
  conversation.forEach((message, index) => {
    if (message.from === "user") {
      next(1300, { writing: true });
      at += 500;
      const text = t(message.lines[0]);
      const letters = typeof Intl.Segmenter === "function"
        ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), part => part.segment)
        : Array.from(text);
      let draft = "";
      letters.forEach(letter => {
        draft += letter;
        next(130, { draft });
      });
      next(450, { sent: true });
      next(160, { shown: index + 1, writing: false, draft: "", sent: false, clock: message.time });
      next(900, { read: index + 1 });
    } else {
      if (index > 0) {
        next(500, { typing: true });
        at += 1500;
      }
      next(0, { shown: index + 1, typing: false, clock: message.time });
      at += 1200;
    }
  });
  return { events, duration: at + 4500 };
}

export default function LineDemo() {
  const t = useT();
  const { lang } = useLang();
  const phoneRef = useRef<HTMLDivElement>(null);
  const talkRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLSpanElement>(null);
  const [animated, setAnimated] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [frame, setFrame] = useState(initialFrame);
  const elapsed = useRef(0);
  const eventIndex = useRef(0);
  // useT returns a new function on each render; only a language change rebuilds.
  const timeline = useMemo(() => makeTimeline(t), [lang]);
  const running = animated && visible && pageVisible && !paused;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setAnimated(!reduce.matches && "IntersectionObserver" in window);
    const updatePage = () => setPageVisible(!document.hidden);
    updateMotion();
    updatePage();
    reduce.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updatePage);
    let observer: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window && phoneRef.current) {
      observer = new IntersectionObserver(entries => {
        const entry = entries[entries.length - 1];
        setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.35);
      }, { threshold: [0, 0.35] });
      observer.observe(phoneRef.current);
    }
    return () => {
      observer?.disconnect();
      reduce.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updatePage);
    };
  }, []);

  useEffect(() => {
    elapsed.current = 0;
    eventIndex.current = 0;
    setFrame(initialFrame);
  }, [timeline, animated]);

  useEffect(() => {
    if (!running) return;
    let request = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      elapsed.current += now - previous;
      previous = now;
      if (elapsed.current >= timeline.duration) {
        elapsed.current %= timeline.duration;
        eventIndex.current = 0;
        setFrame(initialFrame);
      }
      let index = eventIndex.current;
      while (index + 1 < timeline.events.length && timeline.events[index + 1].at <= elapsed.current) index++;
      if (index !== eventIndex.current) {
        eventIndex.current = index;
        setFrame(timeline.events[index].frame);
      }
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [running, timeline]);

  useEffect(() => {
    const talk = talkRef.current;
    if (!talk || !animated) return;
    // Only the phone scrolls; never move the containing page.
    talk.scrollTop = frame.shown === 0 ? 0 : talk.scrollHeight;
  }, [frame.shown, frame.typing, animated]);

  useEffect(() => {
    const field = fieldRef.current;
    if (field) field.scrollLeft = animated && frame.writing ? field.scrollWidth : 0;
  }, [frame.draft, frame.writing, animated]);

  const avatar = <span className="line-demo__avatar"><img src={deepFitLogo} alt="" width="120" height="80" /></span>;
  const shown = animated ? frame.shown : conversation.length;
  return (
    <div className={`line-demo${animated ? " is-animated" : ""}${running ? " is-running" : ""}`}>
      <p className="sr-only">{t("LINEでのやり取りの例。友だち追加をすると、あいさつのメッセージが届きます。「体験希望」と送ると、スタッフが希望の日時をうかがい、予約が決まります。")}</p>
      <div className="line-demo__phone" ref={phoneRef} aria-hidden="true">
        <div className="line-demo__screen">
          <div className="line-demo__status"><span>{animated ? frame.clock : "19:38"}</span><span className="line-demo__battery" /></div>
          <div className="line-demo__header"><span className="line-demo__back" /><b>{t("DEEP.FIT JR尼崎店")}</b><span className="line-demo__menu" /></div>
          <div className="line-demo__talk" ref={talkRef}>
            <div className="line-demo__date">{t("今日")}</div>
            {conversation.slice(0, shown).map((message, index) => (
              message.from === "staff" ? (
                <div className="line-demo__row line-demo__staff" key={index}>
                  {avatar}
                  <div className="line-demo__stack">
                    <span className="line-demo__name">{t("DEEP.FIT JR尼崎店")}</span>
                    <div className="line-demo__line">
                      <div className="line-demo__bubble line-demo__in">{message.lines.map(line => <p key={line}>{t(line)}</p>)}</div>
                      <span className="line-demo__meta">{message.time}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="line-demo__row line-demo__user" key={index}>
                  <span className="line-demo__meta"><span className="line-demo__read" style={{ visibility: !animated || frame.read > index ? "visible" : "hidden" }}>{t("既読")}</span>{message.time}</span>
                  <div className="line-demo__bubble line-demo__out">{t(message.lines[0])}</div>
                </div>
              )
            ))}
            {animated && frame.typing && <div className="line-demo__row line-demo__typing">{avatar}<div className="line-demo__bubble line-demo__in"><i /><i /><i /></div></div>}
          </div>
          <div className="line-demo__input">
            <span className="line-demo__plus" />
            <span ref={fieldRef} className={`line-demo__field${animated && frame.writing ? " is-writing" : ""}`}><span>{animated && frame.writing ? frame.draft : t("メッセージを入力...")}</span></span>
            <span className={`line-demo__send${frame.draft ? " is-ready" : ""}${frame.sent ? " is-tapped" : ""}`} />
          </div>
          {animated && <div className={`line-demo__friend${frame.friend === "gone" ? " is-gone" : ""}`}>
            {avatar}<b>{t("DEEP.FIT JR尼崎店")}</b>
            <span className={`line-demo__add${frame.friend === "tapped" ? " is-tapped" : ""}${frame.friend === "added" || frame.friend === "gone" ? " is-added" : ""}`}>
              {t(frame.friend === "initial" || frame.friend === "tapped" ? "友だち追加" : "追加しました")}
            </span>
          </div>}
        </div>
      </div>
      <div className="line-demo__caption">
        <span>{t("やり取りのイメージです")}</span>
        {animated && <button className="line-demo__toggle" type="button" onClick={() => setPaused(value => !value)}>{t(paused ? "動きを再開する" : "動きを止める")}</button>}
      </div>
    </div>
  );
}
