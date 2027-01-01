import { Fragment, type ReactNode } from "react";
import { SiLine } from "react-icons/si";
import { gymConfig } from "@/lib/gymConfig";
import { useLang, useT } from "@/lib/i18n";

export function Heading({ phrases, id }: { phrases: string[]; id?: string }) {
  const t = useT();
  const { lang } = useLang();
  return <h2 id={id} data-reveal>{phrases.map((phrase, i) => <Fragment key={phrase}>{i > 0 && lang === "en" ? " " : null}<span className="phrase"><span style={{ animationDelay: `${i * .12}s` }}>{t(phrase)}</span></span></Fragment>)}</h2>;
}
// "inquiry" buttons skip the trial-booking dialog and open LINE directly.
export function LineButton({ testId, children, inquiry }: { testId?: string; children?: ReactNode; inquiry?: boolean }) {
  const t = useT();
  return <a className="tk-line-button" href={gymConfig.sns.line} target="_blank" rel="noopener noreferrer" data-testid={testId} data-line-inquiry={inquiry ? "" : undefined}><SiLine aria-hidden="true" /><span>{children ?? t("LINEで無料体験を予約する")}</span><span className="send-circle" aria-hidden="true">➤</span></a>;
}
export function TrialNudge({ text = "決めるのは、体験してから。" }: { text?: string } = {}) {
  const t = useT();
  return <div className="trial-nudge"><p className="trial-nudge-text">{t(text)}</p><LineButton /><p>{t("インスタフォローで体験無料。無理な勧誘はありません。")}</p></div>;
}

export const GOOGLE_REVIEWS_URL = "https://share.google/1zfUwy6IddgxUQffi";
// Google's four-colour "G" mark.
export function GoogleG({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>;
}
