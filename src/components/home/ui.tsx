import { Fragment, type ReactNode } from "react";
import { SiLine } from "react-icons/si";
import { gymConfig } from "@/lib/gymConfig";
import { useLang, useT } from "@/lib/i18n";

export function Heading({ phrases, id }: { phrases: string[]; id?: string }) {
  const t = useT();
  const { lang } = useLang();
  return <h2 id={id} data-reveal>{phrases.map((phrase, i) => <Fragment key={phrase}>{i > 0 && lang === "en" ? " " : null}<span className="phrase"><span style={{ animationDelay: `${i * .12}s` }}>{t(phrase)}</span></span></Fragment>)}</h2>;
}
export function LineButton({ testId, children }: { testId?: string; children?: ReactNode }) {
  const t = useT();
  return <a className="tk-line-button" href={gymConfig.sns.line} target="_blank" rel="noopener noreferrer" data-testid={testId}><SiLine aria-hidden="true" /><span>{children ?? t("LINEで無料体験を予約する")}</span><span className="send-circle" aria-hidden="true">➤</span></a>;
}
export function TrialNudge() {
  const t = useT();
  return <div className="trial-nudge"><p className="trial-nudge-text">{t("決めるのは、体験してから。")}</p><LineButton /><p>{t("インスタフォローで体験無料。無理な勧誘はありません。")}</p></div>;
}
