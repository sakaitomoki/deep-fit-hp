import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import LineDemo, { type LineDemoStep } from "@/components/LineDemo";
import { gymConfig } from "@/lib/gymConfig";
import { useLang, useT } from "@/lib/i18n";
import "./LineBookingSection.css";

const steps = [
  { title: "友だち追加", text: "ボタンを押して追加" },
  { title: "「体験希望」を押す", text: "メニューの「ここをタップ」を押すだけ" },
  { title: "日時を2つ送る", text: "スタッフの返事が来たら予約完了" },
];

export default function LineBookingSection() {
  const t = useT();
  const { lang } = useLang();
  const [step, setStep] = useState<LineDemoStep>(-1);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingVisible = useInView(headingRef, { amount: 0.08 });

  return (
    <section className="how-sim" id="how" aria-labelledby="how-title" lang={lang}>
      <div className="how-layout">
        <h2 id="how-title" ref={headingRef} className={headingVisible ? "is-visible" : undefined}>
          <span className="how-phrase"><span className="how-rise">{t("体験予約は、")}</span></span>
          {lang === "en" ? " " : null}
          <span className="how-phrase"><span className="how-rise">{t("LINEで完結。")}</span></span>
        </h2>
        <ol className="how-steps">
          {steps.map((item, index) => (
            <li
              key={item.title}
              className={index === step ? "is-current is-active" : index < step ? "is-done" : undefined}
              aria-current={index === step ? "step" : undefined}
            >
              <b>{t(item.title)}</b>
              <span>{t(item.text)}</span>
            </li>
          ))}
        </ol>
        <LineDemo onStepChange={setStep} />
        <div className="how-action">
          <a
            className="how-button"
            href={gymConfig.sns.line}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="button-line-add"
          >
            <span className="how-button-label">
              <svg className="how-button-icon" aria-hidden="true" viewBox="0 0 48 44">
                <path fill="currentColor" d="M24 2C11.3 2 1 9.8 1 19.5c0 8.6 8.1 15.8 19 17.2l-1.2 5.1c-.2.8.4 1.3 1.1.9C26.8 39 47 29 47 19.5 47 9.8 36.7 2 24 2Z" />
                <g fill="var(--line-icon-ink)"><path d="M9 14h2v9h5v2H9Z M18 14h2v11h-2Z M22 25V14h2l5 7v-7h2v11h-2l-5-7v7Z M33 14h7v2h-5v2.5h4.5v2H35V23h5v2h-7Z" /></g>
              </svg>
              <span>{t("LINEで無料体験")}</span>
            </span>
          </a>
          <p>{t("インスタフォローで体験無料。電話もフォームもいりません。")}</p>
        </div>
      </div>
    </section>
  );
}
