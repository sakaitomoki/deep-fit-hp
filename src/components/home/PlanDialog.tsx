import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Check, X } from "lucide-react";
import { yen } from "@/lib/price";
import { useT } from "@/lib/i18n";
import { LineButton } from "./ui";
import { planDetails, type PlanId } from "./planDetails";
import "./planDialog.css";

/** What one visit costs, as shown on the card; the lowest amount when prices differ. */
export function PerVisit({ plan }: { plan: PlanId }) {
  const t = useT();
  const row = planDetails[plan].costs.rows.find(item => item.perVisit);
  if (!row) return null;
  const lowest = Math.min(...row.amounts);
  return <p className="fee-visit"><span>{t(row.label)}</span><strong>{!Number.isInteger(lowest) && t("約")}{yen(Math.round(lowest))}{row.amounts.some(amount => amount !== lowest) && "〜"}</strong></p>;
}

/** Opens the explanation on a plain click; without <dialog> support the card stays a link to the price page. */
export function usePlanDialog() {
  const [plan, setPlan] = useState<PlanId | null>(null);
  const openOnClick = (id: PlanId) => (event: MouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || typeof HTMLDialogElement === "undefined") return;
    event.preventDefault();
    setPlan(id);
  };
  return { openOnClick, dialog: <PlanDialog plan={plan} onClose={() => setPlan(null)} /> };
}

function PlanDialog({ plan, onClose }: { plan: PlanId | null; onClose: () => void }) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!plan || !ref.current) return;
    if (!ref.current.open) ref.current.showModal();
    ref.current.querySelector(".plan-dialog-scroll")?.scrollTo(0, 0);
  }, [plan]);
  const close = () => ref.current?.close();
  const detail = plan && planDetails[plan];
  return <dialog ref={ref} className="plan-dialog" aria-labelledby="plan-dialog-title" onClose={onClose} onClick={event => { if (event.target === event.currentTarget) close(); }}>
    {detail && <div className="plan-dialog-sheet">
      <button type="button" className="plan-dialog-close" onClick={close} aria-label={t("閉じる")}><X aria-hidden="true" /></button>
      <div className="plan-dialog-scroll">
        <header className="fee-card plan-dialog-head" data-metal={detail.look.metal} data-tone={detail.look.tone}><div className="fee-card-tags"><span className="fee-card-term">{t(detail.tag)}</span></div><p className="plan-dialog-label">{t(detail.label)}</p><p className="plan-dialog-name">{t(detail.name)}</p></header>
        <div className="plan-dialog-body">
          <h3 id="plan-dialog-title">{t(detail.catch)}</h3>
          <p className="plan-dialog-text">{t(detail.text)}</p>
          <table className="plan-dialog-costs"><thead><tr><th scope="col"><span className="sr-only">{t("費用")}</span></th>{detail.costs.columns.map(column => <th scope="col" key={column}>{t(column)}</th>)}</tr></thead>
            <tbody>{detail.costs.rows.map(row => <tr key={row.label} className={row.saving ? "is-saving" : row.perVisit ? "is-visit" : undefined}><th scope="row">{t(row.label)}</th>{row.amounts.map((amount, i) => <td key={i}>{!Number.isInteger(amount) && <small>{t("約")}</small>}{yen(Math.round(amount))}</td>)}</tr>)}</tbody></table>
          <p className="plan-dialog-note">{t(detail.costs.basis)}</p>
          <h4>{t("こんな方におすすめ")}</h4>
          <ul className="plan-dialog-fits">{detail.fits.map(item => <li key={item}><Check aria-hidden="true" />{t(item)}</li>)}</ul>
          <h4>{t("プランの内容")}</h4>
          <ul className="plan-dialog-includes">{detail.includes.map(item => <li key={item}>{t(item)}</li>)}</ul>
          {detail.note && <p className="plan-dialog-note">{t(detail.note)}</p>}
          <LineButton testId="button-plan-dialog-line" />
          <a className="plan-dialog-all" href="/schedule#price-plans">{t("全プランの料金を見る")} →</a>
        </div>
      </div>
    </div>}
  </dialog>;
}
