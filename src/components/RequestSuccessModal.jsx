export default function RequestSuccessModal({ token, onClose, onView }) {
  return <div className="success-backdrop"><section className="success-modal" role="dialog" aria-modal="true" aria-labelledby="success-title">
    <button className="success-x" aria-label="बंद करा" onClick={onClose}>×</button>
    <div className="success-mark">✓</div><h2 id="success-title">तक्रार सादर झाली</h2><p>आपल्या तक्रारीचा टोकन क्रमांक जतन करा.</p>
    <div className="token-card"><small>आपला टोकन क्रमांक</small><strong>{token}</strong></div>
    <div className="success-actions"><button className="btn-soft" onClick={onClose}>बंद करा</button><button className="btn-primary" onClick={onView}>तक्रारीकडे जा →</button></div>
  </section></div>;
}
