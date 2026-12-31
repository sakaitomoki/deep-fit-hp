import { motion, useReducedMotion } from "framer-motion";
import { SiLine } from "react-icons/si";
import LineDemo from "@/components/LineDemo";
import { gymConfig } from "@/lib/gymConfig";
import { useT } from "@/lib/i18n";

const ease = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number];
const fadeInLeft = { hidden: { opacity: 0, x: -60 }, visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease } } };
const fadeInRight = { hidden: { opacity: 0, x: 60 }, visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease } } };

const steps = [
  { title: "友だち追加", text: "ボタンを押して追加" },
  { title: "「体験希望」を押す", text: "メニューの「ここをタップ」を押すだけ" },
  { title: "日時を2つ送る", text: "スタッフの返事が来たら予約完了" },
];

// キャンペーンのすぐ下に置く「LINEでの体験予約の方法」。手順と、実際のやり取りを再現したスマホを並べる
export default function LineBookingSection() {
  const t = useT();
  const reduceMotion = useReducedMotion();
  return (
    <section className="py-20 lg:py-28 overflow-hidden" style={{ background: "linear-gradient(135deg, #06C755 0%, #04A344 100%)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInLeft}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 shadow-md">
                <SiLine className="w-6 h-6 text-[#06C755]" />
              </div>
              <p className="text-white/80 text-xs tracking-[0.3em] uppercase">{t("LINE予約の方法")}</p>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-8 leading-tight">
              {t("体験予約は、")}<br />{t("LINEで完結。")}
            </h2>

            <ol className="flex flex-col gap-3 mb-8">
              {steps.map((step, i) => (
                <li key={step.title} className="flex items-center gap-4 rounded-2xl bg-white/15 border border-white/25 px-4 py-3.5">
                  <span className="flex w-10 h-10 shrink-0 items-center justify-center rounded-full bg-white text-[#06A04A] font-bold text-lg" style={{ fontFamily: "Oswald, sans-serif" }}>{i + 1}</span>
                  <span className="min-w-0">
                    <b className="block text-white text-base sm:text-lg font-bold leading-snug">{t(step.title)}</b>
                    <span className="block text-white/85 text-sm leading-snug mt-0.5">{t(step.text)}</span>
                  </span>
                </li>
              ))}
            </ol>

            <div className="flex flex-col items-start gap-2">
              <a
                href={gymConfig.sns.line}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="button-line-add"
                className="inline-flex items-center justify-center gap-2 bg-white text-[#06A04A] font-bold px-7 py-3.5 rounded-full text-base transition-all duration-200 hover:scale-105 shadow-lg"
              >
                <SiLine className="w-5 h-5" />
                {t("LINEで無料体験を予約する")}
              </a>
              <p className="text-white/85 text-sm">{t("電話もフォームもいりません。見学だけでもOKです。")}</p>
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true }}
            variants={reduceMotion ? undefined : fadeInRight}
            className="flex min-w-0 justify-center"
          >
            <LineDemo />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
