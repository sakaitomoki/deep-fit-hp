import ScheduleBoard, { colorStyles, type ScheduleBlock } from "@/components/ScheduleBoard";
import SEO from "@/components/SEO";
import Campaign, { CampaignOffers } from "@/components/home/Campaign";
import { Heading, LineButton } from "@/components/home/ui";
import LineBookingSection from "@/components/LineBookingSection";
import { PageHero, PageLayout } from "@/components/pages/PageLayout";
import DetailedPrices from "@/components/pages/DetailedPrices";
import { seoConfig, gymConfig } from "@/lib/gymConfig";
import { useT } from "@/lib/i18n";
import "./schedule.css";

const classLine: Record<string, string> = {"fitness": "LINEでフィットネス体験を予約", "free": "LINEでフリー利用を問い合わせ", "personal": "LINEでパーソナルを相談", "kids": "LINEでキッズ体験を相談"};
const classes = [
  { id: "class-fitness", type: "fitness", title: "フィットネスクラス", tag: "全レベル", time: "通常営業時間内", word: "FITNESS", text: "有酸素運動とキックボクシングの要素を組み合わせた人気クラス。楽しく体を動かしながら、ダイエットや体力向上を目指せます。", image: "/images/home-cut-rope.webp", width: 990, height: 1300 },
  { id: "class-free", type: "free", title: "フリー", tag: "自分のペースで", time: "", word: "FREE", text: "クラスの合間に、自分のペースでトレーニング。会員様の同伴のみドロップイン可（1回1,100円）。", image: "/images/home-cut-medball.webp", width: 1108, height: 1500 },
  { id: "class-personal", type: "personal", title: "パーソナルトレーニング", tag: "全レベル", time: "予約制", word: "PERSONAL", text: "マンツーマンで目標に合わせたプログラムを提供。ダイエット、筋力アップ、技術向上など、一人ひとりに最適な指導を行います。", image: "/images/class-personal-squat.webp", width: 900, height: 1273 },
  { id: "class-kids", type: "kids", title: "キッズクラス", tag: "お子様向け", time: "", word: "KIDS", text: "お子様向けの楽しいクラス。月・水・金曜15:00〜17:00、火曜15:00〜18:00に実施。土曜14:00〜15:00は保護者も一緒に参加できる「親子キッズクラス」も開催しています。", image: "/images/class-kids-poster.webp", width: 720, height: 1280 },
];
const legend: { color: ScheduleBlock["color"]; label: string }[] = [
  { color: "free", label: "フリー（会員様の同伴のみドロップイン可・1回1,100円）" },
  { color: "fitness", label: "フィットネス" },
  { color: "kids", label: "キッズクラス" },
  { color: "oyako", label: "親子キッズクラス" },
  { color: "taiai", label: "対人クラス（ドロップイン可・1回1,100円）" },
  { color: "closed", label: "定休日" },
];
const notes = [
  ["はじめてでも、女性ひとりでも大丈夫？", "女性が多く通うジムです。おひとりでの参加も歓迎。見学だけでもOKです。"],
  ["パーソナルの予約は必要ですか？", "パーソナルトレーニングは予約制です。ご希望の日時をLINEでご相談ください。"],
  ["フリー・対人クラスの参加について", "フリーは会員様の同伴のみドロップイン可能です。対人クラスもドロップイン可。料金は各1回1,100円（税込）です。"],
  ["定休日はいつですか？", gymConfig.hours.closed],
  ["持ちものは何ですか？", "動きやすい服装・タオル・飲み物。グローブは無料で貸し出しています。"],
];

