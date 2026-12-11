export default function ConfirmModal({ title, message, confirmLabel, cancelLabel, onConfirm, onCancel }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
    <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <h2 id="confirm-title">{title}</h2><p>{message}</p>
      <div className="modal-actions"><button className="btn-soft" onClick={onCancel}>{cancelLabel}</button><button className="btn-primary" onClick={onConfirm}>{confirmLabel}</button></div>
    </section>
  </div>;
}
