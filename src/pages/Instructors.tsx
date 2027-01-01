import { useEffect, useRef } from "react";
import { Award, Medal } from "lucide-react";
import SEO from "@/components/SEO";
import { Heading, LineButton } from "@/components/home/ui";
import { seoConfig } from "@/lib/gymConfig";
import { useLang, useT } from "@/lib/i18n";
import "./instructors.css";

const instructors = [
  {
    nameJa: "坂井 友貴",
    nameEn: "TOMOKI SAKAI",
    role: "代表 / ヘッドトレーナー",
    specialties: ["キックボクシング", "ボクシング"],
    record: "指導歴10年以上",
    bio: "10年以上のキックボクシング・ボクシング指導経験を持つDEEP.FITの代表。元プロボクサーとして培った技術と経験を活かし、初心者からベテランまで幅広い層に対応した実践的な指導を行う。「楽しみながら強くなれる環境を作ることが私の使命です。」",
    achievements: [
      "元プロボクサー",
      "元プロキックボクサー",
      "フィットネス指導歴10年以上",
    ],
    image: "/images/instructor-sakai.webp",
    width: 803, height: 1698,
  },
  {
    nameJa: "natuki",
    nameEn: "NATSUKI",
    role: "チーフインストラクター",
    specialties: ["フィットネスキック", "ダイエット指導"],
    record: "指導歴8年",
    bio: "女性目線のフィットネスプログラムを専門とする。女性や初心者でも無理なく楽しめるクラスを担当。栄養士の資格も持ち、食事指導も含めたトータルサポートが得意。「体を動かすことを、もっと日常にしてほしい。そのお手伝いをするのが私の仕事です。」",
    achievements: [
      "アマチュアキックボクサー",
      "フィットネスインストラクター資格保有",
    ],
    image: "/images/instructor-natsuki.webp",
    width: 1046, height: 1565,
  },
  {
    nameJa: "森田 陸斗",
    nameEn: "RIKUTO MORITA",
    role: "トレーナー",
    specialties: ["キックボクシング", "フィットネス指導"],
    record: "プロ戦績 10戦6勝",
    bio: "現役プロキックボクサーとして活躍しながらDEEP.FITのトレーナーを務める。本格的なキックボクシングの技術をベースに、楽しく続けられるフィットネス指導が好評。初心者の方でも無理なく始められるよう、一人ひとりのペースに合わせた丁寧なサポートを心がけている。「一緒に楽しく体を動かして、健康な毎日を作りましょう！」",
    achievements: [
      "現役プロキックボクサー",
      "プロ戦績 10戦6勝",
    ],
    image: "/images/instructor-morita.webp",
    width: 1045, height: 1567,
  },
];

export default function Instructors() {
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
    <SEO title={seoConfig.pages.instructors.title} description={seoConfig.pages.instructors.description} path="/instructors" />
    <div className="tk-instructors" ref={root} lang={lang}>
      <section className="instructors-hero">
        <img className="hero-photo" src="/images/class-personal.webp" alt="" width={1200} height={840} />
        <img className="hero-decoration" src="/images/instructors-hero-bg.webp" alt="" width={1200} height={800} />
        <div className="page-container" data-reveal><p className="eyebrow">Our Instructors</p><h1>{t("インストラクター紹介")}</h1><p className="hero-lead">{t("経験豊富なインストラクターが、あなたの目標達成を全力でサポートします。")}</p></div>
      </section>

      <div className="trainer-list">{instructors.map((inst, i) => <section className={`trainer trainer-${i}`} key={inst.nameEn} aria-labelledby={`trainer-${i}-title`}>
        <div className="trainer-field" aria-hidden="true" /><span className="trainer-name" aria-hidden="true">{inst.nameEn}</span>
        <div className="page-container trainer-layout">
          <figure className="trainer-portrait" data-testid={`img-instructor-${i}`} data-reveal>
            <img src={inst.image} width={inst.width} height={inst.height} alt={t("DEEP.FITインストラクター") + " " + t(inst.nameJa) + "（" + t(inst.role) + "）"} loading="lazy" />
            <figcaption><span>{inst.nameEn}</span><span>{t(inst.role)}</span></figcaption>
          </figure>
          <div className="trainer-copy" data-reveal>
            <p className="trainer-index">TRAINER / {String(i + 1).padStart(2, "0")}</p>
            <ul className="specialties">{inst.specialties.map(item => <li key={item}>{t(item)}</li>)}</ul>
            <h2 id={`trainer-${i}-title`}>{t(inst.nameJa)}</h2><p className="trainer-role">{t(inst.role)}</p>
            <p className="trainer-record"><Medal aria-hidden="true" />{t(inst.record)}</p>
            <p className="trainer-bio">{t(inst.bio)}</p>
            <div className="achievements"><h3><Award aria-hidden="true" />{t("主な実績")}</h3><ul>{inst.achievements.map(item => <li key={item}>{t(item)}</li>)}</ul></div>
          </div>
        </div>
      </section>)}</div>

      <section className="booking section-space"><div className="page-container">
        <p className="eyebrow">Join Us</p><Heading phrases={["一緒にトレーニングしませんか？"]} />
        <p className="booking-lead">{t("経験豊富なインストラクターが、あなたの目標達成を全力でサポートします。")}</p>
        <p className="booking-message">{t("LINEで「体験希望」をタップするだけ。スタッフが日時をご案内します。")}</p>
        <LineButton testId="button-cta-instructors">{t("無料体験を予約する")}</LineButton>
        <p className="fine-print">{t("体験料は通常2,000円。インスタフォローで無料です。")}</p><p>{t("インスタフォローで体験無料。無理な勧誘はありません。")}</p>
      </div></section>
    </div>
  </>;
}