export default function Schedule() {
  const t = useT();
  return <>
    <SEO title={seoConfig.pages.schedule.title} description={seoConfig.pages.schedule.description} path="/schedule" />
    <PageLayout page="schedule">
      <PageHero eyebrow="CLASSES & PRICING" phrases={["初心者向け", "フィットネス・", "パーソナル・", "キッズクラス"]} text="自分に合う通い方を、体験で見つけよう。女性も、運動が久しぶりの方も歓迎です。" image="/images/schedule-hero-kick.webp" alt="DEEP.FITのキックボクシングトレーニング">
        <LineButton />
        <nav className="page-shortcuts" aria-label={t("このページのご案内")}><a href="#classes">{t("クラス紹介")} ↓</a><a href="#timetable">{t("タイムスケジュール")} ↓</a><a href="#price-plans">{t("料金")} ↓</a></nav>
      </PageHero>
      <section id="classes" className="schedule-classes">
        <div className="section-space"><div className="tk-container"><Heading phrases={["目的で選べる", "通い方。"]} /><p>{t("一人ひとりのレベルに合わせて動きを調整できます。無理のない強度から、少しずつステップアップ。")}</p></div></div>
        {classes.map(item => <article key={item.id} id={item.id} className={`schedule-class schedule-class-${item.type}`}>
          <div className="schedule-class-media"><span aria-hidden="true">{item.word}</span><div className={item.type === "personal" ? "schedule-personal-photo" : undefined}><img src={item.image} width={item.width} height={item.height} alt={t(item.title)} loading="lazy" /></div></div>
          <div className="schedule-class-copy" data-reveal><p className="schedule-class-tag">{t(item.tag)}{item.time && <> / {t(item.time)}</>}</p><h3>{t(item.title)}</h3><p>{t(item.text)}</p><div className="schedule-class-line"><LineButton testId={`button-class-line-${item.type}`} inquiry={item.type === "free" || item.type === "personal"}>{t(classLine[item.type])}</LineButton></div><a className="text-link" href="#timetable">{t("時間割を見る")} ↓</a></div>
        </article>)}
      </section>
      <section id="timetable" className="section-space schedule-timetable"><div className="tk-container">
        <Heading phrases={["1週間の", "タイムスケジュール"]} /><ScheduleBoard />
        <ul className="schedule-legend page-list">{legend.map(item => <li key={item.color}><span aria-hidden="true" style={{ background: colorStyles[item.color].fill }} />{t(item.label)}</li>)}</ul>
        <p className="page-note">{t("※ フリーは会員様の同伴のみドロップイン可能なジム開放時間です。対人クラスもドロップイン可（各1回1,100円）。パーソナルトレーニングは要予約。キッズクラスは月・水・金曜15:00〜17:00・火曜15:00〜18:00・土曜14:00〜15:00（親子キッズクラス）。祝日定休。")}</p>
        <p className="page-note">{t("定休日：")}{t(gymConfig.hours.closed)}</p>
      </div></section>
      <Campaign />
      <LineBookingSection />
      <CampaignOffers />
      <DetailedPrices />
      <section className="section-space schedule-notes"><div className="tk-container"><Heading phrases={["気になることは、", "来る前に。"]} /><div className="faq-list">{notes.map(([question, answer]) => <details className="faq-item" key={question}><summary><h3>{t(question)}</h3><span aria-hidden="true" /></summary><div className="faq-answer"><p>{t(answer)}</p></div></details>)}</div><p className="page-note"><LineButton inquiry>{t("LINEで相談する")}</LineButton></p></div></section>
      <section className="section-space schedule-facility"><div className="tk-container"><Heading phrases={["充実の設備"]} />
        <div className="page-split"><figure><img className="page-photo" src="/images/smith-machine.jpeg" alt={t("DEEP.FITの個室スミスマシン設備（パワーラック・ケーブル完備）")} width="1000" height="750" loading="lazy" /><figcaption><h3>{t("オールインワン スミスマシン")}</h3><p>{t("パワーラック・ケーブル・プレート全て完備")}</p></figcaption></figure><ul className="page-list schedule-equipment">{gymConfig.equipment.map(item => <li key={item}>{t(item)}</li>)}</ul></div>
        <div className="page-split schedule-access"><div><h3>{t("アクセス")}</h3><p>{t(gymConfig.addressShort)}</p>{gymConfig.access.map(item => <p key={item}>{t(item)}</p>)}</div><div><h3>{t("営業時間")}</h3><dl className="schedule-hours">{gymConfig.hoursDisplay.filter(item => item.label !== "定休日").map(item => <div key={item.label}><dt>{t(item.label)}</dt><dd>{t(item.time)}</dd></div>)}</dl><p>{t("定休日：")}{t(gymConfig.hours.closed)}</p></div></div>
      </div></section>
    </PageLayout>
  </>;
}
