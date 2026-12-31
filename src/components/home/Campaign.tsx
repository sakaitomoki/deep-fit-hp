import { Link } from "wouter";
import { gymConfig } from "@/lib/gymConfig";
import { taxIncluded, yen } from "@/lib/price";
import { useT } from "@/lib/i18n";
import { Heading, LineButton } from "./ui";

const benefits = [
  { label: "特典①", title: "体験料", original: "通常 2,000円", note: "インスタフォローで無料" },
  { label: "特典②", title: "入会金", original: "通常 11,000円（税込）", note: "無料" },
  { label: "特典③", title: "翌月会費", original: "通常 女性11,000円・男性13,200円（税込）", note: "無料" },
];
export default function Campaign() {
  const t = useT();
  return <section className="campaign section-space" id="campaign"><div className="tk-container">
    <p className="eyebrow">HAPPY NEW YEAR 2027</p><p className="campaign-kicker">{t("2027 新春初売りキャンペーン")}</p>
    <Heading phrases={["2027年、", "カラダ作りの始まり。"]} />
    <p className="campaign-lead">{t("初売り4大特典")}</p><p>{t("先着20名様限定。埋まり次第終了。")}</p>
    <div className="campaign-benefits">{benefits.map(item => <article key={item.label} data-reveal><span className="campaign-label">{t(item.label)}</span><h3>{t(item.title)}</h3><p className="original">{t(item.original)}</p><strong className="zero">¥0</strong><p>{t(item.note)}</p></article>)}</div>
    <div className="campaign-value" data-reveal><p>{t("入会時のおトク額")}</p><strong>{t("最大26,200円")}</strong><p>{t("＋月会費 永年1,000円（税込1,100円）OFFがずっと続きます")}</p></div>
    <article className="campaign-lifetime" data-reveal><div className="campaign-band"><span>{t("特典④")}</span><p>{t("当日入会限定・先着20名")}</p><h3>{t("月会費が永年1,000円（税込1,100円）OFF！！")}</h3></div>
      <div className="campaign-discounts">{[["女性フルタイム", "通常11,000円 →", "ずっと9,900円（税込）"], ["男性フルタイム", "通常13,200円 →", "ずっと12,100円（税込）"]].map(([label, normal, discounted]) => <div key={label}><h4>{t(label)}</h4><p>{t(normal)}</p><strong>{t(discounted)}</strong><p>{t("で通い放題！")}</p></div>)}</div>
      <p className="campaign-assurance">{t("継続縛りなし・いつでも退会可")}</p><LineButton testId="button-home-offer-line" />
    </article>
    <p className="fine-print">{t("体験後、当日入会でキャンペーン適用　※キャンペーンは予告なく終了する場合があります")}</p>
  </div></section>;
}

// Other offers (掛け持ち・乗り換え), shown after the LINE booking guide.
export function CampaignOffers() {
  const t = useT();
  return <section className="campaign campaign-offers section-space" aria-label={t("そのほかのキャンペーン")}><div className="tk-container">
    <div className="campaign-secondary">
      <article className="dual-gym" data-reveal><span className="small-tag">{t("男性限定・月4回コース")}</span><h3>{t("ジム掛け持ちプラン")}</h3><p>{t("週1回、筋トレとはまた違う運動を。")}</p><strong>{yen(taxIncluded(gymConfig.dualGymOffer.priceTaxNote))}<small>{t("/ 月（税込）")}</small></strong><p>{t("※他ジムの会員証を毎月ご提示いただくことが条件です。")}</p><LineButton /></article>
      <article className="gym-switch" data-reveal><span className="small-tag">{t("他ジムご利用中の方へ")}</span><h3>{t("ジム乗り換えキャンペーン")}</h3><p>{t("会員証・アプリ画面のご提示で")}</p><ul>{["入会金無料", "翌月会費無料", "解約違約金 最大6,600円サポート"].map(item => <li key={item}>{t(item)}</li>)}</ul><p className="fine-print">{t("※ご入会後、3ヶ月継続された方が対象です。")}</p><Link className="text-link" href="/gym-switch">{t("詳しくはこちら")} →</Link><LineButton /></article>
    </div><p className="campaign-contact"><a href={gymConfig.sns.line} target="_blank" rel="noopener noreferrer" data-testid="button-home-offer-contact">{t("ご不安な点などを相談する")} →</a><br />{t("返信は営業時間内に順次対応")}</p>
  </div></section>;
}
