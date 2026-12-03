import { motion } from "framer-motion";
import { SiLine } from "react-icons/si";
import { gymConfig } from "@/lib/gymConfig";
import { useT } from "@/lib/i18n";

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] } },
};

// 男性限定「ジム掛け持ちプラン」（月8回コース限定）。女性限定の3回体験カードと同じ作りのキャンペーンカード
export default function MenDualGymCard() {
  const t = useT();
  const eightTimes = gymConfig.membership.find((m) => m.name === "月8回会員");
  const offer = gymConfig.dualGymOffer;
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={fadeInUp}
      className="rounded-3xl overflow-hidden mb-6 w-full"
      style={{ background: "#ffffff", border: "2.5px solid #1B8A9A", boxShadow: "0 14px 40px -16px rgba(23,96,110,0.4)", position: "relative" }}
    >
      <div style={{ position: "absolute", top: 16, right: -42, transform: "rotate(45deg)", background: "linear-gradient(90deg,#17606E,#1B8A9A)", color: "#fff", fontSize: 11, fontWeight: 900, letterSpacing: "0.1em", padding: "5px 44px", boxShadow: "0 4px 10px -3px rgba(0,0,0,0.3)", zIndex: 2 }}>
        {t("男性限定")}
      </div>
      <div className="px-6 pt-6 pb-6 text-center" style={{ background: "linear-gradient(135deg, #17606E 0%, #1B8A9A 100%)" }}>
        <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
          <span style={{ background: "#ffffff", color: "#17606E", fontSize: 12, fontWeight: 900, padding: "4px 14px", borderRadius: 999, letterSpacing: "0.04em" }}>{t("👨 男性限定")}</span>
          <span style={{ background: "rgba(255,255,255,0.2)", color: "#ffffff", fontSize: 12, fontWeight: 900, padding: "4px 14px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.5)", letterSpacing: "0.04em" }}>{t("月8回コース限定")}</span>
        </div>
        <p style={{ color: "#ffffff", fontSize: "clamp(20px,3vw,26px)", fontWeight: 800, letterSpacing: "0.02em" }}>{t("ジム掛け持ちプラン")}</p>
        <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 14, fontWeight: 700, marginTop: 8 }}>
          {t("通常")} <span style={{ textDecoration: "line-through" }}>{eightTimes?.malePrice}</span> {t("が")}
        </p>
        <div className="flex items-baseline justify-center gap-2" style={{ marginTop: 2 }}>
          <span style={{ color: "#ffffff", fontSize: "clamp(38px,6vw,58px)", fontWeight: 900, fontFamily: "Oswald, sans-serif", textShadow: "0 2px 8px rgba(10,50,60,0.3)" }}>{offer.price}</span>
          <span style={{ color: "#ffffff", fontSize: 14, fontWeight: 800 }}>{t("/ 月")}</span>
        </div>
        <p style={{ color: "rgba(255,255,255,0.9)", fontSize: 13, fontWeight: 700, marginTop: 4 }}>{t(offer.priceTaxNote)}</p>
      </div>
      <p style={{ color: "#A99C92", fontSize: 11, padding: "14px 20px 4px", textAlign: "center" }}>{t("※月8回コース限定のプランです。")}</p>
      <p style={{ color: "#A99C92", fontSize: 11, padding: "0 20px 0", textAlign: "center" }}>{t("※他ジムの会員証を毎月ご提示いただくことが条件です。")}</p>
      <div style={{ padding: "0 20px 20px" }}>
        <a
          href={gymConfig.sns.line}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 14, background: "#06C755", color: "#ffffff", fontWeight: 900, fontSize: 14, padding: "11px 20px", borderRadius: 999 }}
        >
          <SiLine style={{ width: 18, height: 18 }} />
          {t("LINEで簡単予約")}
        </a>
      </div>
    </motion.div>
  );
}
