import { useLang, useT } from "@/lib/i18n";

// 女性限定 3回体験カードのキャッチコピー。日本語はスマホ幅で「を」の後ろで改行し、1文字だけ残る折り返しを防ぐ
export default function WomenTrialCatch() {
  const t = useT();
  const { lang } = useLang();
  if (lang === "ja") {
    return (
      <>
        ジムの雰囲気を<br className="sm:hidden" />もっと知りたい方へ
      </>
    );
  }
  return <>{t("ジムの雰囲気をもっと知りたい方へ")}</>;
}
