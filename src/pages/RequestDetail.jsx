import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { getCitizenRequestById } from "../api/requestApi";
import api from "../api/axios";
import {
  normalize, formatDate, formatDateTime, getTypeLabel, getCategory,
  getToken, getPlace, getTone, getStatusLabel, getAssignee,
} from "../utils/requestHelpers";
import "./applications.css";

// स्थितीनुसार प्रगतीचे टप्पे (history API नसल्यास)
const DEFAULT_STEPS = [
  { title: "अर्ज सादर केला", text: "आपला अर्ज यशस्वीपणे नोंदवला गेला." },
  { title: "अर्ज तपासला", text: "अर्ज संबंधित विभागाकडे पाठवण्यात आला." },
  { title: "कार्यवाही सुरू", text: "संबंधित व्यक्तीकडून कार्यवाही सुरू करण्यात आली." },
  { title: "कार्यवाही पूर्ण", text: "आपल्या अर्जावरील कार्यवाही पूर्ण झाली." },
];
const REACHED = { NEW: 0, SUBMITTED: 0, ASSIGNED: 1, IN_PROGRESS: 2, REOPENED: 2, RESOLVED: 3, CLOSED: 3, "कार्यवाही_सुरू": 2, "नियुक्त": 1, "कार्यवाही_पूर्ण": 3, "पूर्ण_झाले": 3 };

const BANNERS = {
  pending: ["अर्ज प्राप्त झाला", "आपला अर्ज तपासणीसाठी प्रलंबित आहे."],
  progress: ["कार्यवाही सुरू आहे", "आपल्या अर्जावर सध्या कार्यवाही सुरू आहे."],
  done: ["कार्यवाही पूर्ण झाली", "आपल्या अर्जावरील कार्यवाही पूर्ण झाली आहे. धन्यवाद!"],
  rejected: ["अर्ज नामंजूर", "आपला अर्ज नामंजूर करण्यात आला आहे."],
};

