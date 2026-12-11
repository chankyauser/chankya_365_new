import { toast } from "sonner";

export default function RequestSuccessModal({
  token,
  title = "तक्रार सादर झाली",
  message = "आपल्या तक्रारीचा टोकन क्रमांक जतन करा.",
  tokenLabel = "आपला टोकन क्रमांक",
  viewLabel = "अर्जाची स्थिती पाहा",
  onClose,
  onView,
}) {
  const copyToken = async () => {
    if (!token) return;
    try {
      await navigator.clipboard.writeText(token);
      toast.success("अर्ज क्रमांक कॉपी झाला");
    } catch {
      toast.error("अर्ज क्रमांक कॉपी करता आला नाही");
    }
  };

  return (
    <div className="success-backdrop">
      <section
        className="success-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="success-title"
      >
        <span className="success-handle" aria-hidden="true" />
        <div className="success-mark" aria-hidden="true">✓</div>
        <h2 id="success-title">{title || "अर्ज यशस्वीपणे सादर झाला!"}</h2>
        <p>{message || "आपला अर्ज आम्हाला मिळाला आहे. आम्ही यावर लवकरच कार्यवाही करू."}</p>

        <div className="token-card">
          <div>
            <small>{tokenLabel}</small>
            <strong>{token || "—"}</strong>
          </div>
          <button type="button" onClick={copyToken} disabled={!token}>
            <span aria-hidden="true">▢</span> कॉपी
          </button>
        </div>

        <p className="success-hint">हा क्रमांक जतन करून ठेवा. भविष्यात आपल्या अर्जाची स्थिती पाहण्यासाठी याचा उपयोग होईल.</p>
        <div className="success-note">
          <span aria-hidden="true">♧</span>
          <p>आपली विनंती आमच्यासाठी महत्त्वाची आहे. आम्ही शक्य तितक्या लवकर आपल्याशी संपर्क करू.</p>
        </div>
        <div className="success-modal-actions">
          <button className="success-view" onClick={onView}>{viewLabel}</button>
          <button className="success-close" onClick={onClose}>ठीक आहे</button>
        </div>
      </section>
    </div>
  );
}
