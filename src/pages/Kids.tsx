import { Sparkles, Users, Heart } from "lucide-react";
import SEO from "@/components/SEO";
import { Heading, LineButton } from "@/components/home/ui";
import { PageHero, PageLayout, TrialCard } from "@/components/pages/PageLayout";
import { KidsPrices } from "@/components/pages/DetailedPrices";
import LineBookingSection from "@/components/LineBookingSection";
import { seoConfig, gymConfig } from "@/lib/gymConfig";
import { taxIncluded, yen } from "@/lib/price";
import { useT } from "@/lib/i18n";
import "./kids.css";

const features = [
  { icon: Sparkles, title: "楽しく体を動かす", text: "キックボクシングの動きを取り入れながら、楽しみながら体を動かせるプログラムです。" },
  { icon: Heart, title: "礼儀・挨拶", text: "スポーツの基礎とあわせて、礼儀や挨拶などお子さまの成長に大切な習慣も身につきます。" },
  { icon: Users, title: "基礎体力づくり", text: "キックボクシングの動きを通じて、楽しみながら基礎体力を養うことができます。" },
];
const scheduleItems = [
  { days: "月・水・金曜", time: "15:00〜17:00", note: "" },
  { days: "火曜", time: "15:00〜18:00", note: "" },
  { days: "土曜", time: "14:00〜15:00", note: "親子キッズクラス（保護者も一緒に参加できます）" },
];
export default function Kids() {
  const t = useT();
  const oyakoPlan = gymConfig.kidsMembership.find(plan => plan.name === "親子キック会員");
  return <>
    <SEO title={seoConfig.pages.kids.title} description={seoConfig.pages.kids.description} path="/kids" />
    <PageLayout page="kids">
      <PageHero eyebrow="KIDS CLASS" phrases={["楽しみながら、", "礼儀と体力が", "身につく", "キッズクラス"]} text="小学1年生〜中学3年生。初めてのお子さまも、親子での参加も歓迎です。" image="/images/kids-class.webp" alt="DEEP.FITのキッズクラスでお子さまが楽しくトレーニング">
        <LineButton>{t("LINEでキッズ体験を相談する")}</LineButton>
        <nav className="page-shortcuts" aria-label={t("このページのご案内")}><a href="#kids-schedule">{t("スケジュール")} ↓</a><a href="#kids-prices">{t("料金")} ↓</a></nav>
      </PageHero>
      <section className="section-space"><div className="tk-container">
        <div className="page-split"><div><Heading phrases={["キッズクラスについて"]} /><div className="page-prose"><p>{t("キックボクシングの動きを取り入れながら、楽しく体を動かせるお子さま向けのプログラムです。")}</p><p>{t("運動そのものだけでなく、礼儀や挨拶といったスポーツの基礎も学びながら、基礎体力を養っていきます。")}</p><p>{t("対象は小学1年生〜中学3年生。60分のクラスで、初めてのお子さまでも楽しく参加いただけます。")}</p></div></div><img className="page-photo" src="/images/kids-class.webp" alt={t("DEEP.FITのキッズクラスでお子さまが楽しくトレーニング")} width="800" height="600" loading="lazy" /></div>
        <div className="kids-features">{features.map(({ icon: Icon, title, text }, i) => <article key={title} data-reveal><div><span aria-hidden="true">0{i + 1}</span><Icon aria-hidden="true" /></div><h3>{t(title)}</h3><p>{t(text)}</p></article>)}</div>
      </div></section>
      <section id="kids-schedule" className="section-space kids-schedule"><div className="tk-container"><Heading phrases={["学校のあとも、", "土曜日も。"]} /><h3 className="kids-subtitle">{t("スケジュール")}</h3><dl className="kids-times">{scheduleItems.map(item => <div key={item.days} data-reveal><dt>{t(item.days)}</dt><dd><strong>{t(item.time)}</strong>{item.note && <p>{t(item.note)}</p>}</dd></div>)}</dl><p className="page-note">{t("※ 木・日曜はキッズクラスの開催はありません。祝日は定休日です。")}</p><p className="page-note">{t("定休日：")}{t(gymConfig.hours.closed)}</p></div></section>
      <section className="section-space kids-oyako"><div className="tk-container page-split"><div><Heading phrases={["親子キッズクラス"]} /><div className="page-prose"><p>{t("土曜14:00〜15:00は、保護者の方も一緒に参加できる「親子キッズクラス」を開催しています。お子さまと一緒に体を動かす時間をお楽しみください。")}</p><p>{t("親子で通いやすい「親子キック会員」もご用意しています。")}</p></div></div>{oyakoPlan && <div className="kids-oyako-price" data-reveal><h3>{t(oyakoPlan.name)}</h3><strong>{yen(taxIncluded(oyakoPlan.priceTaxNote))}</strong><p>{t("2名まで / 月（税込）")}</p><LineButton>{t("LINEで親子クラスを相談する")}</LineButton></div>}</div></section>
      <section id="kids-prices" className="section-space"><div className="tk-container"><Heading phrases={["キッズの料金も、", "わかりやすく。"]} /><div className="kids-pricing"><div><h3 className="kids-subtitle">{t("キッズクラス")}</h3><p className="page-intro">{t("小学1年生〜中学3年生まで")}</p><KidsPrices /></div><TrialCard phone /></div><p className="page-note">{t(gymConfig.addressShort)}{t("／JR尼崎駅 徒歩10分")}</p></div></section>
      <LineBookingSection />
    </PageLayout>
  </>;
}
