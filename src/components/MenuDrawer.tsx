import { useEffect, useRef, type KeyboardEvent } from "react";
import { Link, useLocation } from "wouter";
import { Phone, X } from "lucide-react";
import { SiInstagram, SiLine } from "react-icons/si";
import { LangToggle, navLinks } from "@/components/Navigation";
import { gymConfig } from "@/lib/gymConfig";
import { useT } from "@/lib/i18n";
import "./MenuDrawer.css";

// Everything behind the drawer is made inert while it is open.
const BACKGROUND = "header, main, footer, .tk-mobile-bar";

export default function MenuDrawer({ open, onClose, onNavigate }: { open: boolean; onClose: () => void; onNavigate: () => void }) {
  const t = useT();
  const [location] = useLocation();
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const navigate = useRef(onNavigate);
  useEffect(() => { navigate.current = onNavigate; });

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const background = Array.from(document.querySelectorAll<HTMLElement>(BACKGROUND));
    root.style.overflow = "hidden";
    background.forEach((element) => { element.inert = true; });
    closeRef.current?.focus({ preventScroll: true });
    // The header shows its own links from 1280px, so the drawer closes there.
    const wide = window.matchMedia("(min-width: 1280px)");
    const onWide = () => { if (wide.matches) navigate.current(); };
    wide.addEventListener("change", onWide);
    return () => {
      wide.removeEventListener("change", onWide);
      root.style.overflow = overflow;
      background.forEach((element) => { element.inert = false; });
    };
  }, [open]);

  const trapFocus = (event: KeyboardEvent) => {
    if (event.key !== "Tab" || !panelRef.current) return;
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>("a[href], button"));
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  return (
    <div
      id="site-mobile-menu"
      className={`menu-drawer${open ? " is-open" : ""}`}
      role="dialog"
      aria-modal={open || undefined}
      aria-hidden={!open}
      aria-label={t("メニュー")}
      inert={!open}
      onKeyDown={trapFocus}
    >
      <div className="menu-drawer-planes" aria-hidden="true"><i /><i /><i /><i /></div>
      <nav className="menu-drawer-panel" ref={panelRef} aria-label={t("メニュー")}>
        <button ref={closeRef} type="button" className="menu-drawer-close" onClick={onClose}>{t("閉じる")}<X aria-hidden="true" /></button>
        <div className="menu-drawer-links">
          {navLinks.map((link, index) => (
            <div className="menu-drawer-item" key={link.href} style={{ transitionDelay: open ? `${0.4 + index * 0.06}s` : "0s" }}>
              <Link
                href={link.href}
                onClick={onNavigate}
                aria-current={location === link.href ? "page" : undefined}
                data-testid={`link-mobile-${link.href.replace("/", "") || "home"}`}
              >
                {t(link.label)}
              </Link>
            </div>
          ))}
          <div className="menu-drawer-actions">
            <a className="tk-line-button menu-drawer-line" href={gymConfig.sns.line} target="_blank" rel="noopener noreferrer" onClick={onNavigate} data-testid="button-menu-line"><SiLine aria-hidden="true" /><span>{t("LINEで無料体験")}</span></a>
            <a className="menu-drawer-instagram" href={gymConfig.sns.instagram} target="_blank" rel="noopener noreferrer"><SiInstagram aria-hidden="true" /><span>{t("インスタグラムはこちら")}</span></a>
            <div className="menu-drawer-foot">
              <a href={`tel:${gymConfig.phone}`}><Phone aria-hidden="true" />{gymConfig.phone}</a>
              <LangToggle className="menu-drawer-lang" />
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
}
