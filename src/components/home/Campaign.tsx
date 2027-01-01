import { Fragment } from "react";
import { Link } from "wouter";
import { gymConfig } from "@/lib/gymConfig";
import { taxIncluded, yen } from "@/lib/price";
import { useLang, useT } from "@/lib/i18n";
import { Heading, LineButton } from "./ui";
import "./campaign.css";

const benefits = [
  { label: "特典①", title: "体験料", original: ["通常 2,000円"], note: "インスタフォローで無料" },
  { label: "特典②", title: "入会金", original: ["通常 11,000円（税込）"], note: "無料" },
  { label: "特典③", title: "翌月会費", original: ["通常 女性11,000円", "男性13,200円（税込）"], note: "無料" },
];
const lifetime = [
  { label: "女性フルタイム", normal: "通常11,000円 →", price: "¥9,900" },
  { label: "男性フルタイム", normal: "通常13,200円 →", price: "¥12,100" },
];
export default function Campaign() {
  const t = useT();
  return <section className="campaign-sale section-space" id="campaign"><div className="tk-container">
    <p className="eyebrow">HAPPY NEW YEAR 2027</p><p className="campaign-kicker">{t("2027 新春初売りキャンペーン")}</p>
    <Heading phrases={["2027年、", "カラダ作りの始まり。"]} />
    <div className="campaign-value campaign-foil"><p>{t("入会時のおトク額")}</p><strong>{t("最大26,200円")}</strong><p><span>{t("＋月会費 永年1,000円（税込1,100円）OFF")}</span>{" "}<span>{t("がずっと続きます")}</span></p></div>
    <h3 className="campaign-lead">{t("初売り4大特典")}</h3><p className="campaign-limit">{t("先着20名様限定。埋まり次第終了。")}</p>
    <p className="campaign-hint" aria-hidden="true">{t("横にスワイプで見る")} →</p>
    <ul className="campaign-vouchers">
      {benefits.map(item => <li className="campaign-voucher" key={item.label}><div className="campaign-ticket">
        <div className="campaign-ticket-main"><span className="campaign-number">{t(item.label)}</span><h3>{t(item.title)}</h3><p className="campaign-original">{item.original.map((line, i) => <Fragment key={line}>{i > 0 && <br />}{t(line)}</Fragment>)}</p><strong className="campaign-zero">¥0</strong></div>
        <p className="campaign-stub">{t(item.note)}</p>
      </div></li>)}
      <li className="campaign-voucher campaign-voucher-lifetime"><div className="campaign-ticket campaign-foil">
        <div className="campaign-ticket-main"><span className="campaign-number">{t("特典④")}</span><h3><span>{t("月会費が永年")}</span>{" "}<strong>{t("1,000円OFF！！")}</strong>{" "}<small>{t("（税込1,100円）")}</small></h3>
          <dl className="campaign-forever">{lifetime.map(item => <div key={item.label}><dt>{t(item.label)}</dt><dd>{t(item.normal)}<strong>{item.price}</strong>{t("ずっとこの月会費（税込）")}</dd></div>)}</dl></div>
        <p className="campaign-stub">{t("当日入会限定・先着20名")}</p>
      </div></li>
    </ul>
    <p className="campaign-assurance">{t("継続縛りなし・いつでも退会可")}</p><LineButton testId="button-home-offer-line" />
    <p className="fine-print">{t("体験後、当日入会でキャンペーン適用　※キャンペーンは予告なく終了する場合があります")}</p>
  </div></section>;
}

// Offers for people who already go to another gym (掛け持ち・乗り換え), shown after the LINE booking guide.
export function CampaignOffers() {
  const t = useT();
  const { lang } = useLang();
  return <section className="campaign-offers section-space" aria-labelledby="offers-title"><div className="tk-container">
    <Heading id="offers-title" phrases={["ほかのジムに", "通っている方へ。"]} />
    <p className="offers-hint" aria-hidden="true">{t("横にスワイプで比べる")} →</p>
    <ul className="offer-cards">
      <li className="offer-card" data-tone="ink">
        <div className="offer-body">
          <span className="small-tag">{t("男性限定・月4回コース")}</span><h3>{t("ジム掛け持ちプラン")}</h3><p>{t("週1回、筋トレとはまた違う運動を。")}</p>
          <p className="offer-price"><strong>{yen(taxIncluded(gymConfig.dualGymOffer.priceTaxNote))}</strong><span>{t("/ 月（税込）")}</span></p>
          <p className="offer-note">{t("※他ジムの会員証を毎月ご提示いただくことが条件です。")}</p><LineButton />
        </div>
      </li>
      <li className="offer-card" data-tone="blue">
        <div className="offer-body">
          <span className="small-tag">{t("会員証・アプリ画面のご提示で")}</span><h3>{lang === "en" ? t("ジム乗り換えキャンペーン") : <><span>ジム乗り換え</span><span>キャンペーン</span></>}</h3>
          <ul className="offer-perks">{["入会金無料", "翌月会費無料", "解約違約金 最大6,600円サポート"].map(item => <li key={item}>{t(item)}</li>)}</ul>
          <p className="offer-note">{t("※ご入会後、3ヶ月継続された方が対象です。")}</p><Link className="text-link" href="/gym-switch">{t("詳しくはこちら")} →</Link><LineButton />
        </div>
      </li>
    </ul><p className="campaign-contact"><a href={gymConfig.sns.line} target="_blank" rel="noopener noreferrer" data-testid="button-home-offer-contact">{t("ご不安な点などを相談する")} →</a><br />{t("返信は営業時間内に順次対応")}</p>
  </div></section>;
}
