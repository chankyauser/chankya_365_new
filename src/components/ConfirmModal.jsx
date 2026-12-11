export default function ConfirmModal({ title, message, confirmLabel, cancelLabel, onConfirm, onCancel, tone = "default" }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
    <section className={`confirm-modal confirm-${tone}`} role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="confirm-icon" aria-hidden="true">↗</div>
      <h2 id="confirm-title">{title}</h2><p>{message}</p>
      <div className="modal-actions"><button className="btn-soft" onClick={onCancel}>{cancelLabel}</button><button className="btn-primary" onClick={onConfirm}>{confirmLabel}</button></div>
    </section>
  </div>;
}
