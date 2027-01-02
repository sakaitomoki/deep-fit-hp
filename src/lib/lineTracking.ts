import { useEffect } from "react";
import { gymConfig } from "./gymConfig";

// Google Analytics events for the LINE buttons. Tag Manager (index.html) has its own "LINEクリック" and "TELクリック"
// tags, but their triggers test the page URL instead of the click URL, so they never fire.
//   LINE予約画面          the booking dialog was shown
//   LINEを開く_<place>    the visitor left for LINE; <place> is where they first pressed a button
const MEASUREMENT_ID = "G-N6XJ0HFWW3";

const PLACES: [selector: string, place: string][] = [
  [".tk-mobile-bar", "下のバー"],
  [".menu-drawer", "メニュー"],
  [".plan-dialog", "プラン説明"],
  [".hero", "トップ"],
  [".how-sim", "予約の説明"],
  [".trial-slots", "日時選択"],
  [".campaign-sale, .campaign-offers", "キャンペーン"],
  [".app-story", "アプリ紹介"],
  [".classes", "クラス"],
  [".home-schedule", "時間割"],
  [".prices", "料金"],
  [".faq", "質問"],
  [".final-reserve", "ページ最後"],
];

function placeOf(link: Element) {
  return PLACES.find(([selector]) => link.closest(selector))?.[1] ?? "その他";
}

// Google's tag only accepts the `arguments` object, not an array.
function gtag(..._args: [command: "event", name: string, params: Record<string, string>]) {
  const w = window as Window & { dataLayer?: unknown[] };
  (w.dataLayer ??= []).push(arguments);
}

export function useLineTracking() {
  useEffect(() => {
    let lastPlace = "その他";
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
      if (!link || (link.href !== gymConfig.sns.line && !link.href.startsWith("https://line.me/R/oaMessage/"))) return;
      if (!link.closest(".line-dialog")) lastPlace = placeOf(link);
      // LineBookingDialog has run by now (it listens on document) and cancels the click when it opens.
      const name = event.defaultPrevented ? "LINE予約画面" : `LINEを開く_${lastPlace}`;
      gtag("event", name, { send_to: MEASUREMENT_ID, link_id: lastPlace });
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);
}
