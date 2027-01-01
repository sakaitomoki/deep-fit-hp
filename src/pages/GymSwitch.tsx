import { useEffect, useRef } from "react";
import { CheckCircle2, Smartphone, Phone, MapPin } from "lucide-react";
import SEO from "@/components/SEO";
import { Heading, LineButton } from "@/components/home/ui";
import { seoConfig, gymConfig } from "@/lib/gymConfig";
import { taxIncluded, yen } from "@/lib/price";
import { useLang, useT } from "@/lib/i18n";
import "./gymSwitch.css";

const standard = gymConfig.membership.find(plan => plan.name === "DEEPスタンダード会員")!;
const joinFee = yen(taxIncluded(gymConfig.joinFeeTaxNote));
const femaleFee = yen(taxIncluded(standard.femalePriceTaxNote));
const maleFee = yen(taxIncluded(standard.malePriceTaxNote));

const painPoints = [
  "「最初は頑張って通っていたけど、いつの間にか行かなくなった」",
  "「一人で黙々とマシンをするのが苦手…」",
  "「辞めたいけど、契約期間が残っていて解約金がもったいない…」",
];

const programs = [
  "🥊 キックボクシング",
  "🔥 サーキットトレーニング",
  "🥊 ボクササイズ",
  "🧘‍♀️ ヨガ",
  "🐾 アニマルフロー",
  "✨ その他イベントプログラムも充実",
];

const beginnerVoices = [
  "「キックボクシングなんてやったことない」",
  "「運動が苦手」",
  "「体力に自信がない」",
];

const conditions = [
  "※他フィットネスジム等からの乗り換えが対象です。",
  "※本キャンペーンは、ご入会後3ヶ月継続された方が対象です。",
  "※解約金・違約金等が確認できる明細・画面等をご提示ください。",
  "※実際に発生した解約金等を上限6,600円として、DEEP.FITの月会費から割引いたします。",
  "※その他の条件・詳細はスタッフまで。",
];

