import { useEffect, useRef } from "react";
import { useLang, useT } from "@/lib/i18n";
import "./LineDemo.css";

// -1 denotes the static presentation (reduced motion or no observer support).
export type LineDemoStep = -1 | 0 | 1 | 2;
type LineDemoProps = { onStepChange?: (step: LineDemoStep) => void };

export default function LineDemo({ onStepChange }: LineDemoProps = {}) {
  const { lang } = useLang();
  // A new language gets a fresh, isolated playback controller and translated DOM.
  return <LineDemoPlayer key={lang} onStepChange={onStepChange} />;
}

function LineDemoPlayer({ onStepChange }: LineDemoProps) {
  const t = useT();
  const { lang } = useLang();
  const rootRef = useRef<HTMLDivElement>(null);
  const stepCallback = useRef(onStepChange);
  useEffect(() => { stepCallback.current = onStepChange; }, [onStepChange]);

  useEffect(() => {
    const demo = rootRef.current!;
    const part = <T extends HTMLElement = HTMLElement>(name: string) =>
      demo.querySelector<T>(`.line-${name}`)!;
    const screen = part("screen"), talk = part("talk"), friend = part("friend");
    const add = part("add"), draft = part("draft"), submit = part("submit");
    const marker = part("tap"), now = part("now"), typingRow = part("typing");
    const toggle = part<HTMLButtonElement>("toggle");
    const rows = Array.from(demo.querySelectorAll<HTMLElement>(".line-row:not(.line-typing)"));
    const booking = part("booking");
    const values = Array.from(booking.querySelectorAll<HTMLElement>(".line-fill"), fill => fill.textContent ?? "");
    const keys = Array.from(demo.querySelectorAll<HTMLElement>(".line-kana-key"));
    const clock = part("status").firstElementChild!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const canObserve = "IntersectionObserver" in window;
    const stopped = Symbol("stopped");
    let run = 0, visible = false, paused = false, disposed = false;
    let pending: { timer: number; reject: (reason: unknown) => void } | undefined;
    let tapTarget: HTMLElement | undefined;
    const active = () => visible && !paused && !document.hidden && !disposed;
    const syncPlayback = () => {
      demo.classList.toggle("is-playing", active() && !reduce.matches);
      // Stop any in-flight internal smooth scroll when playback freezes.
      // On resuming, restore the latest message even if that scroll was cut short.
      if (active()) toBottom();
      else talk.scrollTo({ top: talk.scrollTop, behavior: "instant" });
    };
    const cancelWait = () => {
      run++;
      if (pending) {
        window.clearTimeout(pending.timer);
        pending.reject(stopped);
        pending = undefined;
      }
    };
    // Match the reference's active-time waits; elapsed story time freezes in all
    // three pause states. Only one cancellable timer exists at a time.
    const wait = async (ms: number, id: number) => {
      let left = ms;
      do {
        if (id !== run || disposed) throw stopped;
        const step = left > 0 ? Math.min(40, left) : 40;
        await new Promise<void>((resolve, reject) => {
          const wasActive = active();
          pending = { reject, timer: window.setTimeout(() => {
            pending = undefined;
            if (id !== run || disposed) { reject(stopped); return; }
            if (wasActive && active()) left -= step;
            resolve();
          }, step) };
        });
      } while (left > 0 || !active());
    };
    const toBottom = (smooth = false) => talk.scrollTo({
      top: talk.scrollHeight, behavior: smooth && active() ? "smooth" : "instant",
    });
    const setPanel = (name: string) => { screen.dataset.panel = name; toBottom(); };
    const show = (row: HTMLElement) => {
      row.classList.add("is-shown");
      toBottom(true);
      const time = row.querySelector(".line-meta");
      if (time) clock.textContent = time.lastChild?.textContent ?? "19:30";
    };
    const instruct = (text: string, step: LineDemoStep) => {
      now.textContent = t(text);
      stepCallback.current?.(step);
    };
    const positionTap = (target: HTMLElement, offset = 0) => {
      const box = screen.getBoundingClientRect(), rect = target.getBoundingClientRect();
      const spot = target === submit ? .5 : .74;
      marker.style.left = `${(rect.left + rect.width * spot - box.left) / box.width * 100}%`;
      marker.style.top = `${(rect.top + rect.height * spot - box.top) / box.height * 100 + offset}%`;
    };
    async function tap(target: HTMLElement, id: number) {
      tapTarget = target;
      toBottom(); positionTap(target, 9); marker.hidden = false;
      marker.classList.remove("is-visible", "is-pressing", "is-rippling");
      // Commit the starting position before the marker glides to its target.
      marker.getBoundingClientRect();
      marker.classList.add("is-visible"); positionTap(target);
      await wait(750, id);
      positionTap(target); marker.classList.add("is-pressing"); target.classList.add("is-tapped");
      await wait(260, id);
      marker.classList.remove("is-pressing"); marker.classList.add("is-rippling");
      await wait(380, id);
      target.classList.remove("is-tapped"); marker.classList.remove("is-visible", "is-rippling");
      await wait(140, id);
      marker.hidden = true; tapTarget = undefined;
    }
    function reset() {
      rows.concat(typingRow).forEach(row => row.classList.remove("is-shown", "is-read"));
      demo.querySelectorAll(".is-tapped, .is-pressed").forEach(el => el.classList.remove("is-tapped", "is-pressed"));
      friend.classList.remove("is-gone"); add.classList.remove("is-added");
      marker.hidden = true; marker.classList.remove("is-visible", "is-pressing", "is-rippling");
      tapTarget = undefined;
      draft.replaceChildren(); setPanel("menu"); clock.textContent = "19:30"; talk.scrollTop = 0;
      instruct("「友だち追加」を押す", 0);
    }
    async function enterDates(id: number) {
      // Sent bubble and typed draft share the exact same template and data-keys.
      const template = booking.cloneNode(true) as HTMLElement;
      template.className = "";
      const fills = Array.from(template.querySelectorAll<HTMLElement>(".line-fill"));
      fills.forEach(fill => { fill.textContent = ""; });
      draft.replaceChildren(...Array.from(template.childNodes));
      const caret = document.createElement("span"); caret.className = "line-caret";
      fills[0].append(caret); setPanel("keyboard"); await wait(650, id);
      for (let index = 0; index < fills.length; index++) {
        const fill = fills[index], keyNames = fill.dataset.keys!.split(",");
        fill.append(caret);
        for (const [letterIndex, letter] of Array.from(values[index]).entries()) {
          const key = keys.find(item => item.dataset.key === keyNames[letterIndex % keyNames.length]);
          key?.classList.add("is-pressed");
          caret.before(document.createTextNode(letter)); await wait(130, id);
          key?.classList.remove("is-pressed");
        }
        await wait(300, id);
      }
      await wait(650, id); await tap(submit, id); caret.remove();
      draft.replaceChildren(); show(rows[3]); setPanel("menu");
      await wait(650, id); rows[3].classList.add("is-read");
    }
    async function play(id: number) {
      for (;;) {
        reset();
        await wait(1300, id); await tap(add, id); add.classList.add("is-added");
        await wait(700, id); friend.classList.add("is-gone");
        await wait(550, id); instruct("「ここをタップ」を押す", 1); show(rows[0]);
        await wait(1600, id); await tap(part("rich-trial"), id); show(rows[1]);
        await wait(500, id); rows[1].classList.add("is-read");
        show(rows[2]); instruct("「日時を入力する」を押す", 2);
        await wait(2200, id); await tap(part("date-button"), id);
        instruct("希望の日時を2つ入れて送信", 2); await enterDates(id);
        instruct("スタッフの返事が来たら予約完了", 2);
        show(typingRow); await wait(1500, id); typingRow.classList.remove("is-shown");
        show(rows[4]); await wait(4500, id);
      }
    }
    function start() {
      cancelWait();
      const animate = canObserve && !reduce.matches;
      demo.classList.toggle("is-animated", animate); toggle.hidden = !animate;
      paused = false; demo.classList.remove("is-paused");
      toggle.textContent = t("動きを止める"); toggle.setAttribute("aria-pressed", "false");
      reset(); syncPlayback();
      if (!animate) { clock.textContent = "19:36"; stepCallback.current?.(-1); toBottom(); return; }
      void play(run).catch(error => { if (error !== stopped) console.error("LINE demo", error); });
    }
    const onToggle = () => {
      paused = !paused; demo.classList.toggle("is-paused", paused); syncPlayback();
      toggle.textContent = t(paused ? "動きを再開する" : "動きを止める");
      toggle.setAttribute("aria-pressed", String(paused));
    };
    toggle.addEventListener("click", onToggle);
    const observer = canObserve ? new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      visible = entry.isIntersecting && entry.intersectionRatio >= .35; syncPlayback();
    }, { threshold: [0, .35] }) : undefined;
    observer?.observe(part("phone"));
    const resize = "ResizeObserver" in window ? new ResizeObserver(() => {
      toBottom(); if (tapTarget && !marker.hidden) positionTap(tapTarget);
    }) : undefined;
    resize?.observe(talk);
    document.addEventListener("visibilitychange", syncPlayback);
    reduce.addEventListener("change", start);
    start();
    return () => {
      disposed = true; cancelWait();
      observer?.disconnect(); resize?.disconnect();
      toggle.removeEventListener("click", onToggle);
      document.removeEventListener("visibilitychange", syncPlayback);
      reduce.removeEventListener("change", start);
    };
    // Language is fixed for this keyed instance; effects own only animation DOM.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="line-sim" ref={rootRef} lang={lang}>
      <p className="sr-only">
        {t("LINEでのやり取りの例。友だち追加後、下のメニューの「体験希望」をタップすると、日時を入力するボタンが届きます。第一希望と第二希望の日時を送ると、スタッフが確認して予約が決まります。")}
      </p>
      <p className="line-now" aria-hidden="true">
        {t("「友だち追加」を押す")}
      </p>
      <div className="line-phone device" aria-hidden="true">
        <span className="device-button device-mute">
        </span>
        <span className="device-button device-volume-up">
        </span>
        <span className="device-button device-volume-down">
        </span>
        <span className="device-button device-power">
        </span>
        <div className="device-bezel">
          <div className="line-screen device-screen" data-panel="menu">
            <span className="device-island">
            </span>
            <div className="line-status device-status">
              <span>
                {"19:30"}
              </span>
              <svg className="device-signals" viewBox="0 0 68 16" fill="currentColor">
                <rect x="1" y="10" width="3" height="4" rx=".6" />
                <rect x="6" y="7" width="3" height="7" rx=".6" />
                <rect x="11" y="4" width="3" height="10" rx=".6" />
                <rect x="16" y="1" width="3" height="13" rx=".6" />
                <path d="M24 5a13 13 0 0 1 18 0l-2 2a10 10 0 0 0-14 0Zm4 4a7 7 0 0 1 10 0l-2 2a4 4 0 0 0-6 0Zm3 4 2-2 2 2-2 2Z" />
                <rect x="47" y="2" width="18" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="1" opacity=".55" />
                <rect x="49" y="4" width="14" height="8" rx="1.5" />
                <path d="M66 6v4c2 0 2-4 0-4Z" opacity=".6" />
              </svg>
            </div>
            <div className="line-header">
              <span className="line-back">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m14 4-8 8 8 8" />
                </svg>
                <span>
                  {"1"}
                </span>
              </span>
              <div className="line-heading">
                <b>
                  <svg className="line-shield" viewBox="0 0 20 22">
                    <path fill="#06C755" d="M10 0 19 4v7c0 5-5 9-9 11C6 20 1 16 1 11V4Z" />
                    <path fill="none" stroke="#FFF" strokeWidth="2.3" d="m6 10 3 3 5-6" />
                  </svg>
                  {"DEEP.FIT kickboxing"}
                </b>
                <small>
                  {t("担当者が返信します")}
                </small>
              </div>
              <span className="line-search">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="10" cy="10" r="7" />
                  <path d="M10 5v5l4 3m1 2 6 6" />
                </svg>
              </span>
              <span className="line-menu">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </span>
            </div>
            <div className="line-talk">
              <div className="line-date">
                {t("今日")}
              </div>
              <div className="line-row line-staff">
                <span className="line-avatar">
                  <img src="/images/deepfit-logo-asset.webp" width="1200" height="800" alt="" loading="lazy" decoding="async" />
                </span>
                <div className="line-stack">
                  <div className="line-line">
                    <p className="chat-bubble chat-in">
                      {t("友だち追加ありがとうございます！\nDEEP.FIT kickboxing（JR尼崎店）です。\n体験は、下のメニューからどうぞ。")}
                    </p>
                    <span className="line-meta">
                      {"19:30"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="line-row line-user">
                <span className="line-meta">
                  <span className="line-read">
                    {t("既読")}
                  </span>
                  {"19:31"}
                </span>
                <p className="chat-bubble chat-out ">
                  {t("体験希望")}
                </p>
              </div>
              <div className="line-row line-staff">
                <span className="line-avatar">
                  <img src="/images/deepfit-logo-asset.webp" width="1200" height="800" alt="" loading="lazy" decoding="async" />
                </span>
                <div className="line-stack">
                  <div className="line-line">
                    <div className="line-card">
                      <div className="line-card-copy">
                        <b>
                          {t("体験のご希望ありがとうございます😊")}
                        </b>
                        <p>
                          {t("下のボタンを押して、ご希望の日時を2つ教えてください！")}
                        </p>
                        <p className="line-card-help">
                          {t("ボタンで入力画面が開かないときは、左下の⌨️マークを押すと入力できます。")}
                        </p>
                        <hr />
                        <p className="line-card-note">
                          {t("※このメッセージは自動返信です。")}
                          <br />
                          {t("ここからは自動ではなく、スタッフが確認してこのトークでご連絡いたします☺️")}
                        </p>
                      </div>
                      <span className="line-date-button">
                        {t("日時を入力する")}
                      </span>
                    </div>
                    <span className="line-meta">
                      {"19:31"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="line-row line-user">
                <span className="line-meta">
                  <span className="line-read">
                    {t("既読")}
                  </span>
                  {"19:33"}
                </span>
                <p className="chat-bubble chat-out line-booking">
                  {t("【第一希望】")}{"\n"}{t("日にち：")}
                  <span className="line-fill" data-keys={lang === "en" ? "ABC" : "さ,や,あ"}>
                    {t("水曜日")}
                  </span>
                  {"\n"}{t("時間：")}
                  <span className="line-fill" data-keys="ABC">
                    {"19:00"}
                  </span>
                  {"\n\n"}{t("【第二希望】")}{"\n"}{t("日にち：")}
                  <span className="line-fill" data-keys={lang === "en" ? "ABC" : "た,や,あ"}>
                    {t("土曜日")}
                  </span>
                  {"\n"}{t("時間：")}
                  <span className="line-fill" data-keys="ABC">
                    {"11:00"}
                  </span>
                </p>
              </div>
              <div className="line-row line-staff">
                <span className="line-avatar">
                  <img src="/images/deepfit-logo-asset.webp" width="1200" height="800" alt="" loading="lazy" decoding="async" />
                </span>
                <div className="line-stack">
                  <div className="line-line">
                    <p className="chat-bubble chat-in">
                      {t("ご連絡ありがとうございます！\n水曜日の19:00でお取りしました😊\n動きやすい服装でお越しください。")}
                    </p>
                    <span className="line-meta">
                      {"19:36"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="line-row line-staff line-typing">
                <span className="line-avatar">
                  <img src="/images/deepfit-logo-asset.webp" width="1200" height="800" alt="" loading="lazy" decoding="async" />
                </span>
                <div className="chat-bubble chat-in">
                  <i>
                  </i>
                  <i>
                  </i>
                  <i>
                  </i>
                </div>
              </div>
            </div>
            <div className="line-bottom">
              <div className="line-rich-panel">
                <div className="line-rich-image">
                  <img src="/images/line-richmenu.png" width="1200" height="405" alt="" />
                  <span className="line-rich-trial">
                  </span>
                </div>
                <div className="line-bar">
                  <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="2" width="18" height="20" rx="3" />
                      <path d="M7 7h.1M12 7h.1M17 7h.1M7 11h.1M12 11h.1M17 11h.1M7 16h10" />
                    </svg>
                  </span>
                  <b>
                    {t("メニュー ▾")}
                  </b>
                </div>
              </div>
              <div className="line-compose-panel">
                <div className="line-compose">
                  <span className="line-compose-menu">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </span>
                  <span className="line-compose-chevron">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m14 4-8 8 8 8" />
                    </svg>
                  </span>
                  <div className="line-compose-field">
                    <div className="line-draft">
                    </div>
                    <span className="line-compose-face">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M8 9h.01M16 9h.01M8 14q4 5 8 0" />
                      </svg>
                    </span>
                  </div>
                  <span className="line-submit">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3 2.5 22 12 3 21.5l2.5-8L16 12 5.5 10.5Z" />
                    </svg>
                  </span>
                </div>
                <div className="line-keyboard">
                  <div className="line-kana-grid">
                    <span className="line-kana-key" data-key="→">
                      {"→"}
                    </span>
                    <span className="line-kana-key" data-key="あ">
                      {"あ"}
                    </span>
                    <span className="line-kana-key" data-key="か">
                      {"か"}
                    </span>
                    <span className="line-kana-key" data-key="さ">
                      {"さ"}
                    </span>
                    <span className="line-kana-key" data-key="⌫">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 5h12v14H9l-7-7Z" />
                        <path d="m12 9 6 6m0-6-6 6" />
                      </svg>
                    </span>
                    <span className="line-kana-key" data-key="↺">
                      {"↺"}
                    </span>
                    <span className="line-kana-key" data-key="た">
                      {"た"}
                    </span>
                    <span className="line-kana-key" data-key="な">
                      {"な"}
                    </span>
                    <span className="line-kana-key" data-key="は">
                      {"は"}
                    </span>
                    <span className="line-kana-key line-key-small" data-key="空白">
                      {"空白"}
                    </span>
                    <span className="line-kana-key line-key-small" data-key="ABC">
                      {"ABC"}
                    </span>
                    <span className="line-kana-key" data-key="ま">
                      {"ま"}
                    </span>
                    <span className="line-kana-key" data-key="や">
                      {"や"}
                    </span>
                    <span className="line-kana-key" data-key="ら">
                      {"ら"}
                    </span>
                    <span className="line-kana-key line-key-return" data-key="return">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 4v9H4m5-5-5 5 5 5" />
                      </svg>
                    </span>
                    <span className="line-kana-key" data-key="😀">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M8 9h.01M16 9h.01M8 14q4 5 8 0" />
                      </svg>
                    </span>
                    <span className="line-kana-key" data-key="^^">
                      {"^^"}
                    </span>
                    <span className="line-kana-key" data-key="わ">
                      {"わ"}
                    </span>
                    <span className="line-kana-key" data-key="punct">
                      {"、。?!"}
                    </span>
                  </div>
                  <div className="line-keyboard-foot">
                    <span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <ellipse cx="12" cy="12" rx="4.5" ry="10" />
                        <path d="M2 12h20M4 6h16M4 18h16" />
                      </svg>
                    </span>
                    <span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="9" y="2" width="6" height="13" rx="3" />
                        <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="line-friend">
              <span className="line-avatar">
                <img src="/images/deepfit-logo-asset.webp" width="1200" height="800" alt="" loading="lazy" decoding="async" />
              </span>
              <b>
                {"DEEP.FIT kickboxing"}
              </b>
              <span className="line-add">
                <span>
                  {t("友だち追加")}
                </span>
                <span>
                  {t("追加しました")}
                </span>
              </span>
            </div>
            <span className="line-tap" hidden>
            </span>
            <span className="device-home">
            </span>
          </div>
        </div>
      </div>
      <div className="line-caption">
        <span>
          {t("やり取りのイメージです")}
        </span>
        <button className="line-toggle" type="button" hidden>
          {t("動きを止める")}
        </button>
      </div>
    </div>
  );
}
