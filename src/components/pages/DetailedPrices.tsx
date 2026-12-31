import { gymConfig } from "@/lib/gymConfig";
import { taxIncluded, yen } from "@/lib/price";
import { useT } from "@/lib/i18n";
import { Heading, LineButton } from "@/components/home/ui";
import { TrialCard } from "./PageLayout";

function Amounts({ female, male }: { female: string; male: string }) {
  const t = useT();
  return <div className="fee-amounts">{[["女性", female], ["男性", male]].map(([who, note]) => <p className="fee-amount" key={who}><span className="fee-who">{t(who)}</span><strong>{yen(taxIncluded(note))}</strong></p>)}</div>;
}

export function KidsPrices() {
  const t = useT();
  return <dl className="page-price-rows">{gymConfig.kidsMembership.map(plan => <div key={plan.name}><dt>{t(plan.name)}{plan.name === "親子キック会員" && <small>{t("2名まで / 月")}</small>}</dt><dd><strong>{yen(taxIncluded(plan.priceTaxNote))}</strong><small>{t("/ 月（税込）")}</small></dd></div>)}</dl>;
}

export function ProgramPrices() {
  const t = useT();
  // Program amounts are the published final per-lesson prices (no separate net/tax note).
  const amount = (price: string) => yen(Number(price.replace(/[^\d]/g, "")));
  return <dl className="page-price-rows">{[["会員様", gymConfig.programPricing.memberPrice], ["非会員様", gymConfig.programPricing.nonMemberPrice]].map(([label, price]) => <div key={label}><dt>{t(label)}<small>{t(gymConfig.programPricing.note)}</small></dt><dd><strong>{amount(price)}</strong><small>{t("（税込）")}</small></dd></div>)}</dl>;
}

export default function DetailedPrices() {
  const t = useT();
  const plans = [
    { plan: gymConfig.membership[0], metal: "bronze", label: "DEEP Standard", term: "まずは気軽に" },
    { plan: gymConfig.lightMembership, metal: "silver", label: "DEEP Light", term: gymConfig.lightMembership.condition },
    { plan: gymConfig.premiumMembership, metal: "gold", label: "DEEP+", term: gymConfig.premiumMembership.condition },
  ];
  return <section id="price-plans" className="prices section-space"><div className="tk-container">
    <Heading phrases={["料金は、", "わかりやすく。"]} /><p className="page-intro">{t("表示価格はすべて税込です。通うペースに合わせてお選びください。")}</p>
    <h3 className="fee-heading">{t("通い放題")}</h3>
    <div className="fee-plans">{plans.map(({ plan, metal, label, term }) => <article className="fee-plan" key={metal} data-reveal><div className="fee-card" data-metal={metal}>
      <div className="fee-card-tags"><span className="fee-card-term">{t(term)}</span></div><h4 className="fee-card-label">{label}</h4><p className="fee-plan-name">{t(plan.name)}</p>
      <p className="detailed-condition">{t(plan.subtitle)}</p><Amounts female={plan.femalePriceTaxNote} male={plan.malePriceTaxNote} /><p className="fee-month">{t("/ 月（税込）")}</p>
      <ul className="detailed-benefits">{plan.benefits.map(benefit => <li key={benefit}>{t(benefit)}</li>)}</ul>
      {metal === "bronze" && <p className="page-note">{t("※継続の縛りはありません。いつでも退会可能です。")}</p>}
    </div></article>)}</div>
    <h3 className="fee-heading">{t("そのほかの月会費")}</h3>
    <div className="detailed-other-plans">{gymConfig.membership.slice(1).map(plan => <article className="detailed-plan" key={plan.name} data-reveal><div><h4>{t(plan.name)}</h4><p>{t(plan.name === "U-22会員" ? "22歳以下限定・通い放題" : "月8回まで")}</p></div><div><Amounts female={plan.femalePriceTaxNote} male={plan.malePriceTaxNote} /><p className="fee-month">{t("/ 月（税込）")}</p></div><ul className="detailed-benefits">{plan.benefits.map(benefit => <li key={benefit}>{t(benefit)}</li>)}</ul></article>)}</div>
    <div className="detailed-dual" data-reveal><h4>{t("ジム掛け持ちプラン")}</h4><p>{t("男性限定・月4回コース")}</p><strong className="single-amount">{yen(taxIncluded(gymConfig.dualGymOffer.priceTaxNote))}</strong><p>{t("/ 月（税込）")}</p><p className="page-note">{t("※他ジムの会員証を毎月ご提示いただくことが条件です。")}</p></div>
    <div className="page-split detailed-kids-personal"><div><h3 className="fee-heading">{t("キッズ・親子キッズ")}</h3><p className="page-note">{t("小学1年生〜中学3年生まで")}</p><KidsPrices /></div><div><h3 className="fee-heading">{t("パーソナルトレーニング")}</h3><p>{t("完全マンツーマン・予約制")}</p><dl className="page-price-rows"><div><dt>{t(gymConfig.personalTraining.duration)}<small>{t("/ 1セッション")}</small></dt><dd><strong>{yen(taxIncluded(gymConfig.personalTraining.priceTaxNote))}</strong><small>{t("（税込）")}</small></dd></div></dl><p className="page-note">{t(gymConfig.personalTraining.note)}</p></div></div>
    <h3 className="fee-heading">{t("イベントクラス")}</h3><p>{t(gymConfig.programPricing.schedule)}</p><p className="page-note">{gymConfig.programs.map(item => t(item.name)).join(" / ")}</p><ProgramPrices />
    <h3 className="fee-heading">{t("月会費以外")}</h3><dl className="page-price-rows"><div><dt>{t("入会金")}<small>{t("キャンペーン中は無料（当日入会などの条件は上記参照）")}</small></dt><dd><strong>{yen(taxIncluded(gymConfig.joinFeeTaxNote))}</strong><small>{t("（税込）")}</small></dd></div><div><dt>{t("ドロップイン")}<small>{t("フリーは会員様の同伴のみ。対人クラスも参加できます。")}</small></dt><dd><strong>{yen(1100)}</strong><small>{t("/ 1回（税込）")}</small></dd></div></dl>
    <TrialCard /><p className="page-note"><LineButton testId="button-contact-schedule">{t("LINEで相談する")}</LineButton></p>
  </div></section>;
}
