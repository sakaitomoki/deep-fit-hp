import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLang, useT } from "@/lib/i18n";
import "./AppDemo.css";

const scenes = [
  ["混み具合", "何時に何人いるか、行く前にわかります。"],
  ["来訪連絡", "行く時間を選んで送るだけ。予約ではありません。"],
  ["取り消し", "予定が変わっても大丈夫。いつでも取り消せます。"],
  ["仲間", "仲良くなったあの人が来る時間もわかります。"],
  ["トレーナー", "今日いるトレーナーも、アプリで確認。"],
  ["イベント", "お知らせも参加の連絡も、全部アプリで完結。"],
] as const;

export default function AppDemo() {
  const { lang } = useLang();
  return <AppDemoPlayer key={lang} />;
}

function AppDemoPlayer() {
  const t = useT();
  const { lang } = useLang();
  const rootRef = useRef<HTMLDivElement>(null);
  const controller = useRef<{ select: (scene: number) => void; toggle: () => void } | null>(null);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const demo = rootRef.current!;
    const part = <T extends HTMLElement = HTMLElement>(name: string) => demo.querySelector<T>(`.app-${name}`)!;
    const all = (selector: string, root: ParentNode = demo) => Array.from(root.querySelectorAll<HTMLElement>(selector));
    const phone = part("phone"), screen = part("screen"), list = part("list");
    const hours = all(".app-hour").slice(0, 3), totals = [12, 6, 2];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 1024px)");
    const fine = window.matchMedia("(pointer: fine)");
    const canObserve = "IntersectionObserver" in window;
    const stopped = Symbol("stopped");
    let run = 0, scene = 0, visible = false, isPaused = false, disposed = false, restartOnResume = false;
    let pending: { timer: number; reject: (reason: unknown) => void } | undefined;
    let tapTarget: HTMLElement | undefined;
    const menuOpen = () => !!document.querySelector('[aria-controls="site-mobile-menu"][aria-expanded="true"]');
    const active = () => visible && !isPaused && !document.hidden && !menuOpen() && !disposed;
    const syncPlayback = () => demo.classList.toggle("is-playing", active() && !reduce.matches);
    const cancelWait = () => {
      run++;
      if (pending) { window.clearTimeout(pending.timer); pending.reject(stopped); pending = undefined; }
    };
    // Reference timings count visible, unpaused time only. One cancellable wait
    // also makes StrictMode cleanup interrupt a loop immediately.
    const wait = async (ms: number, id: number) => {
      let left = ms;
      do {
        if (disposed || id !== run) throw stopped;
        await new Promise<void>((resolve, reject) => {
          const wasActive = active();
          pending = { reject, timer: window.setTimeout(() => {
            pending = undefined;
            if (disposed || id !== run) { reject(stopped); return; }
            if (wasActive && active()) left -= 40;
            resolve();
          }, 40) };
        });
      } while (left > 0 || !active());
    };
    const pop = (element: HTMLElement) => { element.hidden = false; element.classList.add("app-pop"); };
    const count = (row: HTMLElement, value: number, total: number) => {
      row.querySelector(".app-count")!.textContent = String(value);
      (row.querySelector(".app-density") as HTMLElement).style.setProperty("--fill", String([.94, .55, .20][hours.indexOf(row)] * value / total));
      const names = all(".app-name:not(.app-you)", row);
      names.forEach((name, index) => { name.hidden = index >= value; if (index < value) name.classList.add("app-pop"); });
      const others = row.querySelector<HTMLElement>(".app-others");
      if (others) { others.hidden = value <= names.length; others.textContent = t("ほか{count}人").replace("{count}", String(Math.max(0, value - names.length))); }
    };
    const setYou = (shown: boolean) => {
      part("you").hidden = !shown;
      hours[2].querySelector(".app-count")!.textContent = shown ? "3" : "2";
      (hours[2].querySelector(".app-density") as HTMLElement).style.setProperty("--fill", shown ? ".30" : ".20");
    };
    const toast = (text: string) => { part("toast").textContent = t(text); pop(part("toast")); };
    const setTab = (plaza: boolean) => {
      part("today").hidden = plaza; part("plaza").hidden = !plaza;
      all(".app-tab").forEach((tab, i) => tab.classList.toggle("is-selected", i === (plaza ? 3 : 0)));
      part("header").firstElementChild!.textContent = t(plaza ? "ひろば" : "今日");
      part("header").lastElementChild!.textContent = t(plaza ? "会員のお知らせ" : "来訪のようす");
    };
    const scrollForScene = (index: number) => {
      if (index === 0 || index === 5) { list.style.setProperty("--list-y", "0"); return; }
      const target = index === 3 ? part("evening") : hours[2];
      let offset = 0;
      for (let node: HTMLElement | null = target; node && node !== list; node = node.offsetParent as HTMLElement | null) offset += node.offsetTop;
      const pt = screen.clientWidth / 320;
      const max = Math.max(0, (list.offsetHeight - part("scroll").clientHeight) / pt);
      list.style.setProperty("--list-y", String(-Math.min(max, Math.max(0, offset / pt - 18))));
    };
    function prepare(index: number, finished = false) {
      all(".app-pop", phone).forEach(el => el.classList.remove("app-pop"));
      ["sheet", "shade", "toast", "tap", "cancel", "trainer", "joined-person", "miki"].forEach(name => { part(name).hidden = true; });
      all(".is-pressed", phone).forEach(el => el.classList.remove("is-pressed"));
      part("tap").classList.remove("is-pressing"); tapTarget = undefined;
      part("friends").querySelector(".app-count")!.textContent = "1";
      (part("friends").querySelector(".app-density") as HTMLElement).style.setProperty("--fill", ".10");
      part("event-count").textContent = "8";
      part("now").classList.remove("is-chosen"); part("light").classList.remove("is-chosen");
      part("light").lastElementChild!.textContent = "OFF"; part("submit").classList.remove("is-ready");
      part("join").textContent = t("参加する"); part("join").classList.remove("is-joined");
      setTab(false);
      hours.forEach((row, i) => count(row, index === 0 && !finished ? 0 : totals[i], totals[i]));
      setYou(index === 2);
      if (index === 0 && !finished) {
        hours[2].querySelector(".app-count")!.textContent = "0";
        (hours[2].querySelector(".app-density") as HTMLElement).style.setProperty("--fill", "0");
      }
      scrollForScene(index);
      part("contact").hidden = index === 2 || index === 3 || index === 4;
      if (!finished) return;
      if (index === 1) { setYou(true); toast("連絡しました"); }
      if (index === 2) { setYou(false); toast("取り消しました"); }
      if (index === 3) {
        part("miki").hidden = false; part("friends").querySelector(".app-count")!.textContent = "2";
        (part("friends").querySelector(".app-density") as HTMLElement).style.setProperty("--fill", ".20");
      }
      if (index === 4) { part("trainer").hidden = false; scrollForScene(index); }
      if (index === 5) {
        setTab(true); part("join").textContent = t("✓ 参加予定"); part("join").classList.add("is-joined");
        part("joined-person").hidden = false; part("event-count").textContent = "9";
      }
      all(".app-pop", phone).forEach(el => el.classList.remove("app-pop"));
    }
    const positionTap = (target: HTMLElement) => {
      // Use untransformed screen points, including the translated list.
      let left = target.offsetWidth / 2, top = target.offsetHeight / 2;
      for (let node: HTMLElement | null = target; node && node !== screen; node = node.offsetParent as HTMLElement | null) {
        left += node.offsetLeft; top += node.offsetTop;
        if (node === list) top += new DOMMatrix(getComputedStyle(list).transform).m42;
      }
      part("tap").style.left = `${left}px`; part("tap").style.top = `${top}px`;
    };
    async function tap(target: HTMLElement, id: number) {
      await wait(120, id);
      const finger = part("tap"); tapTarget = target;
      if (!finger.style.left) { finger.style.left = `${screen.clientWidth * .7}px`; finger.style.top = `${screen.clientHeight * .7}px`; }
      finger.hidden = false; finger.getBoundingClientRect(); positionTap(target);
      await wait(160, id); finger.classList.add("is-pressing"); target.classList.add("is-pressed");
      await wait(80, id); finger.classList.remove("is-pressing"); target.classList.remove("is-pressed"); finger.hidden = true; tapTarget = undefined;
    }
    const actions = [
      async (id: number) => {
        await wait(160, id);
        for (let value = 1; value <= 12; value++) { await wait(80, id); hours.forEach((row, i) => count(row, Math.min(value, totals[i]), totals[i])); }
      },
      async (id: number) => {
        await wait(440, id); await tap(part("contact"), id); part("shade").hidden = false; pop(part("sheet"));
        await wait(1200, id); await tap(part("now"), id); part("now").classList.add("is-chosen"); part("submit").classList.add("is-ready");
        await wait(1100, id); await tap(part("light"), id); part("light").classList.add("is-chosen"); part("light").lastElementChild!.textContent = "ON";
        await wait(1100, id); await tap(part("submit"), id); part("sheet").hidden = true; part("shade").hidden = true; setYou(true); pop(part("you")); toast("連絡しました");
      },
      async (id: number) => {
        await wait(640, id); await tap(part("you"), id); pop(part("cancel"));
        await wait(1000, id); await tap(part("cancel"), id); part("cancel").hidden = true; setYou(false); toast("取り消しました");
      },
      async (id: number) => {
        await wait(500, id); pop(part("miki")); part("friends").querySelector(".app-count")!.textContent = "2";
        (part("friends").querySelector(".app-density") as HTMLElement).style.setProperty("--fill", ".20"); await wait(400, id);
      },
      async (id: number) => { await wait(400, id); pop(part("trainer")); scrollForScene(4); await wait(500, id); },
      async (id: number) => {
        await wait(200, id); await tap(all(".app-tab")[3], id); setTab(true);
        await wait(300, id); await tap(part("join"), id); part("join").textContent = t("✓ 参加予定"); part("join").classList.add("is-joined"); part("event-count").textContent = "9"; pop(part("joined-person"));
      },
    ];
    async function play(id: number) {
      // Keep the finished SSR screen until playback can actually begin.
      if (!active()) await wait(0, id);
      for (;;) {
        prepare(scene); await actions[scene](id);
        await wait(scene === 1 ? 2200 : scene === 2 ? 2640 : 2600, id);
        scene = (scene + 1) % scenes.length; setCurrent(scene);
      }
    }
    function start() {
      cancelWait(); restartOnResume = isPaused;
      const animate = canObserve && !reduce.matches;
      demo.classList.toggle("is-animated", animate); part("toggle").hidden = !animate; syncPlayback();
      if (!animate || isPaused) { prepare(scene, true); return; }
      if (!active()) prepare(scene, true);
      void play(run).catch(error => { if (error !== stopped) console.error("App demo", error); });
    }
    controller.current = {
      select: index => { scene = index; setCurrent(index); start(); },
      toggle: () => {
        isPaused = !isPaused; setPaused(isPaused); demo.classList.toggle("is-paused", isPaused); syncPlayback();
        if (!isPaused && restartOnResume) start();
      },
    };
    const observer = canObserve ? new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1]; visible = entry.isIntersecting && entry.intersectionRatio >= .35; syncPlayback();
    }, { threshold: [0, .35] }) : undefined;
    observer?.observe(phone);
    const menus = new MutationObserver(syncPlayback);
    document.querySelectorAll('[aria-controls="site-mobile-menu"]').forEach(el => menus.observe(el, { attributes: true, attributeFilter: ["aria-expanded"] }));
    const resize = () => { scrollForScene(scene); if (tapTarget) positionTap(tapTarget); };
    const sizeObserver = "ResizeObserver" in window ? new ResizeObserver(resize) : undefined;
    sizeObserver?.observe(screen);
    const resetTilt = () => { phone.style.removeProperty("--device-ry"); phone.style.removeProperty("--device-rx"); };
    const tilt = (event: PointerEvent) => {
      if (!desktop.matches || !fine.matches || reduce.matches) return;
      const rect = phone.getBoundingClientRect();
      phone.style.setProperty("--device-ry", `${-7 + ((event.clientX - rect.left) / rect.width - .5) * 4}deg`);
      phone.style.setProperty("--device-rx", `${2 - ((event.clientY - rect.top) / rect.height - .5) * 3}deg`);
    };
    const onMotionChange = () => { resetTilt(); start(); };
    phone.addEventListener("pointermove", tilt); phone.addEventListener("pointerleave", resetTilt);
    desktop.addEventListener("change", resetTilt); fine.addEventListener("change", resetTilt);
    document.addEventListener("visibilitychange", syncPlayback); window.addEventListener("resize", resize, { passive: true });
    reduce.addEventListener("change", onMotionChange);
    start(); part("picks").hidden = false; demo.classList.add("is-ready");
    return () => {
      disposed = true; cancelWait(); controller.current = null;
      observer?.disconnect(); menus.disconnect(); sizeObserver?.disconnect();
      phone.removeEventListener("pointermove", tilt); phone.removeEventListener("pointerleave", resetTilt);
      desktop.removeEventListener("change", resetTilt); fine.removeEventListener("change", resetTilt);
      document.removeEventListener("visibilitychange", syncPlayback); window.removeEventListener("resize", resize);
      reduce.removeEventListener("change", onMotionChange);
    };
    // A keyed language instance owns its translated phone DOM for its lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div className="app-sim" ref={rootRef} lang={lang}>
    <ol className="app-scenes">{scenes.map(([title, text], i) => <li key={title} className={i === current ? "is-current" : ""}><h3>{t(title)}</h3><p>{t(text)}</p></li>)}</ol>
    <div className="app-device">
      <div className="app-phone device" aria-hidden="true">
        <span className="device-button device-mute">
        </span>
        <span className="device-button device-volume-up">
        </span>
        <span className="device-button device-volume-down">
        </span>
        <span className="device-button device-power">
        </span>
        <div className="device-bezel">
          <div className="app-screen device-screen">
            <span className="device-island">
            </span>
            <div className="app-status device-status">
              <span>12:00</span>
              <svg className="device-signals" viewBox="0 0 68 16" fill="currentColor">
                <rect x="1" y="10" width="3" height="4" rx=".6"/>
                <rect x="6" y="7" width="3" height="7" rx=".6"/>
                <rect x="11" y="4" width="3" height="10" rx=".6"/>
                <rect x="16" y="1" width="3" height="13" rx=".6"/>
                <path d="M24 5a13 13 0 0 1 18 0l-2 2a10 10 0 0 0-14 0Zm4 4a7 7 0 0 1 10 0l-2 2a4 4 0 0 0-6 0Zm3 4 2-2 2 2-2 2Z"/>
                <rect x="47" y="2" width="18" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="1" opacity=".55"/>
                <rect x="49" y="4" width="14" height="8" rx="1.5"/>
                <path d="M66 6v4c2 0 2-4 0-4Z" opacity=".6"/>
              </svg>
            </div>
            <div className="app-header">
              <b>{t("今日")}</b>
              <span>{t("来訪のようす")}</span>
            </div>
            <div className="app-content">
              <div className="app-today">
                <div className="app-trainer" hidden>
                  <b>{t("今日のトレーナー")}</b>
                  <div>
                    <span className="app-portrait">
                      <img src="/images/instructor-sakai.webp" width="803" height="1698" alt="" loading="lazy" decoding="async" />
                    </span>
                    <span>
                      <strong>{t("坂井 友貴")}</strong>
                      <span>{t("代表 / ヘッドトレーナー")}</span>
                    </span>
                    <em>
                      <i>
                      </i>{t("在館中")}</em>
                  </div>
                </div>
                <div className="app-scroll">
                  <div className="app-list">
                    <div className="app-class-group">
                      <div className="app-class">
                        <div>
                          <svg className="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="5" width="18" height="16" rx="3"/>
                            <path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2"/>
                          </svg>
                          <span>{t("クラス　10:00〜13:30")}</span>
                        </div>
                        <strong>{t("フィットネス")}</strong>
                        <em>{t("開催中")}</em>
                      </div>
                      <div className="app-hours">
                        <div className="app-hour app-busy app-past">
                          <span className="app-density" style={{ "--fill": .94 } as CSSProperties}>
                          </span>
                          <div className="app-hour-label">
                            <b>{t("10時")}</b>
                            <div>
                              <strong>
                                <span className="app-count">12</span>
                                <small>{t("人")}</small>
                              </strong>
                              <b>{t("混雑")}</b>
                            </div>
                          </div>
                          <div className="app-names">
                            <span className="app-name ">
                              <i>
                                <svg viewBox="0 0 24 24">
                                  <path fill="#6A9EDE" d="M12 7C5-3 0 10 7 12c-10 5 1 14 5 6 5 9 15-2 6-6C27 7 16-2 12 7Z"/>
                                  <circle cx="12" cy="12" r="3.5" fill="#F9D56B"/>
                                </svg>
                              </i>{t("ゆうこ")}</span>
                            <span className="app-name ">
                              <i>{t("け")}</i>{t("けんた")}</span>
                            <span className="app-name ">
                              <i>
                                <svg viewBox="0 0 24 24">
                                  <path d="m4 9 1-6 6 4h3l5-4 1 7c5 13-21 14-16-1" fill="#DDB07B"/>
                                  <path d="M8 12h1m6 0h1m-5 4h2" stroke="#6B482F" strokeWidth="2" strokeLinecap="round"/>
                                  <path d="m3 14 4 1m10 0 4-1" stroke="#6B482F"/>
                                </svg>
                              </i>{t("まさみ")}</span>
                            <span className="app-name ">
                              <i>{t("り")}</i>{t("りえ")}</span>
                            <span className="app-name ">
                              <i>
                                <svg viewBox="0 0 24 24">
                                  <path d="m3 14 4-8 5 5 7 3c4 1 3 6 0 6H4c-3 0-3-4-1-6" fill="#82A7A5"/>
                                  <path d="M3 18h18M9 11l3-2m0 5 3-2" stroke="#FFF" strokeWidth="2"/>
                                </svg>
                              </i>{t("そら")}</span>
                            <span className="app-name ">
                              <i>{t("は")}</i>{t("はるみ")}</span>
                            <span className="app-others">{t("ほか6人")}</span>
                          </div>
                        </div>
                        <div className="app-hour app-normal app-past">
                          <span className="app-density" style={{ "--fill": .55 } as CSSProperties}>
                          </span>
                          <div className="app-hour-label">
                            <b>{t("11時")}</b>
                            <div>
                              <strong>
                                <span className="app-count">6</span>
                                <small>{t("人")}</small>
                              </strong>
                              <b>{t("ふつう")}</b>
                            </div>
                          </div>
                          <div className="app-names">
                            <span className="app-name ">
                              <i>
                                <svg viewBox="0 0 24 24">
                                  <path d="m3 14 4-8 5 5 7 3c4 1 3 6 0 6H4c-3 0-3-4-1-6" fill="#82A7A5"/>
                                  <path d="M3 18h18M9 11l3-2m0 5 3-2" stroke="#FFF" strokeWidth="2"/>
                                </svg>
                              </i>{t("たくや")}</span>
                            <span className="app-name ">
                              <i>{t("さ")}</i>{t("さおり")}</span>
                            <span className="app-name ">
                              <i>
                                <svg viewBox="0 0 24 24">
                                  <path fill="#6A9EDE" d="M12 7C5-3 0 10 7 12c-10 5 1 14 5 6 5 9 15-2 6-6C27 7 16-2 12 7Z"/>
                                  <circle cx="12" cy="12" r="3.5" fill="#F9D56B"/>
                                </svg>
                              </i>{t("まい")}</span>
                            <span className="app-others">{t("ほか3人")}</span>
                          </div>
                        </div>
                        <div className="app-hour app-quiet">
                          <span className="app-density" style={{ "--fill": .20 } as CSSProperties}>
                          </span>
                          <div className="app-hour-label">
                            <b>{t("12時")}</b>
                            <div>
                              <strong>
                                <span className="app-count">2</span>
                                <small>{t("人")}</small>
                              </strong>
                              <b>{t("空いてます")}</b>
                            </div>
                          </div>
                          <div className="app-names">
                            <span className="app-name ">
                              <i>
                                <svg viewBox="0 0 24 24">
                                  <path d="m4 9 1-6 6 4h3l5-4 1 7c5 13-21 14-16-1" fill="#DDB07B"/>
                                  <path d="M8 12h1m6 0h1m-5 4h2" stroke="#6B482F" strokeWidth="2" strokeLinecap="round"/>
                                  <path d="m3 14 4 1m10 0 4-1" stroke="#6B482F"/>
                                </svg>
                              </i>{t("なお")}</span>
                            <span className="app-name ">
                              <i>{t("あ")}</i>{t("あきら")}</span>
                            <span className="app-name app-you" hidden>
                              <i>{t("あ")}</i>{t("あなた")}<em>{t("軽め")}</em>
                            </span>
                          </div>
                          <span className="app-cancel" hidden>{t("取り消す")}</span>
                        </div>
                        <div className="app-hour app-later app-low">
                          <span className="app-density" style={{ "--fill": .30 } as CSSProperties}>
                          </span>
                          <div className="app-hour-label">
                            <b>{t("13時")}</b>
                            <div>
                              <strong>
                                <span className="app-count">3</span>
                                <small>{t("人")}</small>
                              </strong>
                              <b>{t("空いてます")}</b>
                            </div>
                          </div>
                          <div className="app-names">
                            <span className="app-name">
                              <i>
                                <svg viewBox="0 0 24 24">
                                  <path d="m3 14 4-8 5 5 7 3c4 1 3 6 0 6H4c-3 0-3-4-1-6" fill="#82A7A5"/>
                                  <path d="M3 18h18M9 11l3-2m0 5 3-2" stroke="#FFF" strokeWidth="2"/>
                                </svg>
                              </i>{t("ともみ")}</span>
                            <span className="app-name">
                              <i>{t("か")}</i>{t("かな")}</span>
                            <span className="app-name">
                              <i>{t("し")}</i>{t("しょう")}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="app-list-gap">
                    </div>
                    <div className="app-class-group app-evening">
                      <div className="app-class">
                        <div>
                          <svg className="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="5" width="18" height="16" rx="3"/>
                            <path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2"/>
                          </svg>
                          <span>{t("クラス　17:00〜22:00")}</span>
                        </div>
                        <strong>{t("フィットネス")}</strong>
                      </div>
                      <div className="app-hours">
                        <div className="app-hour app-friends">
                          <span className="app-density" style={{ "--fill": .10 } as CSSProperties}>
                          </span>
                          <div className="app-hour-label">
                            <b>{t("17時")}</b>
                            <div>
                              <strong>
                                <span className="app-count">1</span>
                                <small>{t("人")}</small>
                              </strong>
                              <b>{t("空いてます")}</b>
                            </div>
                          </div>
                          <div className="app-names">
                            <span className="app-name ">
                              <i>{t("な")}</i>{t("なお")}</span>
                            <span className="app-name app-miki" hidden>
                              <i>
                                <svg viewBox="0 0 24 24">
                                  <path fill="#6A9EDE" d="M12 7C5-3 0 10 7 12c-10 5 1 14 5 6 5 9 15-2 6-6C27 7 16-2 12 7Z"/>
                                  <circle cx="12" cy="12" r="3.5" fill="#F9D56B"/>
                                </svg>
                              </i>{t("みき")}<em>{t("一緒に")}</em>
                            </span>
                          </div>
                        </div>
                        <div className="app-hour app-later app-normal">
                          <span className="app-density" style={{ "--fill": .50 } as CSSProperties}>
                          </span>
                          <div className="app-hour-label">
                            <b>{t("18時")}</b>
                            <div>
                              <strong>
                                <span className="app-count">5</span>
                                <small>{t("人")}</small>
                              </strong>
                              <b>{t("ふつう")}</b>
                            </div>
                          </div>
                          <div className="app-names">
                            <span className="app-name">
                              <i>
                                <svg viewBox="0 0 24 24">
                                  <path d="m4 9 1-6 6 4h3l5-4 1 7c5 13-21 14-16-1" fill="#DDB07B"/>
                                  <path d="M8 12h1m6 0h1m-5 4h2" stroke="#6B482F" strokeWidth="2" strokeLinecap="round"/>
                                  <path d="m3 14 4 1m10 0 4-1" stroke="#6B482F"/>
                                </svg>
                              </i>{t("りく")}</span>
                            <span className="app-name">
                              <i>{t("ゆ")}</i>{t("ゆい")}</span>
                            <span className="app-name">
                              <i>
                                <svg viewBox="0 0 24 24">
                                  <path d="m3 14 4-8 5 5 7 3c4 1 3 6 0 6H4c-3 0-3-4-1-6" fill="#82A7A5"/>
                                  <path d="M3 18h18M9 11l3-2m0 5 3-2" stroke="#FFF" strokeWidth="2"/>
                                </svg>
                              </i>{t("だいき")}</span>
                            <span className="app-others">{t("ほか2人")}</span>
                          </div>
                        </div>
                        <div className="app-hour app-later app-normal">
                          <span className="app-density" style={{ "--fill": .70 } as CSSProperties}>
                          </span>
                          <div className="app-hour-label">
                            <b>{t("19時")}</b>
                            <div>
                              <strong>
                                <span className="app-count">8</span>
                                <small>{t("人")}</small>
                              </strong>
                              <b>{t("ふつう")}</b>
                            </div>
                          </div>
                          <div className="app-names">
                            <span className="app-name">
                              <i>
                                <svg viewBox="0 0 24 24">
                                  <path fill="#6A9EDE" d="M12 7C5-3 0 10 7 12c-10 5 1 14 5 6 5 9 15-2 6-6C27 7 16-2 12 7Z"/>
                                  <circle cx="12" cy="12" r="3.5" fill="#F9D56B"/>
                                </svg>
                              </i>{t("まお")}</span>
                            <span className="app-name">
                              <i>{t("こ")}</i>{t("こうた")}</span>
                            <span className="app-name">
                              <i>{t("さ")}</i>{t("さき")}</span>
                            <span className="app-name">
                              <i>
                                <svg viewBox="0 0 24 24">
                                  <path d="m4 9 1-6 6 4h3l5-4 1 7c5 13-21 14-16-1" fill="#DDB07B"/>
                                  <path d="M8 12h1m6 0h1m-5 4h2" stroke="#6B482F" strokeWidth="2" strokeLinecap="round"/>
                                  <path d="m3 14 4 1m10 0 4-1" stroke="#6B482F"/>
                                </svg>
                              </i>{t("れん")}</span>
                            <span className="app-others">{t("ほか4人")}</span>
                          </div>
                        </div>
                        <div className="app-hour app-later app-low">
                          <span className="app-density" style={{ "--fill": .30 } as CSSProperties}>
                          </span>
                          <div className="app-hour-label">
                            <b>{t("20時")}</b>
                            <div>
                              <strong>
                                <span className="app-count">3</span>
                                <small>{t("人")}</small>
                              </strong>
                              <b>{t("空いてます")}</b>
                            </div>
                          </div>
                          <div className="app-names">
                            <span className="app-name">
                              <i>{t("え")}</i>{t("えみ")}</span>
                            <span className="app-name">
                              <i>
                                <svg viewBox="0 0 24 24">
                                  <path d="m3 14 4-8 5 5 7 3c4 1 3 6 0 6H4c-3 0-3-4-1-6" fill="#82A7A5"/>
                                  <path d="M3 18h18M9 11l3-2m0 5 3-2" stroke="#FFF" strokeWidth="2"/>
                                </svg>
                              </i>{t("つばさ")}</span>
                            <span className="app-others">{t("ほか1人")}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <span className="app-contact">
                  <svg className="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 13V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7c0 5-3 7-6 7-3 0-5-2-7-5l-3-4c-1-2 1-3 2-2l2 2Z"/>
                  </svg>{t("来訪連絡")}</span>
              </div>
              <div className="app-plaza" hidden>
                <div className="app-event">
                  <div className="app-event-art">
                    <img src="/images/class-fitness-kick.webp" width="900" height="1273" alt="" loading="lazy" decoding="async" />
                  </div>
                  <div className="app-event-body">
                    <b>{t("会員イベント")}</b>
                    <p>{t("参加する人")}</p>
                    <div className="app-participants">
                      <i>{t("ゆ")}</i>
                      <i>{t("け")}</i>
                      <i>{t("み")}</i>
                      <i>{t("な")}</i>
                      <i className="app-joined-person" hidden>{t("あ")}</i>
                      <span>
                        <b className="app-event-count">8</b>{t("人")}</span>
                    </div>
                    <span className="app-join">{t("参加する")}</span>
                  </div>
                </div>
                <div className="app-next-card">
                  <b>{t("お知らせ")}</b>
                  <p>{t("木曜・祝日は、フリー開放があります。")}</p>
                  <p>{t("フリータイムも活用してください。")}</p>
                </div>
              </div>
              <div className="app-shade" hidden>
              </div>
              <div className="app-sheet" hidden>
                <div className="app-sheet-title">
                  <b>{t("来訪連絡")}</b>
                  <span>{t("×")}</span>
                </div>
                <strong>{t("いつ行きますか？")}</strong>
                <div className="app-options">
                  <span className="app-now">{t("今から行く")}</span>
                  <span>{t("17時に行く")}</span>
                  <span>{t("時間を選ぶ")}</span>
                </div>
                <div className="app-arrival-note">{t("12:30ごろの来訪として記録され、混雑見込みにも反映されます")}</div>
                <strong>{t("ひとこと（任意）")}</strong>
                <div className="app-messages">
                  <span>{t("初心者です（5回以内）")}<b>OFF</b>
                  </span>
                  <span className="app-light">{t("今日は軽め")}<b>OFF</b>
                  </span>
                  <span>{t("誰か一緒に")}<b>OFF</b>
                  </span>
                </div>
                <span className="app-submit">{t("この内容で連絡する")}</span>
              </div>
              <span className="app-toast" hidden>
              </span>
            </div>
            <div className="app-tabs">
              <span className="app-tab is-selected">
                <svg className="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m3 11 9-8 9 8M6 9v12h12V9M10 21v-7h4v7"/>
                </svg>{t("今日")}</span>
              <span className="app-tab">
                <svg className="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 8v8m4-11v14m0-7h12m0-7v14m4-11v8"/>
                </svg>{t("記録")}</span>
              <span className="app-tab app-key">
                <svg className="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path fill="currentColor" stroke="none" fillRule="evenodd" d="M15.5 2a6.5 6.5 0 0 0-6.2 8.5L2 17.8V22h4.5v-2.3h2.3v-2.3h2.3l1.7-1.7A6.5 6.5 0 1 0 15.500 2Zm1.700 6.500a1.900 1.900 0 1 1 0-3.800 1.900 1.900 0 0 1 0 3.800Z"/>
                </svg>{t("入館キー")}</span>
              <span className="app-tab">
                <svg className="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 4h18v13H10l-6 4v-4H3ZM7 9h10M7 13h6"/>
                </svg>{t("ひろば")}</span>
              <span className="app-tab">
                <svg className="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="7" r="4"/>
                  <path d="M4 22v-4a8 8 0 0 1 16 0v4"/>
                </svg>{t("マイページ")}</span>
            </div>
            <span className="app-tap" hidden>
            </span>
            <span className="device-home">
            </span>
          </div>
        </div>
      </div>
      <p className="app-disclaimer">{t("画面はイメージ、会員名は架空です。")}</p>
    </div>
    <div className="app-controls">
      <div className="app-picks" role="group" aria-label={t("アプリの紹介場面")} hidden>{scenes.map(([title], i) => <button key={title} type="button" aria-pressed={current === i} onClick={() => controller.current?.select(i)}>{t(title)}</button>)}</div>
      <button className="app-toggle" type="button" hidden onClick={() => controller.current?.toggle()}>{t(paused ? "動きを再開する" : "動きを止める")}</button>
    </div>
  </div>;
}
