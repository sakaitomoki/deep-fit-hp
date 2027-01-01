import { gymConfig } from "@/lib/gymConfig";
import { taxIncluded } from "@/lib/price";

type CostRow = { label: string; amounts: number[]; saving?: boolean; perVisit?: boolean };
/** `basis` says how many visits the per-visit amount assumes. */
type Costs = { columns: string[]; rows: CostRow[]; basis: string };
export type PlanDetail = { look: { metal?: string; tone?: string }; tag: string; label: string; name: string; catch: string; text: string; fits: string[]; costs: Costs; includes: string[]; note?: string };
export type PlanId = "standard" | "light" | "plus" | "eight" | "u22" | "dual" | "kids" | "oyako";

const [standard, eight, u22] = gymConfig.membership;
const { lightMembership: light, premiumMembership: plus } = gymConfig;
const [kidsFour, kidsUnlimited, oyako] = gymConfig.kidsMembership;
const women = (plan: { femalePriceTaxNote: string }) => taxIncluded(plan.femalePriceTaxNote);
const men = (plan: { malePriceTaxNote: string }) => taxIncluded(plan.malePriceTaxNote);
type Priced = { femalePriceTaxNote: string; malePriceTaxNote: string };
// Every amount below is worked out from the published prices, so a price change updates it too.
type Visits = 30 | 8 | 4;
const perVisit = (visits: Visits, monthly: number[]): CostRow => ({ label: "1回あたり", amounts: monthly.map(amount => amount / visits), perVisit: true });
const basis = (visits: Visits) => `※税込です。1回あたりは、月${visits}回通った場合の目安です。`;
const monthRow = (monthly: number[]): CostRow => ({ label: "月会費", amounts: monthly });
const byGender = (plan: Priced, visits: Visits, extra?: (monthly: number[]) => CostRow): Costs => {
  const monthly = [women(plan), men(plan)];
  return { columns: ["女性", "男性"], rows: [monthRow(monthly), perVisit(visits, monthly), ...(extra ? [extra(monthly)] : [])], basis: basis(visits) };
};
const yearlySaving = (monthly: number[]): CostRow => ({ label: "スタンダードより、1年でお得", amounts: [women(standard), men(standard)].map((amount, i) => (amount - monthly[i]) * 12), saving: true });
const dualMonthly = taxIncluded(gymConfig.dualGymOffer.priceTaxNote);
// Kids classes run Monday, Tuesday, Wednesday and Friday, so 16 in a four-week month.
const KIDS_CLASSES = 4 * 4;
const kidsMonthly = [taxIncluded(kidsFour.priceTaxNote), taxIncluded(kidsUnlimited.priceTaxNote)];
const oyakoMonthly = taxIncluded(oyako.priceTaxNote);

