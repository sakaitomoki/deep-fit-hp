import { Link } from "wouter";
import { gymConfig } from "@/lib/gymConfig";
import { taxIncluded, yen } from "@/lib/price";
import { useT } from "@/lib/i18n";
import { PerVisit, usePlanDialog } from "./PlanDialog";
import type { PlanId } from "./planDetails";

type Plan = { id?: PlanId; tone: string; label: string; name: string; tag: string; condition?: string; amounts: [string, string][]; benefits: string[]; note?: string; unit?: string };

const [, eight, u22] = gymConfig.membership;
const dual = gymConfig.dualGymOffer;
const otherPlans: Plan[] = [
  { id: "eight", tone: "blue", label: "月8回", name: eight.name, tag: "月8回まで", amounts: [["女性", eight.femalePriceTaxNote], ["男性", eight.malePriceTaxNote]], benefits: eight.benefits },
  { id: "u22", tone: "pink", label: "U-22", name: u22.name, tag: "22歳以下", condition: "通い放題", amounts: [["男女同額", u22.femalePriceTaxNote]], benefits: u22.benefits },
  { id: "dual", tone: "ink", label: "ジム掛け持ち", name: "ジム掛け持ちプラン", tag: "男性限定", condition: "月4回", amounts: [["男性", dual.priceTaxNote]], benefits: ["月4回まで", "他ジムとの掛け持ちOK", "グローブ無料貸出"], note: "※他ジムの会員証を毎月ご提示いただくことが条件です。" },
];

const [kidsFour, kidsUnlimited, kidsParent] = gymConfig.kidsMembership;
const kidsPlans: Plan[] = [
  { id: "kids", tone: "green", label: "キッズクラス", name: "キッズクラス会員", tag: "小学1年生〜中学3年生", amounts: [["月4回", kidsFour.priceTaxNote], ["通い放題", kidsUnlimited.priceTaxNote]], benefits: ["月4回か通い放題を選べます", "初めてのお子さまも歓迎"] },
  { id: "oyako", tone: "orange", label: "親子クラス", name: kidsParent.name, tag: "保護者2名まで", condition: "土曜 14:00〜15:00", amounts: [["保護者2名まで", kidsParent.priceTaxNote]], benefits: ["保護者も一緒に参加できます"], note: "※保護者の方2名までの料金です。お子さまは別途、キッズクラス会員になる必要があります。" },
];

const personal = gymConfig.personalTraining;
const personalPlans: Plan[] = [
  { tone: "violet", label: "マンツーマン・ペア", name: "パーソナルトレーニング", tag: personal.duration, condition: "予約制", amounts: [["1名でもペアでも", personal.priceTaxNote]], benefits: ["完全マンツーマン", personal.note], unit: "/ 1セッション（税込）" },
];

// One row of plan cards. `detailed` lists the benefits instead of linking to the price page.
function PlanCards({ plans, detailed }: { plans: Plan[]; detailed: boolean }) {
  const t = useT();
  const { openOnClick, dialog } = usePlanDialog();
  return <>
    {plans.length > 1 && <p className="fee-swipe-hint" aria-hidden="true">{t("横にスワイプで比べる")} →</p>}
    <ul className={`fee-plans fee-plans-other${["", " fee-plans-single", " fee-plans-pair"][plans.length] ?? ""}`}>{plans.map(plan => {
      const body = <>
        <div className="fee-card-tags"><span className="fee-card-term">{t(plan.tag)}</span>{plan.condition && <span className="fee-card-badge">{t(plan.condition)}</span>}</div>
        <h4 className="fee-card-label">{t(plan.label)}</h4><p className="fee-plan-name">{t(plan.name)}</p>
        <div className="fee-amounts">{plan.amounts.map(([who, note]) => <p className="fee-amount" key={who}><span className="fee-who">{t(who)}</span><strong>{yen(taxIncluded(note))}</strong></p>)}</div>
        <p className="fee-month">{t(plan.unit ?? "/ 月（税込）")}</p>{!detailed && plan.id && <PerVisit plan={plan.id} />}
        {detailed && <ul className="detailed-benefits">{plan.benefits.map(benefit => <li key={benefit}>{t(benefit)}</li>)}</ul>}
        {plan.note && <p className="fee-card-note">{t(plan.note)}</p>}
        {!detailed && <span className="fee-card-more">{t("詳しく見る")} →</span>}
      </>;
      return <li className="fee-plan" key={plan.label} data-reveal>{detailed ? <div className="fee-card" data-tone={plan.tone}>{body}</div> : <Link className="fee-card" data-tone={plan.tone} href="/schedule#price-plans" aria-haspopup="dialog" onClick={plan.id && openOnClick(plan.id)}>{body}</Link>}</li>;
    })}</ul>{!detailed && dialog}
  </>;
}

export function OtherPlans({ detailed = false }: { detailed?: boolean }) { return <PlanCards plans={otherPlans} detailed={detailed} />; }
export function KidsPlans({ detailed = false }: { detailed?: boolean }) { return <PlanCards plans={kidsPlans} detailed={detailed} />; }
export function PersonalPlans() { return <PlanCards plans={personalPlans} detailed />; }
