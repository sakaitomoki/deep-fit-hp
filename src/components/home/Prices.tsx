import { Link } from "wouter";
import { gymConfig } from "@/lib/gymConfig";
import { taxIncluded, yen } from "@/lib/price";
import { useT } from "@/lib/i18n";
import { Heading, TrialNudge } from "./ui";

function Amounts({ female, male }: { female: string; male: string }) {
  const t = useT();
  return <div className="fee-amounts"><p className="fee-amount"><span className="fee-who">{t("女性")}</span><strong>{yen(taxIncluded(female))}</strong></p><p className="fee-amount"><span className="fee-who">{t("男性")}</span><strong>{yen(taxIncluded(male))}</strong></p></div>;
}
export default function Prices() {
  const t = useT();
  const unlimited = [
    { data: gymConfig.membership[0], metal: "bronze", label: "DEEP Standard", term: "まずは気軽に" },
    { data: gymConfig.lightMembership, metal: "silver", label: "DEEP Light", term: "半年以上継続" },
    { data: gymConfig.premiumMembership, metal: "gold", label: "DEEP+", term: "1年以上継続" },
  ];
  return <section className="prices section-space" id="prices"><div className="tk-container">
    <Heading phrases={["料金は、", "わかりやすく。"]} /><p className="price-intro">{t("すべて税込です。月会費と、月会費以外の費用を分けてご案内します。")}</p>
    <h3 className="fee-heading">{t("通い放題")}<small>{t("通うペースや、続けたい期間に合わせて。")}</small></h3>
    <ul className="fee-plans">{unlimited.map(({data, metal, label, term}) => <li className="fee-plan" key={metal} data-reveal><Link className="fee-card" data-metal={metal} href="/schedule#price-plans"><div className="fee-card-tags"><span className="fee-card-term">{t(term)}</span>{metal === "gold" && <span className="fee-card-badge">{t("1番お得")}</span>}</div><h4 className="fee-card-label">{label}</h4><p className="fee-plan-name">{t(data.name)}</p>{metal === "silver" && <p className="fee-card-nudge">{t("1年以上なら、DEEP+がもっとお得")}</p>}<Amounts female={data.femalePriceTaxNote} male={data.malePriceTaxNote} /><p className="fee-month">{t("/ 月（税込）")}</p><span className="fee-card-more">{t("詳しく見る")} →</span></Link></li>)}</ul>
    <h3 className="fee-heading">{t("そのほかの月会費")}</h3><ul className="fee-rows">
      <li className="fee-row"><Link className="fee-row-link" href="/schedule#price-plans"><div className="fee-name"><h4>{t("月8回")}</h4><p>{t("月8回まで")}</p></div><div className="fee-row-price"><Amounts female={gymConfig.membership[1].femalePriceTaxNote} male={gymConfig.membership[1].malePriceTaxNote} /><span className="fee-card-more">{t("詳しく見る")} →</span></div></Link></li>
      <li className="fee-row"><Link className="fee-row-link" href="/schedule#price-plans"><div className="fee-name"><h4>U-22</h4><p>{t("22歳以下・通い放題・男女同額")}</p></div><div className="fee-row-price"><strong className="single-amount">{yen(taxIncluded(gymConfig.membership[2].femalePriceTaxNote))}</strong><span className="fee-card-more">{t("詳しく見る")} →</span></div></Link></li>
      <li className="fee-row"><Link className="fee-row-link" href="/schedule#price-plans"><div className="fee-name"><h4>{t("ジム掛け持ち")}</h4><p>{t("男性限定・月4回")}</p></div><div className="fee-row-price"><strong className="single-amount">{yen(taxIncluded(gymConfig.dualGymOffer.priceTaxNote))}</strong><span className="fee-card-more">{t("詳しく見る")} →</span></div></Link></li>
    </ul><p className="fine-print">{t("表示は1か月あたりの税込会費です。")}</p>
    <h3 className="fee-heading">{t("キッズ・親子キッズ")}</h3><ul className="fee-rows">{gymConfig.kidsMembership.map(plan => <li className="fee-row" key={plan.name}><Link className="fee-row-link" href="/schedule#price-plans"><div className="fee-name"><h4>{t(plan.name)}</h4>{plan.name === "親子キック会員" && <p>{t("2名まで / 月")}</p>}</div><div className="fee-row-price"><strong className="single-amount">{yen(taxIncluded(plan.priceTaxNote))}</strong><span className="fee-card-more">{t("詳しく見る")} →</span></div></Link></li>)}</ul>
    <h3 className="fee-heading">{t("月会費以外")}</h3><ul className="fee-rows">
      <li className="fee-row"><div className="fee-row-link"><div className="fee-name"><h4>{t("入会金")}</h4><p>{t("キャンペーン中は無料（当日入会などの条件は上記参照）")}</p></div><strong className="single-amount">{yen(taxIncluded(gymConfig.joinFeeTaxNote))}</strong></div></li>
      <li className="fee-row"><div className="fee-row-link"><div className="fee-name"><h4>{t("体験料")}</h4><p>{t("インスタフォローで無料")}</p></div><strong className="single-amount">{yen(gymConfig.trialLesson.priceNumber)}</strong></div></li>
    </ul><TrialNudge />
  </div></section>;
}
