import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Phone } from "lucide-react";
import { gymConfig } from "@/lib/gymConfig";
import { useLang, useT } from "@/lib/i18n";

const deepFitLogo = "/images/deepfit-logo.webp";

const navLinks = [
  { href: "/", label: "ホーム" },
  { href: "/about", label: "DEEP.FITについて" },
  { href: "/schedule", label: "クラス・料金" },
  { href: "/kids", label: "キッズクラス" },
  { href: "/program", label: "ヨガ・ボクササイズ・アニマルフロー" },
  { href: "/gym-switch", label: "ジム乗り換え" },
  { href: "/instructors", label: "インストラクター" },
];

function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div className={`flex items-center rounded-full border border-white/20 overflow-hidden text-xs font-semibold ${className}`}>
      <button
        type="button"
        data-testid="lang-ja"
        onClick={() => setLang("ja")}
        className={`px-2.5 py-1 transition-colors ${lang === "ja" ? "bg-[#F2AC55] text-white" : "text-white/60 hover:text-white"}`}
      >
        JP
      </button>
      <button
        type="button"
        data-testid="lang-en"
        onClick={() => setLang("en")}
        className={`px-2.5 py-1 transition-colors ${lang === "en" ? "bg-[#F2AC55] text-white" : "text-white/60 hover:text-white"}`}
      >
        EN
      </button>
    </div>
  );
}

export default function Navigation({ mobileOpen, onMenuToggle, onMenuClose }: { mobileOpen: boolean; onMenuToggle: (opener: HTMLButtonElement) => void; onMenuClose: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [location] = useLocation();
  const t = useT();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    onMenuClose();
  }, [location]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        (scrolled || location === "/")
          ? "bg-black/52 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="w-full px-3 sm:px-6 lg:px-10 xl:px-14">
        <div className="flex items-center justify-between h-12 lg:h-14">
          <Link
            href="/"
            data-testid="link-logo"
            className="flex items-center shrink-0"
            style={{ marginTop: "-6px", marginBottom: "-6px" }}
          >
            <img
              src={deepFitLogo}
              alt="DEEP.FIT"
              data-testid="img-logo"
              width={88}
              height={88}
              className="h-[72px] lg:h-[88px] w-auto object-contain drop-shadow-lg"
            />
          </Link>

          <nav className="hidden xl:flex shrink-0 whitespace-nowrap items-center gap-0.5">
            {navLinks.map((link) => {
              const isActive = location === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  data-testid={`link-nav-${link.href.replace("/", "") || "home"}`}
                  className={`px-2 py-1.5 rounded text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? "text-[#EAA53B]"
                      : "text-white/60 hover:text-white/90"
                  }`}
                >
                  {t(link.label)}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <LangToggle className="hidden lg:flex shrink-0" />
            <a
              href={`tel:${gymConfig.phone}`}
              data-testid="button-phone"
              className="hidden lg:flex shrink-0 whitespace-nowrap items-center gap-2 bg-[#F2AC55] text-white px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
            >
              <Phone className="w-4 h-4" />
              {gymConfig.phone}
            </a>

            <button
              data-testid="button-mobile-menu"
              aria-label={t("メニュー")}
              onClick={event => onMenuToggle(event.currentTarget)}
              aria-expanded={mobileOpen}
              aria-controls="site-mobile-menu"
              className="xl:hidden text-white/70 hover:text-white p-1.5 rounded"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            id="site-mobile-menu"
            className="xl:hidden bg-black/95 backdrop-blur-md border-t border-white/8 overflow-y-auto max-h-[calc(100dvh-130px-env(safe-area-inset-bottom))]"
          >
            <div className="px-4 py-3 space-y-0.5">
              {navLinks.map((link) => {
                const isActive = location === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    data-testid={`link-mobile-${link.href.replace("/", "") || "home"}`}
                    onClick={onMenuClose}
                    className={`block px-4 py-2.5 rounded text-sm font-medium transition-all ${
                      isActive
                        ? "text-[#EAA53B]"
                        : "text-white/65 hover:text-white"
                    }`}
                  >
                    {t(link.label)}
                  </Link>
                );
              })}
              <a
                href={`tel:${gymConfig.phone}`}
                className="flex items-center gap-2 bg-[#F2AC55] text-white px-4 py-3 rounded-md text-sm font-medium mt-2"
              >
                <Phone className="w-3.5 h-3.5" />
                {gymConfig.phone}
              </a>
              <div className="pt-2 flex justify-center">
                <LangToggle />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