export const planDetails: Record<PlanId, PlanDetail> = {
  standard: {
    look: { metal: "bronze" }, tag: "まずは気軽に", label: "DEEP Standard", name: standard.name,
    catch: "縛りなしで、好きなだけ通える。",
    text: "回数も期間も決めずに始められる、基本のプランです。予約はいりません。仕事が早く終わった日も、急に時間が空いた日も、そのまま来てください。",
    fits: ["続けられるか、まず試したい", "予定が読めず、曜日を決められない", "期間の縛りは避けたい"],
    costs: byGender(standard, 30),
    includes: standard.benefits, note: "※継続の縛りはありません。いつでも退会可能です。",
  },
  light: {
    look: { metal: "silver" }, tag: light.condition, label: "DEEP Light", name: light.name,
    catch: "まず半年。体を変える時間をつくる。",
    text: "半年以上続ける方のための通い放題です。通える内容はスタンダードと同じで、月会費が下がります。1年はまだ決められないけれど、しっかり続けたい方に。",
    fits: ["半年後の目標がある", "週2回以上は通うつもり", "1年続けるかは、まだ決められない"],
    costs: byGender(light, 30, yearlySaving),
    includes: light.benefits, note: "※半年以上の継続を前提としたプランです。",
  },
  plus: {
    look: { metal: "gold" }, tag: plus.condition, label: "DEEP+", name: plus.name,
    catch: "運動を、習慣に。いちばんコストを下げて通える。",
    text: "1年以上続ける方のための通い放題です。通える内容はスタンダードと同じ。年齢を問わず選べる通い放題の中で、月会費がいちばん安くなります。",
    fits: ["運動を生活の一部にしたい", "通い放題の会費を、できるだけ抑えたい", "一時的なダイエットで終わらせたくない"],
    costs: byGender(plus, 30, yearlySaving),
    includes: plus.benefits, note: "※1年以上の継続を前提としたプランです。",
  },
  eight: {
    look: { tone: "blue" }, tag: "月8回まで", label: "月8回", name: eight.name,
    catch: "週2回のペースで、無理なく。",
    text: "通う回数が決まっている方に向いたプランです。通い放題では使いきれないと感じる方も、週2回なら続けやすく、会費も抑えられます。",
    fits: ["週1〜2回のペースで通いたい", "仕事や家事と両立したい", "通い放題だと、使いきれるか不安"],
    costs: byGender(eight, 8),
    includes: eight.benefits,
  },
  u22: {
    look: { tone: "pink" }, tag: "22歳以下", label: "U-22", name: u22.name,
    catch: "22歳以下なら、通い放題をこの価格で。",
    text: "22歳以下の方だけが選べる通い放題です。男女同額で、通える内容はスタンダードと同じ。学校やアルバイトの合間に、好きなだけ通えます。",
    fits: ["会費を抑えて、たくさん通いたい", "部活を引退して、体を動かしたい", "初めてのジムで、一から教わりたい"],
    costs: byGender(u22, 30, yearlySaving),
    includes: u22.benefits,
  },
  dual: {
    look: { tone: "ink" }, tag: "男性限定", label: "ジム掛け持ち", name: "ジム掛け持ちプラン",
    catch: "今のジムはそのまま。週1回、キックをプラス。",
    text: "ほかのジムに通っている男性のためのプランです。筋トレは今のジムで、キックボクシングやサーキットはDEEP.FITで。月4回まで通えます。",
    fits: ["筋トレに、有酸素運動を足したい", "今のジムは辞めたくない", "週1回、キックボクシングを習いたい"],
    costs: { columns: ["男性"], rows: [monthRow([dualMonthly]), perVisit(4, [dualMonthly])], basis: basis(4) },
    includes: ["月4回まで", "他ジムとの掛け持ちOK", "グローブ無料貸出"], note: "※他ジムの会員証を毎月ご提示いただくことが条件です。",
  },
  kids: {
    look: { tone: "green" }, tag: "小学1年生〜中学3年生", label: "キッズクラス", name: "キッズクラス会員",
    catch: "週1回から、好きなだけまで。",
    text: "月4回と通い放題から選べます。習い事として週1回から始めるなら月4回。体力をつけたい、好きなだけ通わせたいなら通い放題が向いています。",
    fits: ["運動が苦手で、自信をつけてほしい", "ほかの習い事と両立させたい", "思いきり体を動かせる場所を探している"],
    costs: { columns: ["月4回", "通い放題"], rows: [monthRow(kidsMonthly), { label: "1回あたり", amounts: [kidsMonthly[0] / 4, kidsMonthly[1] / KIDS_CLASSES], perVisit: true }], basis: "※税込です。1回あたりは、通い放題で月16回通った場合の目安です。" },
    includes: ["月・水・金 15:00〜17:00", "火 15:00〜18:00", "初めてのお子さまも歓迎"],
  },
  oyako: {
    look: { tone: "orange" }, tag: "保護者2名まで", label: "親子クラス", name: oyako.name,
    catch: "見ているだけの時間を、一緒に動く時間に。",
    text: "土曜日に、お子さまと保護者の方が一緒に参加するクラスです。この料金で、保護者の方2名まで参加できます。",
    fits: ["子どもと一緒に体を動かしたい", "自分の運動不足も解消したい", "週末に、親子で続けられることを探している"],
    costs: { columns: ["保護者2名まで"], rows: [monthRow([oyakoMonthly]), perVisit(4, [oyakoMonthly]), { label: "2名で参加すると、1名あたり月", amounts: [oyakoMonthly / 2] }], basis: basis(4) },
    includes: ["土曜 14:00〜15:00", "保護者も一緒に参加できます"], note: "※保護者の方2名までの料金です。お子さまは別途、キッズクラス会員になる必要があります。",
  },
};
