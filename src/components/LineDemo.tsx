import { useEffect, useMemo, useRef, useState } from "react";
import { useLang, useT } from "@/lib/i18n";

const deepFitLogo = "/images/deepfit-logo-asset.webp";

type Translate = (text: string) => string;
type Message = { time: string } & (
  | { from: "staff" | "user"; kind: "text"; lines: string[] }
  | { from: "staff"; kind: "flex" }
  | { from: "user"; kind: "template" }
);
const conversation: Message[] = [
  { from: "staff", kind: "text", time: "19:30", lines: ["友だち追加ありがとうございます！\nDEEP.FIT kickboxing（JR尼崎店）です。\n体験をご希望の方は、下のメニューの「体験希望は ここをタップ」を押してください😊"] },
  { from: "user", kind: "text", time: "19:31", lines: ["体験希望"] },
  { from: "staff", kind: "flex", time: "19:31" },
  { from: "user", kind: "template", time: "19:33" },
  { from: "staff", kind: "text", time: "19:36", lines: ["ご連絡ありがとうございます😊", "第一希望の水曜19:00〜でご予約承りました🎉 体験は無料です！", "当日は動きやすい服装とお飲み物だけでOKです👟💧\nお待ちしています🥊"] },
];

const dateTemplate = "【第一希望】\n日にち：\n時間：\n\n【第二希望】\n日にち：\n時間：";
const dateAnswers = ["水曜日", "19:00〜", "土曜日", "11:00〜"];
const answerLines = [1, 2, 5, 6];
function makeDraft(t: Translate, answers: string[], active = 0) {
  const lines = t(dateTemplate).split("\n");
  answerLines.forEach((line, index) => { lines[line] += answers[index] ?? ""; });
  const line = answerLines[active];
  return { draft: lines.join("\n"), caret: lines.slice(0, line).join("\n").length + 1 + lines[line].length };
}
function graphemes(text: string) {
  return typeof Intl.Segmenter === "function"
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), part => part.segment)
    : Array.from(text);
}

type Frame = {
  shown: number;
  read: number;
  typing: boolean;
  mode: "menu" | "keyboard";
  pressed: "menu" | "flex" | "send" | null;
  draft: string;
  caret: number;
  friend: "initial" | "tapped" | "added" | "gone";
  clock: string;
};
const initialFrame: Frame = {
  shown: 0, read: 0, typing: false, mode: "menu", pressed: null, draft: "", caret: 0,
  friend: "initial", clock: "19:30",
};

// All delays, taps and graphemes use active milliseconds, so pausing preserves them.
function makeTimeline(t: Translate) {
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
  next(900, { shown: 1 });
  next(1600, { pressed: "menu" });
  next(250, { pressed: null, shown: 2, clock: conversation[1].time });
  next(400, { read: 2 });
  next(400, { shown: 3, clock: conversation[2].time });
  next(1600, { pressed: "flex" });
  const answers = ["", "", "", ""];
  next(250, { pressed: null, mode: "keyboard", ...makeDraft(t, answers) });
  dateAnswers.forEach((answer, index) => {
    next(350, makeDraft(t, answers, index));
    graphemes(t(answer)).forEach(letter => {
      answers[index] += letter;
      next(130, makeDraft(t, answers, index));
    });
  });
  next(450, { pressed: "send" });
  next(160, { pressed: null, shown: 4, mode: "menu", draft: "", clock: conversation[3].time });
  next(400, { read: 4 });
  next(400, { typing: true });
  next(1500, { typing: false, shown: 5, clock: conversation[4].time });
  return { events, duration: at + 4500 };
}

function RichMenu({ t, pressed }: { t: Translate; pressed: boolean }) {
  return <div className="line-demo__bottom">
    <div className="line-demo__rich-menu">
      <div className={`line-demo__trial-tile${pressed ? " is-tapped" : ""}`}>
        <small>{t("はじめての方へ")}</small><b>{t("体験希望は")}</b><strong>{t("ここをタップ")}</strong>
      </div>
      <div className="line-demo__tile">
        <span className="line-demo__tile-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 4h14v12H9l-4 4V4Z" /><path d="M8 8h8M8 12h6" /></svg></span>
        <b>{t("質問・相談する")}</b><small>{t("文字を入力できます")}</small>
      </div>
      <div className="line-demo__tile">
        <span className="line-demo__tile-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 4 6 8 6-8M12 12v9M6 12h12M6 16h12" /></svg></span>
        <b>{t("料金を見る")}</b><small>{t("ホームページへ")}</small>
      </div>
      <div className="line-demo__tile">
        <span className="line-demo__tile-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" /></svg></span>
        <b>{t("口コミを見る")}</b><small>{t("Googleへ")}</small>
      </div>
    </div>
    <div className="line-demo__menu-bar"><span className="line-demo__keyboard-icon"><svg viewBox="0 0 24 18" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="1" width="22" height="16" rx="2" /><path d="M4 5h2m2 0h2m2 0h2m2 0h2m2 0h1M4 9h2m2 0h2m2 0h2m2 0h2m2 0h1M6 13h12" /></svg></span><span>{t("メニュー ▾")}</span></div>
  </div>;
}

