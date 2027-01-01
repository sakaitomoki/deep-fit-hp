import SEO from "@/components/SEO";
import { Heading, LineButton } from "@/components/home/ui";
import { PageHero, PageLayout, InstagramLink } from "@/components/pages/PageLayout";
import { ProgramPrices } from "@/components/pages/DetailedPrices";
import { seoConfig, gymConfig } from "@/lib/gymConfig";
import { useT } from "@/lib/i18n";
import "./program.css";

export default function Program() {
  const t = useT();
  return <>
    <SEO title={seoConfig.pages.program.title} description={seoConfig.pages.program.description} path="/program" />
    <PageLayout page="program">
      <PageHero eyebrow="SPECIAL PROGRAMS" phrases={["イベントクラス"]} text="ヨガ・キックボクササイズ・アニマルフロー。気分や目的に合わせて、いつもと違うトレーニングを。" image="/images/program-hero-yoga.webp" video="/video/program-hero-yoga.mp4" alt="DEEP.FITのヨガプログラム">
        <LineButton testId="button-program-hero-line" inquiry>{t("LINEで問い合わせる")}</LineButton>
        <nav className="page-shortcuts" aria-label={t("このページのご案内")}><a href="#programs">{t("プログラム紹介")} ↓</a><a href="#program-prices">{t("開催・料金")} ↓</a></nav>
      </PageHero>
      <section id="programs" className="section-space"><div className="tk-container"><Heading phrases={["いつもと違う、", "自分に出会う。"]} /><p className="page-intro">{t("通常のクラスに加えて、ヨガ・キックボクササイズ・アニマルフローの特別プログラムを開催しています。気分や目的に合わせて、いつもと違うトレーニングもお楽しみください。")}</p>
        <div className="program-list">{gymConfig.programs.map((program, i) => <article key={program.name} className={`program-item program-item-${i}`} data-reveal><div className="program-photo"><img src={program.image} alt={t(program.name)} width="600" height="900" loading="lazy" /></div><div className="program-copy"><p className="program-number" aria-hidden="true">0{i + 1}</p><p className="program-english">{program.subtitle}</p><h3>{t(program.name)}</h3><p>{t(program.description)}</p></div></article>)}</div>
      </div></section>
      <section id="program-prices" className="section-space program-pricing"><div className="tk-container"><Heading phrases={["月に一度の、", "新しい楽しみ。"]} /><div className="page-split"><div><h3>{t("開催・料金")}</h3><p className="page-intro">{t(gymConfig.programPricing.schedule)}</p><ProgramPrices /></div><div className="program-booking" data-reveal><h3>{t("開催日のご案内")}</h3><p>{t("開催日はInstagramでご案内")}</p><InstagramLink>@deep.amagasaki</InstagramLink><p className="program-help">{t("参加したいプログラムや開催日のご質問は、LINEでお気軽にどうぞ。")}</p><LineButton testId="button-program-line" inquiry>{t("LINEで問い合わせる")}</LineButton><p className="page-note">{t("女性ひとりの参加や、初めての運動で不安なこともご相談ください。")}</p><a className="text-link" href={`tel:${gymConfig.phone}`} data-testid="button-program-phone">{gymConfig.phone}</a></div></div></div></section>
    </PageLayout>
  </>;
}
