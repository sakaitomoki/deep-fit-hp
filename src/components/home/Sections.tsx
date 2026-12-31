import { Fragment } from "react";
import { Link } from "wouter";
import { SiInstagram } from "react-icons/si";
import ScheduleBoard from "@/components/ScheduleBoard";
import { gymConfig } from "@/lib/gymConfig";
import { useT } from "@/lib/i18n";
import faq from "@/lib/homeFaq.json";
import { testimonials } from "./data";
import { Heading, LineButton } from "./ui";

const worries = [
  ["運動が久しぶりで不安", "運動が久しぶりの方、はじめての方も多数。ペースに合わせて無理なく始められます。"],
  ["ついていけるか心配", "一人ひとりのレベルに合わせて動きを調整できます。無理のない強度から、少しずつステップアップ。"],
  ["女性ひとりで通えるか不安", "女性が多く通うジムです。おひとりでの参加も歓迎。見学だけでもOKです。"],
];
export function Reassurance() {
  const t = useT();
  return <>
    <section className="reassurance section-space"><div className="tk-container"><Heading phrases={["こんな悩み、", "ありませんか。"]} /><ul className="worry-list">{worries.map(([worry, answer]) => <li key={worry} data-reveal><h3>{t(worry)}</h3><p>{t(answer)}</p></li>)}</ul><p className="reassurance-note">{t("無理な勧誘なし。まずは、ジムの雰囲気を見に来てください。")}</p></div></section>
    <section className="numbers section-space"><div className="tk-container"><Heading phrases={["はじめてでも、", "続けやすい。"]} /><div className="number-layout"><div className="stat" data-reveal><p className="stat-value">10<span>{t("年以上")}</span></p><p>{t("代表トレーナーの指導歴")}</p></div><div className="stat" data-reveal><p className="stat-value"><span>{t("20代〜")}</span>70<span>{t("代")}</span></p><p>{t("会員の年齢")}</p></div></div></div><img className="numbers-person" src="/images/home-cut-bell.webp" width="628" height="1500" alt="" loading="lazy" /></section>
    <section className="app-story section-space" id="app"><div className="tk-container"><Heading phrases={["行く前に、", "アプリでわかる。"]} /><div className="app-layout"><div><h3>{t("混雑を予測して、快適に。")}</h3><p>{t("来訪予定人数をもとに、時間帯ごとの混雑状況をアプリでチェックできます。空いている時間を選んで、快適にトレーニングしましょう。")}</p><ol className="app-features">{[["混雑予測", "来訪予定人数から、時間帯ごとの混雑を予測"], ["入館キー", "入館キーやスケジュール確認もアプリ内で完結"], ["スケジュール確認", "通う前に、クラスの時間をチェック。"]].map(([title, text]) => <li key={title} data-reveal><h4>{t(title)}</h4><p>{t(text)}</p></li>)}</ol></div><img src="/images/app-congestion-screenshot.webp" alt={t("会員アプリの混雑見込み画面")} width="700" height="868" loading="lazy" /></div></div></section>
  </>;
}
const classes = [
  { id: "class-fitness", type: "fitness", title: "フィットネス", tag: "初心者向け", word: "FITNESS", text: "有酸素運動とキックボクシングの要素を組み合わせた人気クラス。楽しく体を動かしながら、ダイエットや体力向上を目指せます。", image: "/images/home-cut-rope.webp", width: 990, height: 1300 },
  { id: "class-free", type: "free", title: "フリー", tag: "自分のペースで", word: "FREE", text: "クラスの合間に、自分のペースでトレーニング。会員様の同伴のみドロップイン可（1回1,100円）。", image: "/images/home-cut-medball.webp", width: 1108, height: 1500 },
  { id: "class-circuit", type: "circuit", title: "サーキット・対人", tag: "土曜19:30〜21:00・ドロップイン可", word: "CIRCUIT", text: "土曜の夜はサーキット・対人クラス。ドロップインでも参加できます（1回1,100円）。", image: "/images/home-cut-punch.webp", width: 1129, height: 1500 },
  { id: "class-personal", type: "personal", title: "パーソナル", tag: "予約制", word: "PERSONAL", text: "マンツーマンで目標に合わせたプログラムを提供。ダイエット、筋力アップ、技術向上など、一人ひとりに最適な指導を行います。", image: "/images/class-personal-squat.webp", width: 900, height: 1273 },
  { id: "class-kids", type: "kids", title: "キッズ・親子キッズ", tag: "お子様向け", word: "KIDS", text: "お子様向けの楽しいクラス。月・水・金曜15:00〜17:00、火曜15:00〜18:00に実施。土曜14:00〜15:00は保護者も一緒に参加できる「親子キッズクラス」も開催しています。", image: "/images/class-kids-poster.webp", width: 720, height: 1280 },
];
export function Classes() {
  const t = useT();
  return <><section className="classes" id="classes"><div className="class-intro section-space"><div className="tk-container"><Heading phrases={["目的で選べる", "通い方。"]} /></div></div><div className="class-stack">{classes.map((item, i) => <Fragment key={item.id}><span id={item.id} className="class-anchor" aria-hidden="true" /><article className={`class-field class-${item.type}`} data-testid={`card-class-${i}`}><div className="class-surface" aria-hidden="true"><span className="class-word">{item.word}</span>{item.type === "personal" ? <div className="class-photo-window"><img className="class-image" src={item.image} width={item.width} height={item.height} alt="" loading="lazy" /></div> : <img className="class-image" src={item.image} width={item.width} height={item.height} alt="" loading="lazy" />}</div><div className="class-copy" data-reveal><p className="class-tag">{t(item.tag)}</p><h3>{t(item.title)}</h3><p>{t(item.text)}</p></div></article></Fragment>)}</div><div className="tk-container class-details"><Link className="text-link" href="/schedule" data-testid="button-view-all-classes">{t("全てのクラスを見る")} →</Link></div></section>
    <section className="home-schedule section-space" id="timetable"><div className="tk-container"><Heading phrases={["1週間の", "タイムスケジュール"]} /><ScheduleBoard /><p className="schedule-home-note">{t("パーソナルは予約制。サーキット・対人は土曜19:30〜21:00、ドロップイン可（1回1,100円）。")}</p><p>{t("定休日：")}{t(gymConfig.hours.closed)}</p><p><Link className="text-link" href="/schedule#timetable">{t("時間割・クラスの詳細を見る")} →</Link></p></div></section>
  </>;
}
export function Trainer() {
  const t = useT();
  return <section className="trainer section-space" id="trainer"><div className="trainer-yellow" aria-hidden="true" /><span className="trainer-name" aria-hidden="true">{t("坂井")}</span><div className="tk-container"><Heading phrases={["教えるのは、", "元プロの代表です。"]} /><div className="trainer-layout"><div className="trainer-copy" data-reveal><h3>{t("坂井 友貴")}</h3><p className="trainer-role">{t("代表 / ヘッドトレーナー")}</p><p>{t("元プロボクサー・元プロキックボクサー")}</p><p>{t("指導歴10年以上")}</p><p className="trainer-bio">{t("初心者からベテランまで、一人ひとりに合わせた指導を行います。")}</p><blockquote>{t("楽しみながら強くなれる環境を作ることが私の使命です。")}</blockquote><Link className="text-link" href="/instructors">{t("トレーナーをもっと知る")} →</Link></div><img src="/images/instructor-sakai.webp" width="803" height="1698" alt={t("代表の坂井友貴")} loading="lazy" /></div></div></section>;
}
export function Voices() {
  const t = useT();
  return <section className="voices section-space"><div className="tk-container"><Heading phrases={["実際に通っている", "方の声。"]} /><a className="text-link reviews-link" href="https://share.google/1zfUwy6IddgxUQffi" target="_blank" rel="noopener noreferrer" data-testid="link-google-reviews">{t("Googleの口コミを見る")} ↗</a><div className="voice-list">{testimonials.map(item => <figure key={item.meta} data-reveal><figcaption>{t(item.meta)}</figcaption><blockquote>{t(item.text)}</blockquote></figure>)}</div></div></section>;
}
export function FAQ() {
  const t = useT();
  return <section className="faq section-space" id="faq"><div className="tk-container"><Heading phrases={["よくある質問"]} /><div className="faq-list">{faq.map(item => <details className="faq-item" key={item.question}><summary><h3>{t(item.question)}</h3><span aria-hidden="true" /></summary><div className="faq-answer"><p>{t(item.answer)}</p></div></details>)}</div></div></section>;
}
export function Store() {
  const t = useT();
  return <section className="store section-space" id="store"><div className="tk-container"><Heading phrases={["尼崎店の", "店舗情報"]} /><dl className="store-details"><div><dt>{t("住所")}</dt><dd>{t(gymConfig.address)}</dd></div><div><dt>{t("アクセス")}</dt><dd>{gymConfig.access.map(item => <p key={item}>{t(item)}</p>)}</dd></div><div><dt>{t("営業時間")}</dt><dd>{gymConfig.hoursDisplay.filter(item => item.label !== "定休日").map(item => <p className="store-hours" key={item.label}><span>{t(item.label)}</span><span>{t(item.time)}</span></p>)}</dd></div><div><dt>{t("定休日")}</dt><dd>{t(gymConfig.hoursDisplay.find(item => item.label === "定休日")!.time)}</dd></div><div><dt>{t("電話")}</dt><dd><a href={`tel:${gymConfig.phone}`}>{gymConfig.phone}</a></dd></div></dl><iframe className="store-map" src={gymConfig.googleMapsUrl} title={t("DEEP.FIT 地図")} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" /></div></section>;
}
export function InstagramBand() {
  const t = useT();
  return <section className="instagram-band"><div className="tk-container instagram-band-inner"><div><Heading phrases={["実際の雰囲気は、", "Instagramで。"]} /><p>{t("練習風景や日常の様子を公開中。")}</p><p className="instagram-handle">@deep.amagasaki</p><p className="instagram-offer">{t("フォローで体験料2,000円 → 無料")}</p></div><a className="instagram-white-button" href={gymConfig.sns.instagram} target="_blank" rel="noopener noreferrer" data-testid="button-instagram"><SiInstagram aria-hidden="true" />{t("Instagramを見る")} ↗</a></div></section>;
}
export function FirstVisit() {
  const t = useT();
  return <section className="first-visit section-space"><div className="tk-container"><Heading phrases={["はじめての日は、", "これだけ。"]} /><div className="first-visit-layout"><div className="first-visit-free"><p>{t("体験料")}</p><p className="first-visit-price">¥0</p><p>{t("インスタフォローで無料")}</p></div><ul className="first-visit-list">{[["持ちものは、少しだけ", "動きやすい服装・タオル・飲み物。"], ["グローブは、無料で貸し出し", "買いそろえなくて平気です。"], ["無理な勧誘は、ありません", "体験してから、ゆっくりお考えください。"]].map(([title, text]) => <li key={title}><h3>{t(title)}</h3><p>{t(text)}</p></li>)}</ul></div></div></section>;
}
export function FinalReserve() {
  const t = useT();
  return <section className="final-reserve" id="reserve"><div className="closing-portraits" aria-hidden="true">{["rope", "medball", "punch"].map(item => <div className={`closing-plane closing-${item}`} key={item}><img src={`/images/home-cut-${item}.webp`} alt="" loading="lazy" width={item === "rope" ? 990 : item === "medball" ? 1108 : 1129} height={item === "rope" ? 1300 : 1500} /></div>)}</div><div className="closing-line section-space"><div className="tk-container closing-copy"><Heading phrases={["LINEで", "「体験希望」と", "送るだけ。"]} /><div><p>{t("友だち追加をして「体験希望」と送ると、スタッフが日時をご案内します。")}</p><LineButton testId="button-trial-lesson" /><p className="fine-print">{t("インスタフォローで体験料2,000円が無料。")}</p></div></div></div></section>;
}