function FlexCard({ t, pressed }: { t: Translate; pressed: boolean }) {
  return <div className="line-demo__flex">
    <b>{t("体験のご希望ありがとうございます😊")}</b>
    <p>{t("下のボタンを押して、ご希望の日時を2つ教えてください！")}</p>
    <p className="line-demo__flex-help">{t("ボタンで入力画面が開かないときは、左下の⌨️マークを押すと入力できます。")}</p>
    <hr />
    <p className="line-demo__flex-note">{t("※このメッセージは自動返信です。\nここからは自動ではなく、スタッフが確認してこのトークでご連絡いたします☺️")}</p>
    <span className={`line-demo__flex-button${pressed ? " is-tapped" : ""}`}>{t("日時を入力する")}</span>
  </div>;
}

export default function LineDemo() {
  const t = useT();
  const { lang } = useLang();
  const phoneRef = useRef<HTMLDivElement>(null);
  const talkRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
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
  }, [frame.shown, frame.typing, frame.mode, frame.draft, animated]);

  useEffect(() => {
    const field = fieldRef.current;
    const caret = caretRef.current;
    if (field && caret) {
      // Keep the active insertion point in view without scrolling the page.
      field.scrollTop = Math.max(0, caret.offsetTop - field.clientHeight + 30);
    }
  }, [frame.draft, frame.caret, frame.mode]);

  const avatar = <span className="line-demo__avatar"><img src={deepFitLogo} alt="" width="120" height="80" /></span>;
  const shown = animated ? frame.shown : conversation.length;
  const keyboard = animated && frame.mode === "keyboard";
  const filledTemplate = makeDraft(t, dateAnswers.map(t), 3).draft;
  return (
    <div lang={lang} className={`line-demo${animated ? " is-animated" : ""}${running ? " is-running" : ""}`}>
      <p className="sr-only">{t("LINEでのやり取りの例。友だち追加後、下のメニューの「体験希望」をタップすると、日時を入力するボタンが届きます。第一希望と第二希望の日時を送ると、スタッフが確認して予約が決まります。")}</p>
      <div className="line-demo__phone" ref={phoneRef} aria-hidden="true">
        <div className="line-demo__screen">
          <div className="line-demo__status"><span>{animated ? frame.clock : conversation[conversation.length - 1].time}</span><span className="line-demo__battery" /></div>
          <div className="line-demo__header">
            <span className="line-demo__back" />
            <div className="line-demo__account"><div className="line-demo__account-name"><span className="line-demo__verified"><svg viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="2"><path d="m4 8 3 3 5-6" /></svg></span><b>DEEP.FIT kickboxing</b></div><small>{t("担当者が返信します")}</small></div>
            <span className="line-demo__menu" />
          </div>
          <div className="line-demo__talk" ref={talkRef}>
            <div className="line-demo__date">{t("今日")}</div>
            {conversation.slice(0, shown).map((message, index) => (
              message.from === "staff" ? (
                <div className={`line-demo__row line-demo__staff${message.kind === "flex" ? " line-demo__staff--flex" : ""}`} key={index}>
                  {avatar}
                  <div className="line-demo__stack">
                    <span className="line-demo__name">DEEP.FIT kickboxing</span>
                    <div className="line-demo__line">
                      {message.kind === "flex"
                        ? <FlexCard t={t} pressed={animated && frame.pressed === "flex"} />
                        : <div className="line-demo__bubble line-demo__in">{message.lines.map(line => <p key={line}>{t(line)}</p>)}</div>}
                      <span className="line-demo__meta">{message.time}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="line-demo__row line-demo__user" key={index}>
                  <span className="line-demo__meta"><span className="line-demo__read" style={{ visibility: !animated || frame.read > index ? "visible" : "hidden" }}>{t("既読")}</span>{message.time}</span>
                  <div className="line-demo__bubble line-demo__out">{message.kind === "template" ? filledTemplate : t(message.lines[0])}</div>
                </div>
              )
            ))}
            {animated && frame.typing && <div className="line-demo__row line-demo__typing">{avatar}<div className="line-demo__bubble line-demo__in"><i /><i /><i /></div></div>}
          </div>
          {keyboard ? <div className="line-demo__input">
            <span className="line-demo__plus" />
            <div ref={fieldRef} className="line-demo__field">{frame.draft.slice(0, frame.caret)}<span ref={caretRef} className="line-demo__caret" />{frame.draft.slice(frame.caret)}</div>
            <span className={`line-demo__send${frame.draft ? " is-ready" : ""}${frame.pressed === "send" ? " is-tapped" : ""}`} />
          </div> : <RichMenu t={t} pressed={animated && frame.pressed === "menu"} />}
          {animated && <div className={`line-demo__friend${frame.friend === "gone" ? " is-gone" : ""}`}>
            {avatar}<b>DEEP.FIT kickboxing</b>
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
