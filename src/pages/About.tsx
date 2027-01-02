import { Fragment, useEffect, useRef } from "react";
import { CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import SEO from "@/components/SEO";
import { Heading, LineButton } from "@/components/home/ui";
import { seoConfig, gymConfig } from "@/lib/gymConfig";
import { useLang, useT } from "@/lib/i18n";
import "./about.css";

const features = [
  { image: "/images/about-feature-no-reservation.webp", width: 1000, height: 1000, alt: "「今日、時間あるし行こ」とDEEP.FITに通う女性のイラスト", title: "予約不要の通い放題", text: "フィットネスクラスは事前予約なしで通えます。フルタイム会員は通い放題で、その日の気分で好きなだけ。" },
  { image: "/images/about-feature-beginner.webp", width: 1000, height: 1000, alt: "「まずは構えから」とインストラクターと一緒に構えを学ぶ女性のイラスト", title: "女性・初心者も安心", text: "運動が久しぶりの方、はじめての方も多数。ペースに合わせて無理なく始められます。" },
  { image: "/images/about-member-age-chart.webp", width: 900, height: 985, alt: "DEEP.FITの会員年齢層グラフ", title: "20代〜70代の方が通っています", text: "幅広い世代の方が、それぞれのペースで一緒に汗を流しています。" },
];

const worries = [
  { image: "/images/about-worry-pace.webp", alt: "「今日は軽めでいきましょう」とインストラクターに声をかけられ、笑顔でバイクを漕ぐ女性のイラスト", title: "運動が続かなくて…", text: "動きに変化があるサーキットとミット打ちで、飽きずに通えます。『楽しい』が続ける理由になります。" },
  { image: "/images/about-worry-alone.webp", alt: "「1人で行くのは心細い」と話す女性を、インストラクターが「こんにちは！ご案内しますね」と迎えるイラスト", title: "ひとりで行くのは心細い…", text: "おひとりで通う方がたくさんいます。会員さん同士の雰囲気が良く、初めてでも馴染みやすいジムです。" },
  { image: "/images/about-worry-stamina.webp", alt: "「体力に自信がない」と話す女性に、インストラクターが「途中で休んでも大丈夫ですよ」と声をかけるイラスト", title: "体力に自信がない…", text: "一人ひとりのレベルに合わせて動きを調整できます。無理のない強度から、少しずつステップアップ。" },
];

const conceptCards = [
  { image: "/images/about-concept-kick.webp", position: "20% center", width: 540, height: 360, alt: "サンドバッグの前でハイキックを放つ女性", title: "キックボクシング", text: "パンチ・キックをミットやサンドバッグに打ち込む爽快感。ストレス発散にも。" },
  { image: "/images/about-concept-functional.webp", position: "40% center", width: 1414, height: 793, alt: "バトルロープに全力で取り組む女性", title: "ファンクショナルトレーニング", text: "バトルロープやメディシンボールなどを使い、日常動作につながる全身の動きを鍛えます。" },
];

const planChecks = [
  "フィットネスクラスは事前予約なしで通えます",
  "フルタイム会員は全時間帯・全クラス受け放題",
  "グローブ無料貸出・更衣室完備",
  "縛りなしで始められるスタンダードコースあり（継続でお得になる会員プランもあります）",
];

const flowSteps = [
  { image: "/images/about-flow-line.webp", alt: "スマホのLINEで「体験希望」をタップするだけで体験予約できるイラスト", title: "LINEで体験予約", text: "「体験希望」をタップするだけ。スタッフが返信します。" },
  { image: "/images/about-flow-trial.webp", alt: "インストラクターの持つミットにパンチを打つ女性のイラスト", title: "体験レッスン", text: "動きやすい服装と水分のみで体験できます。シューズはいりません。グローブは無料で貸し出します。" },
  { image: "/images/about-flow-join.webp", alt: "「ゆっくりご検討くださいね」とインストラクターが案内するイラスト", title: "ご入会（任意）", text: "体験後、当日入会でキャンペーンが適用されます。無理な勧誘はありません。" },
];

const equipment = [
  "バトルロープ",
  "自走式ランニングマシン",
  "エアロバイク",
  "オールインワンパワーラック",
  "ケトルベル",
  "各種ダンベル",
  "メディシンボール",
  "バーンマシン",
  "スキーエルゴ",
  "スレッドプッシュ",
  "スレッドプル",
  "ローエルゴ",
  "サンドバックランジ",
  "キックミット",
  "パンチミット",
  "グローブ無料貸出",
  "更衣室完備",
  "駐輪場ありバイク可",
];

export default function About() {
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
  return <>
    <SEO title={seoConfig.pages.about.title} description={seoConfig.pages.about.description} path="/about" />
    <div className="tk-about" ref={root} lang={lang}>
      <section className="about-hero">
        <div className="page-container hero-layout">
          <div className="hero-copy" data-reveal>
            <p className="eyebrow">About Us{lang === "ja" && <> / {t("DEEP.FITについて")}</>}</p>
            <h1><span>{t("キックボクシングフィットネス")}</span><span className="hero-cross">×</span><span>{t("ファンクショナルサーキット")}{lang === "en" ? " " : ""}<wbr />{t("トレーニング")}</span></h1>
            <p className="hero-lead">{t("尼崎で、女性も初心者も、60代の方も。無理なく続けられるジムです。")}</p>
          </div>
          <img src="/images/about-hero-triple.webp" alt="" width={1122} height={990} className="hero-image" />
        </div>
      </section>

      <section className="features section-space"><div className="page-container three-grid">
        {features.map((feature, i) => <article className="illustrated-card" key={feature.title} data-reveal>
          <p className="item-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</p>
          <img src={feature.image} alt={t(feature.alt)} width={feature.width} height={feature.height} loading="lazy" />
          <h2>{t(feature.title)}</h2><p>{t(feature.text)}</p>
        </article>)}
      </div></section>

      <section className="worries section-space"><div className="page-container">
        <p className="eyebrow">For You</p><Heading phrases={["こんな気持ち、", "ありませんか？"]} />
        <p className="section-lead">{t("はじめの不安は、みなさん同じです。")}</p>
        <div className="three-grid">{worries.map(worry => <article className="worry" key={worry.title} data-reveal>
          <h3>{t(worry.title)}</h3><img src={worry.image} alt={t(worry.alt)} width={1000} height={1000} loading="lazy" /><p>{t(worry.text)}</p>
        </article>)}</div>
        <p className="closing-note" data-reveal>{t("『ここに来ると元気になる』そんな場所でありたいと考えています。")}</p>
      </div></section>

      <section className="concept section-space"><div className="page-container">
        <p className="eyebrow">Concept</p><Heading phrases={["キックボクシング ×", "ファンクショナルトレーニング"]} />
        <div className="concept-grid">{conceptCards.map((card, i) => <Fragment key={card.title}>
          <article data-reveal><img src={card.image} alt={t(card.alt)} width={card.width} height={card.height} loading="lazy" style={{ objectPosition: card.position }} /><h3>{t(card.title)}</h3><p>{t(card.text)}</p></article>
          {i === 0 && <span className="concept-cross" aria-hidden="true">×</span>}
        </Fragment>)}</div>
        <p className="concept-summary" data-reveal>{t("ふたつを組み合わせたサーキットで、楽しく全身を動かす。新感覚フィットネスです。ダイエット・体力づくり・運動不足の解消に。")}</p>
      </div></section>

      <section className="plan section-space"><div className="page-container">
        <p className="eyebrow">Plan</p><Heading phrases={["予約不要の通い放題"]} /><p className="section-lead">{t("月額制。好きな時間に、好きなだけ。")}</p>
        <ul className="plan-checks">{planChecks.map(check => <li key={check} data-reveal><CheckCircle2 aria-hidden="true" /><span>{t(check)}</span></li>)}</ul>
        <p className="fine-print">{t("※体験レッスンとパーソナルトレーニングはご予約制です。")}</p>
        <div className="plan-actions"><Link href="/schedule" data-testid="button-plan-schedule" className="page-button">{t("料金・クラスを見る")} <span aria-hidden="true">→</span></Link><LineButton testId="button-plan-line" /></div>
        <p className="fine-print">{t("体験料は通常2,000円。インスタフォローで無料です。")}</p>
      </div></section>

      <section className="flow section-space"><div className="page-container">
        <p className="eyebrow">Flow</p><Heading phrases={["体験レッスンの流れ"]} />
        <ol className="three-grid flow-list">{flowSteps.map((step, i) => <li className="illustrated-card" key={step.title} data-reveal>
          <p className="step-number">STEP <b>{String(i + 1).padStart(2, "0")}</b></p><img src={step.image} alt={t(step.alt)} width={1000} height={1000} loading="lazy" /><h3>{t(step.title)}</h3><p>{t(step.text)}</p>
        </li>)}</ol>
        <div className="flow-action"><LineButton testId="button-flow-line" /><p className="fine-print">{t("インスタフォローで体験無料。無理な勧誘はありません。")}</p></div>
      </div></section>

      <section className="story section-space"><div className="page-container story-layout">
        <div><p className="eyebrow">Our Story</p><Heading phrases={["ジムの歩み"]} /></div>
        <div className="story-copy" data-reveal>
          <p>{t("DEEP.FITは、2026年4月に尼崎市長洲東通りにオープンしたキックボクシングフィットネスジムです。")}</p>
          <p className="story-quote">{t("「運動が苦手でも、楽しく続けられる場所を作りたい」")}</p>
          <p className="story-quote">{t("そんな想いからこのジムは生まれました。")}</p>
          <p>{t("キックボクシングとサーキットトレーニングを組み合わせたプログラムで、効率よく脂肪燃焼しながら、楽しくダイエットができるトレーニングを提供しています。")}</p>
          <p>{t("運動初心者の方や女性の方でも、安心して通える環境づくりを大切にしています。無理なく自分のペースでトレーニングできるので、初めての方でも安心です。")}</p>
          <p>{t("また、本格的にトレーニングをしたい方のために、パワーラックなどの本格的な設備もご用意しています。")}</p>
          <p>{t("ダイエット、体力づくり、ストレス発散まで。あなたの目的に合わせて、楽しく続けられるジムを目指しています。")}</p>
        </div>
      </div></section>

      <section className="facilities section-space"><div className="page-container">
        <p className="eyebrow">Facilities</p><Heading phrases={["施設・設備"]} />
        <p className="section-lead">{t("快適にトレーニングできる環境を整えています。必要な道具は無料でレンタルできるので、手ぶらでお越しいただけます。")}</p>
        <ul className="equipment-list">{equipment.map(item => <li key={item} data-reveal><CheckCircle2 aria-hidden="true" /><span>{t(item)}</span></li>)}</ul>
      </div></section>

      <section className="access section-space"><div className="page-container">
        <p className="eyebrow">Access</p><Heading phrases={["アクセス"]} />
        <div className="access-layout"><dl>
          <div><dt>{t("住所")}</dt><dd>{t(gymConfig.address)}</dd></div>
          <div><dt>{t("最寄駅")}</dt><dd>{gymConfig.access.map(item => <p key={item}>{t(item)}</p>)}</dd></div>
          <div><dt>{t("定休日")}</dt><dd>{t(gymConfig.hours.closed)}</dd></div>
        </dl><iframe src={gymConfig.googleMapsUrl} width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title={t("DEEP.FIT 地図")} /></div>
      </div></section>

      <section className="booking section-space"><div className="page-container">
        <Heading phrases={["まずは、", "体験してみませんか。"]} /><p className="booking-lead">{t("「体験希望」をタップするだけ。スタッフが返信します。")}</p>
        <LineButton /><p className="fine-print">{t("体験料は通常2,000円。インスタフォローで無料です。")}</p><p>{t("インスタフォローで体験無料。無理な勧誘はありません。")}</p>
      </div></section>
    </div>
  </>;
}
