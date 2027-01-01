import { useEffect, useRef, useState } from "react";
import { SiLine } from "react-icons/si";
import LineDemo from "@/components/LineDemo";
import { launchConfetti } from "@/lib/confetti";
import { gymConfig } from "@/lib/gymConfig";
import { useLang, useT } from "@/lib/i18n";
import "./LineBookingDialog.css";

// Every trial-booking button opens this dialog. Inquiry buttons (data-line-inquiry) go straight to LINE.
const BOOKING = "a.tk-line-button, a.how-button, a.tk-mobile-bar-line";

export default function LineBookingDialog() {
  const t = useT();
  const { lang } = useLang();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    // Without <dialog> support the buttons simply remain links to LINE.
    if (typeof dialogRef.current?.showModal !== "function") return;
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const button = (event.target as Element | null)?.closest?.<HTMLElement>(BOOKING);
      if (!button || button.dataset.lineInquiry !== undefined) return;
      event.preventDefault();
      const rect = button.getBoundingClientRect();
      // Keyboard activation has no pointer position, so the burst starts at the button itself.
      setOrigin(event.detail > 0 ? { x: event.clientX, y: event.clientY } : { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!origin || !dialog) return;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    const stopConfetti = launchConfetti(dialog, origin);
    return () => { stopConfetti(); root.style.overflow = overflow; };
  }, [origin]);

  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      className="line-dialog"
      lang={lang}
      aria-labelledby="line-dialog-title"
      aria-describedby="line-dialog-description"
      onClose={() => setOrigin(null)}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      {origin && (
        <div className="line-dialog-content">
          <div className="line-dialog-main">
            <h2 id="line-dialog-title">
              <span>{t("LINEで")}</span>{lang === "en" && " "}<span>{t("「体験希望」を")}</span>{lang === "en" && " "}<span>{t("タップするだけ")}</span>
            </h2>
            <p id="line-dialog-description">{t("友だち追加をして、トーク画面の下のメニューから「体験希望」をタップ。希望の日時を送ると、スタッフがお返事します。")}</p>
            <div className="line-dialog-mobile">
              <a className="line-dialog-button" href={gymConfig.sns.line} target="_blank" rel="noopener noreferrer" data-magnet data-testid="button-dialog-line"><SiLine aria-hidden="true" /><span>{t("LINEで無料体験")}</span></a>
              <p className="line-dialog-help">{t("LINEが開いたら、まず友だち追加を。")}</p>
            </div>
            <div className="line-dialog-desktop">
              <div className="line-dialog-qr">
                <img src="/images/line-qr.svg" width="224" height="224" alt={t("スマホでLINEの無料体験を開くQRコード")} />
                <p>{t("スマホで読み取ると、LINEの友だち追加の画面が開きます。")}</p>
              </div>
              <a className="line-dialog-secondary" href={gymConfig.sns.line} target="_blank" rel="noopener noreferrer">{t("LINEのページを開く")}</a>
            </div>
          </div>
          <div className="line-dialog-demo"><LineDemo /></div>
          <button type="button" className="line-dialog-close" onClick={close} autoFocus>{t("閉じる")}</button>
        </div>
      )}
    </dialog>
  );
}