export default function RequestDetail() {
  const { requestType, id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // यादीतून आलेला डेटा आधी दाखवा, मग API ने पूर्ण माहिती भरा
  const [detail, setDetail] = useState(location.state?.request || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCitizenRequestById(id, requestType)
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data[0] : res.data;
        if (data) setDetail((old) => ({ ...old, ...data }));
      })
      .catch((err) => toast.error(err.message || "अर्जाचा तपशील मिळू शकला नाही"))
      .finally(() => setLoading(false));
  }, [id, requestType]);

  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/services/my-applications"));

  const copyToken = async () => {
    try {
      await navigator.clipboard.writeText(getToken(detail));
      toast.success("अर्ज क्रमांक कॉपी झाला");
    } catch {
      toast.error("कॉपी करता आले नाही");
    }
  };

  const share = async () => {
    const text = `अर्ज क्रमांक #${getToken(detail)} · ${getTypeLabel(detail)} · ${getStatusLabel(detail.status)}`;
    try {
      if (navigator.share) await navigator.share({ title: "माझा अर्ज", text });
      else { await navigator.clipboard.writeText(text); toast.success("माहिती कॉपी झाली"); }
    } catch { /* वापरकर्त्याने share रद्द केले */ }
  };

  if (!detail) {
    return (
      <main className="ma-page">
        <TopBar onBack={goBack} />
        <div className="ma-empty">{loading ? "लोड होत आहे..." : "अर्ज सापडला नाही."}</div>
      </main>
    );
  }

  const tone = getTone(detail.status);
  const [bannerTitle, bannerText] = BANNERS[tone];
  const place = getPlace(detail);
  const nearby = detail.landmark || detail.nearby || detail.near_by;
  const files = [detail.attachments, detail.files, detail.documents].find((list) => Array.isArray(list) && list.length) || [];
  const fileUrl = (file) => {
    const path = typeof file === "string"
      ? file
      : file?.url || file?.fileUrl || file?.fileURL || file?.file_url || file?.attachmentUrl || file?.attachment_url || file?.imageUrl || file?.image_url || file?.path || file?.filePath || file?.file_path;
    if (!path) return "";
    if (/^(https?:|data:|blob:)/i.test(path)) return path;
    try {
      const apiOrigin = new URL(import.meta.env.VITE_API_BASE_URL).origin;
      return new URL(path, `${apiOrigin}/`).toString();
    } catch {
      return path;
    }
  };
  const googleMapsUrl = place
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
    : "";
  const steps = buildSteps(detail);

  return (
    <main className="ma-page">
      <TopBar onBack={goBack} onCopy={copyToken} onShare={share} />

      {/* टोकन + स्थिती */}
      <section className="rd-summary">
        <div className="rd-summary-top">
          <b className="ma-token rd-token"><DetailIcon name="ticket" />#{getToken(detail)}</b>
          <span className={`ma-badge big tone-${tone}`}>{tone === "progress" ? "कार्यवाही सुरू आहे" : getStatusLabel(detail.status)}</span>
        </div>
        <div className="rd-summary-bottom">
          <strong><DetailIcon name="category" />{getTypeLabel(detail)}{getCategory(detail) && ` · ${getCategory(detail)}`}</strong>
          <span><DetailIcon name="calendar" />दिनांक: {formatDate(detail.addedDate || detail.added_date)}</span>
        </div>
      </section>

      {/* वर्णन */}
      <section className="rd-card">
        <h3 className="rd-section-title"><DetailIcon name="description" />वर्णन</h3>
        <p className="rd-desc">{detail.description || "तपशील उपलब्ध नाही."}</p>
        <div className="rd-grid">
          {nearby && <Info icon="location" label="जवळचे ठिकाण" value={nearby} />}
          <Info icon="person" label="जबाबदार" value={getAssignee(detail) || "नेमणूक प्रलंबित"} />
        </div>
      </section>

      {place && (
        <section className="rd-card rd-address-card">
          <div className="rd-address-heading">
            <span aria-hidden="true"><DetailIcon name="location" /></span>
            <h3>पत्ता</h3>
          </div>
          <p>{place}</p>
          {googleMapsUrl && (
            <a href={googleMapsUrl} target="_blank" rel="noreferrer">
              नकाशावर पहा <DetailIcon name="external" />
            </a>
          )}
        </section>
      )}

      {/* जोडपत्रे */}
      {files.length > 0 && (
        <section className="rd-card rd-photos-card">
          <h3 className="rd-section-title"><DetailIcon name="attachment" />जोडपत्रे</h3>
          <div className="rd-attachment-grid">
            {files.map((file, i) => {
              const url = fileUrl(file);
              const info = typeof file === "string" ? { name: file } : file || {};
              const name = info.name || info.fileName || `जोडपत्र ${i + 1}`;
              const isImage = String(info.type || info.mimeType || "").startsWith("image/") || /\.(avif|gif|jpe?g|png|webp)$/i.test(name);
              return (
                <article className="rd-attachment" key={url || `${name}-${i}`}>
                  {url && isImage ? (
                    <AttachmentPreview url={url} name={name} api={api} />
                  ) : (
                    <div className="rd-attachment-placeholder" aria-hidden="true">{isImage ? "▧" : "▤"}</div>
                  )}
                  <div className="rd-attachment-info">
                    <b>{name}</b>
                    <small>{info.type || info.mimeType || "जोडलेली फाइल"}</small>
                    {url && !isImage && <a href={url} target="_blank" rel="noreferrer">फाइल उघडा ↗</a>}
                    {!url && <small>पूर्वावलोकन उपलब्ध नाही</small>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* प्रगती */}
      <section className="rd-card">
        <h3 className="rd-section-title"><DetailIcon name="timeline" />अर्जाची प्रगती</h3>
        <ol className="rd-steps">
          {steps.map((s, i) => (
            <li key={i} className={s.state}>
              <span className="dot">{s.state === "done" ? <DetailIcon name="check" /> : ""}</span>
              <div>
                <p className="rd-step-title"><b>{s.title}</b>{s.when && <em>{s.when}</em>}</p>
                {s.text && <p className="rd-step-text">{s.text}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={`rd-banner tone-${tone}`}>
        <span><DetailIcon name="info" /></span>
        <div>
          <b>{bannerTitle}</b>
          <p>{bannerText}</p>
        </div>
      </section>
    </main>
  );
}

function TopBar({ onBack, onCopy, onShare }) {
  return (
    <header className="rd-topbar">
      <button className="ma-circle" onClick={onBack} aria-label="मागे"><DetailIcon name="back" /></button>
      <h1>अर्जाचा तपशील</h1>
      {onCopy && <button className="ma-circle" onClick={onCopy} aria-label="कॉपी"><DetailIcon name="copy" /></button>}
      {onShare && <button className="ma-circle" onClick={onShare} aria-label="शेअर"><DetailIcon name="share" /></button>}
    </header>
  );
}

function Info({ icon, label, value }) {
  return (
    <div>
      <small><DetailIcon name={icon} />{label}</small>
      <b>{value}</b>
    </div>
  );
}

function DetailIcon({ name }) {
  const props = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  if (name === "back") return <svg {...props}><path d="M19 12H5m0 0 6-6m-6 6 6 6" /></svg>;
  if (name === "copy") return <svg {...props}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></svg>;
  if (name === "share") return <svg {...props}><path d="M12 15V3m0 0L7 8m5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>;
  if (name === "ticket") return <svg {...props}><path d="M4 7a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3a2 2 0 0 1 0-4V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2zM12 5v2m0 3v2m0 3v2" /></svg>;
  if (name === "calendar") return <svg {...props}><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><path d="M7.5 3v4M16.5 3v4M4 9.5h16M8 13h2m4 0h2" /></svg>;
  if (name === "category") return <svg {...props}><path d="M4 5h16v14H4zM8 9h8M8 13h5" /></svg>;
  if (name === "description") return <svg {...props}><path d="M6 3.5h8l4 4V20H6zM14 3.5V8h4M9 12h6M9 16h6" /></svg>;
  if (name === "location") return <svg {...props}><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
  if (name === "person") return <svg {...props}><circle cx="12" cy="8" r="3.5" /><path d="M4.5 20c.5-4 3-6 7.5-6s7 2 7.5 6" /></svg>;
  if (name === "attachment") return <svg {...props}><path d="m8 12.5 6.8-6.8a3 3 0 0 1 4.2 4.2l-8.5 8.5a5 5 0 0 1-7.1-7.1l8.1-8.1" /></svg>;
  if (name === "timeline") return <svg {...props}><circle cx="6" cy="5" r="2" /><circle cx="6" cy="12" r="2" /><circle cx="6" cy="19" r="2" /><path d="M12 5h7M12 12h7M12 19h7" /></svg>;
  if (name === "check") return <svg {...props}><path d="m5 12 4.5 4.5L19 7" /></svg>;
  if (name === "external") return <svg {...props}><path d="M14 4h6v6m0-6-9 9" /><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" /></svg>;
  return <svg {...props}><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></svg>;
}

function AttachmentPreview({ url, name, api: authenticatedApi }) {
  const [source, setSource] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = "";
    setSource("");
    setFailed(false);

    const loadPreview = async () => {
      try {
        const target = new URL(url, window.location.href);
        const apiBase = import.meta.env.VITE_API_BASE_URL;
        const sameApiOrigin = apiBase && target.origin === new URL(apiBase).origin;
        let blob;
        if (sameApiOrigin) {
          blob = (await authenticatedApi.get(target.href, { responseType: "blob" })).data;
        } else {
          const response = await fetch(target.href);
          if (!response.ok) throw new Error("Image preview request failed");
          blob = await response.blob();
        }
        objectUrl = URL.createObjectURL(blob);
        if (active) setSource(objectUrl);
      } catch {
        if (active) setFailed(true);
      }
    };

    loadPreview();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url, authenticatedApi]);

  if (failed) {
    return <div className="rd-attachment-placeholder" role="img" aria-label={`${name} चे पूर्वावलोकन उपलब्ध नाही`}>▧</div>;
  }
  if (!source) {
    return <div className="rd-attachment-placeholder rd-preview-loading" aria-label="प्रतिमा लोड होत आहे">प्रतिमा लोड होत आहे…</div>;
  }
  return (
    <a className="rd-attachment-preview" href={source} target="_blank" rel="noreferrer">
      <img src={source} alt={name} loading="lazy" />
    </a>
  );
}

// history असल्यास तो वापरा, नाहीतर स्थितीवरून टप्पे बनवा
function buildSteps(detail) {
  const raw = detail.timeline || detail.statusHistory || detail.history || detail.status_history;
  const reached = REACHED[normalize(detail.status)] ?? 0;

  if (Array.isArray(raw) && raw.length) {
    const steps = raw.map((e) => ({
      title: getStatusLabel(e.toStatus || e.status),
      when: formatDateTime(e.at || e.date || e.addedDate || e.created_at),
      text: e.note || e.message || e.description,
      state: "done",
    }));
    if (reached < 3) {
      steps[steps.length - 1].state = "current";
      steps.push({ title: "कार्यवाही पूर्ण", when: "प्रलंबित", state: "todo" });
    }
    return steps;
  }

  return DEFAULT_STEPS.map((s, i) => ({
    ...s,
    when: i === 0 ? formatDateTime(detail.addedDate || detail.added_date) : i > reached ? "प्रलंबित" : "",
    text: i > reached ? "" : s.text,
    state: i < reached || (i === reached && reached === 3) ? "done" : i === reached ? "current" : "todo",
  }));
}