export default function GymSwitch() {
  const t = useT();
  const { lang } = useLang();
  const root = useRef<HTMLDivElement>(null);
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
  const benefits = [
    { title: "入会金", original: <>{t("通常")} {joinFee}{t("（税込）")}</>, highlight: "無料" },
    { title: "翌月会費", original: <><span>{t("女性")} {femaleFee}</span><span>{t("男性")} {maleFee}</span>{t("（税込）")}</>, highlight: "無料" },
    { title: "解約違約金サポート", original: null, highlight: "最大6,600円" },
  ];
  return <>
    <SEO title={seoConfig.pages.gymSwitch.title} description={seoConfig.pages.gymSwitch.description} path="/gym-switch" />
    <div className="tk-gymswitch" ref={root} lang={lang}>
      <section className="switch-hero"><div className="page-container hero-layout">
        <div className="hero-copy" data-reveal><p className="eyebrow">GYM SWITCH / DEEP.FIT</p><h1><span>{t("女性のフィットネス")}</span>{lang === "en" ? " " : ""}<span>{t("乗り換え応援")}</span>{lang === "en" ? " " : ""}<span>{t("キャンペーン")}</span></h1><a href="#switch-benefits" className="page-button">{t("他ジムご利用中の方へ")} <span aria-hidden="true">↓</span></a></div>
        <img src="/images/gym-switch-hero-poster.webp" alt={t("女性のフィットネス乗り換え応援キャンペーン｜他ジムの解約金を最大6,600円分サポート")} width={1157} height={1359} />
      </div></section>

      <section className="pain-points section-space"><div className="page-container">
        <Heading phrases={["ジムに入ったけど、続かなかった。", "そんな女性へ。"]} />
        <div className="worry-list">{painPoints.map((text, i) => <div key={text} data-reveal><span aria-hidden="true">0{i + 1}</span><p>{t(text)}</p></div>)}</div>
        <p className="section-lead">{t("そんな理由で、")}{lang === "en" ? " " : ""}<br />{t("今のジムをなんとなく続けていませんか？")}</p>
      </div></section>

      <section className="programs section-space"><div className="page-container">
        <Heading phrases={["DEEP.FITは、", "ただのキックボクシングジムではありません。"]} />
        <ul className="program-list">{programs.map(item => <li key={item} data-reveal>{t(item)}</li>)}</ul>
        <p className="section-lead">{t("その日の気分や目的に合わせて、")}{lang === "en" ? " " : ""}<br />{t("いろんな運動を楽しめる")}{lang === "en" ? " " : ""}<br />{t("新感覚フィットネスジムです。")}</p>
      </div></section>

      <section className="beginner section-space"><div className="page-container">
        <Heading phrases={["女性トレーナーも多数在籍。"]} />
        <ul className="beginner-voices">{beginnerVoices.map(text => <li key={text} data-reveal>{t(text)}</li>)}</ul>
        <p className="welcome" data-reveal>{t("そんな女性も大歓迎です。")}</p>
      </div></section>

      <section className="tagline section-space"><div className="page-container">
        <p className="tagline-title" data-reveal><span>{t("安いから選ぶジムから、")}</span>{lang === "en" ? " " : ""}<span>{t("楽しいから続けたくなるジムへ。")}</span></p>
        <div className="tagline-copy" data-reveal><p>{t("今のジムを辞めるきっかけがなかった方も、")}{lang === "en" ? " " : ""}<br />{t("この機会にDEEP.FITで")}{lang === "en" ? " " : ""}<br />{t("新しいフィットネスを始めませんか？")}</p>
        <p>{t("解約金がネックになっている方、")}{lang === "en" ? " " : ""}<br />{t("DEEP.FITが乗り換えをサポートします。")}</p><p className="location"><MapPin aria-hidden="true" />{t("JR尼崎")}</p></div>
      </div></section>

      <section className="benefits section-space" id="switch-benefits"><div className="page-container">
        <p className="eyebrow">Benefits</p><Heading phrases={["他ジムご利用中の方へ"]} />
        <p className="section-lead">{t("他のジムをご利用中の方がDEEP.FITへ乗り換える際の応援キャンペーンです。ご入会時に他ジムの会員証またはアプリ画面をご提示いただくだけで、入会金と翌月会費が無料になります。")}</p>
        <div className="benefit-grid">{benefits.map((item, i) => <article key={item.title} data-reveal>
          <span className="benefit-number" aria-hidden="true">0{i + 1}</span><h3>{t(item.title)}</h3>
          {item.original ? <p className="original">{item.original}</p> : <p className="support-note">{t("他ジム解約時の違約金を")}</p>}
          <strong className={i === 2 ? "support-value" : "free-value"}>{t(item.highlight)}</strong>
        </article>)}</div>
        <p className="support-condition">{t("※解約違約金サポートは、ご入会後3ヶ月継続された方が対象です。")}</p>
        <div className="terms" data-reveal><h3><Smartphone aria-hidden="true" />{t("ご利用方法・注意事項")}</h3>
          <p className="terms-intro"><CheckCircle2 aria-hidden="true" /><span>{t("ご入会時に、他ジムの会員証または会員アプリの画面をスタッフにご提示ください。")}</span></p>
          <ul>{conditions.map(line => <li key={line}>{t(line)}</li>)}</ul>
        </div>
      </div></section>

      <section className="booking section-space"><div className="page-container">
        <Heading phrases={["お申し込み・お問い合わせ"]} /><p className="booking-lead">{t("乗り換えのご相談は、LINEから。スタッフが返信します。")}</p>
        <div className="booking-actions"><LineButton testId="button-gymswitch-line" inquiry>{t("LINEで問い合わせる")}</LineButton><a href={`tel:${gymConfig.phone}`} data-testid="button-gymswitch-phone" className="phone-button"><Phone aria-hidden="true" />{gymConfig.phone}</a></div>
      </div></section>
    </div>
  </>;
}
