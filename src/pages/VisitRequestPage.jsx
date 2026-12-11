import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Select from "react-select";
import Header from "../components/Header";
import api from "../api/axios";

const formatFileSize = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const visitStyles = `
.visit-page { max-width: 520px; margin: 0 auto; padding: 18px 16px 16px; }
.visit-card { overflow: hidden; background: #fff; border: 1px solid #fde1c4; border-radius: 16px; }
.visit-head { display: flex; justify-content: space-between; align-items: center; padding: 18px 18px 12px; }
.visit-head h2 { font-size: 23px; color: #2b1b10; }
.visit-back { color: #b3430a; font-weight: 800; font-size: 17px; text-decoration: none; }
.visit-form { padding: 0 18px 18px; }
.visit-field { margin-bottom: 15px; }
.visit-field label { display: block; margin-bottom: 7px; font-size: 18px; font-weight: 800; color: #33291f; }
.visit-field label span { color: #df2e2e; }
.visit-field select, .visit-field textarea { width: 100%; border: 1px solid #eadfd4; border-radius: 9px; background: #fff; color: #30271e; outline: none; }
.visit-field select { height: 48px; padding: 0 13px; font-size: 18px; }
.visit-field textarea { min-height: 112px; resize: vertical; padding: 13px; font-size: 18px; line-height: 1.55; }
.visit-field select:focus, .visit-field textarea:focus { border-color: #efa722; box-shadow: 0 0 0 2px #efa72222; }
.visit-upload { min-height: 112px; border: 1px dashed #e6c8a7; border-radius: 9px; padding: 10px; background: #fff; color: #738096; font-size: 16px; line-height: 1.5; }
.visit-upload-label { display: inline-block; border: 1px dashed #9b9b9b; border-radius: 8px; padding: 8px 12px; color: #604e3e; cursor: pointer; margin-bottom: 7px; font-weight: 700; font-size: 16px; }
.visit-upload-note { display: block; color: #738096; font-size: 14px; line-height: 1.5; }
.visit-file { display: flex; align-items: center; gap: 10px; min-width: 0; margin-top: 8px; padding: 7px; border: 1px solid #e5e1dc; border-radius: 10px; background: #fff; }
.visit-file-preview, .visit-file-icon { display: grid; place-items: center; width: 46px; height: 46px; flex: 0 0 46px; border-radius: 7px; background: #fff5e8; object-fit: cover; color: #9d6729; font-size: 22px; }
.visit-file-info { display: flex; flex: 1; min-width: 0; flex-direction: column; gap: 3px; text-align: left; }
.visit-file-info strong { overflow: hidden; color: #5c4631; font-size: 15px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.visit-file-info small { color: #7d8798; font-size: 14px; }
.visit-file-actions { display: flex; align-items: center; gap: 9px; flex-shrink: 0; }
.visit-file-actions label, .visit-file-actions button { border: 0; background: transparent; font-size: 14px; cursor: pointer; }
.visit-file-actions label { color: #a56615; }
.visit-file-actions button { color: #df3939; }
.visit-required { margin: 8px 0 12px; color: #a09a91; font-size: 14px; }
.visit-required b { color: #df2e2e; }
.visit-actions { display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid #eee7e0; margin: 14px -18px -18px; padding: 12px 18px; }
.visit-actions button { min-height: 44px; border-radius: 9px; font-weight: 800; cursor: pointer; font-size: 17px; }
.visit-cancel { border: 1px solid #eadfd4; background: #fff; color: #6b5a48; padding: 0 16px; }
.visit-submit { border: 0; background: linear-gradient(90deg, #f7c86d, #efa722); color: #4a351a; padding: 0 20px; }
.visit-submit:disabled { opacity: .65; cursor: wait; }
.visit-success-backdrop { position: fixed; inset: 0; z-index: 50; display: grid; align-items: end; background: #17120f55; backdrop-filter: blur(3px); }
.visit-success { position: relative; width: min(100%, 430px); justify-self: center; padding: 18px 18px; border-radius: 22px 22px 0 0; background: linear-gradient(160deg, #f8d276 0 31%, #fff 31%); text-align: center; box-shadow: 0 -8px 35px #0002; }
.visit-success-x { position: absolute; right: 13px; top: 13px; width: 36px; height: 36px; border: 0; border-radius: 50%; background: #fff2d4; color: #7a5b2a; font-size: 21px; cursor: pointer; }
.visit-success-mark { position: relative; z-index: 1; display: grid; place-items: center; width: 62px; height: 62px; margin: 0 auto 18px; border-radius: 50%; background: #fff; color: #267c4c; font: 800 38px system-ui; box-shadow: 0 4px 12px #0002; }
.visit-success h2 { margin: 0 0 3px; color: #4a351a; font-size: 22px; }
.visit-success-sub { color: #7a6549; font-size: 13px; }
.visit-token { margin: 16px 0 14px; padding: 13px 10px; border: 1px solid #eee5da; border-radius: 12px; background: #fff; box-shadow: 0 5px 15px #0001; }
.visit-token small { display: block; color: #91836f; font-size: 10px; letter-spacing: 1px; }
.visit-token strong { display: block; margin-top: 5px; color: #4a351a; font: 800 22px monospace; }
.visit-date-label { display: flex; align-items: center; gap: 8px; margin-bottom: 7px; color: #604b37; font-weight: 800; }
.visit-date { width: 190px; max-width: 55%; height: 44px; border: 1px solid #eadfd4; border-radius: 9px; background: #fff; text-align: left; }
.visit-success-actions { display: flex; gap: 8px; }
.visit-success-actions button { flex: 1; min-height: 44px; border-radius: 9px; font-weight: 800; cursor: pointer; }
.visit-success-actions .visit-close { border: 1px solid #eadfd4; background: #fff; color: #695946; }
.visit-success-actions .visit-history { border: 0; background: linear-gradient(90deg, #f8cf70, #eea51c); color: #4a351a; }
@media (max-width: 640px) { .visit-page { padding: 12px 10px; } .visit-head { padding: 16px 12px 12px; } .visit-head h2 { font-size: 24px; } .visit-form { padding: 0 12px 12px; } .visit-field { margin-bottom: 16px; } .visit-field label { font-size: 18px; } .visit-field textarea { min-height: 112px; } .visit-actions { margin: 14px -12px -12px; padding: 12px; } }
`;

export default function VisitRequestPage() {
  const navigate = useNavigate();
  const [purposes, setPurposes] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(null);
  const [location, setLocation] = useState({ issueAt: "", latitude: "", longitude: "" });

  useEffect(() => {
    api.get("/masters/dropdowns", { params: { title: "VISIT_PURPOSE" } })
      .then((response) => {
        const data = response.data?.data || [];
        setPurposes(data);
        const selected = data.find((item) => item.is_default === 1) || data[0];
        if (selected) setCategoryId(String(selected.dropdown_id));
      })
      .catch((error) => toast.error(error.response?.data?.message || error.message || "भेटीचे प्रकार लोड झाले नाहीत"));

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async ({ coords }) => {
          let issueAt = `${coords.latitude}, ${coords.longitude}`;
          try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}`);
            const data = await response.json();
            if (data.display_name) issueAt = data.display_name;
          } catch {}
          setLocation({ issueAt, latitude: String(coords.latitude), longitude: String(coords.longitude) });
        },
        () => {},
        { enableHighAccuracy: true },
      );
    }
  }, []);

  const clearForm = () => {
    files.forEach(({ previewUrl }) => previewUrl && URL.revokeObjectURL(previewUrl));
    setCategoryId("");
    setDescription("");
    setFiles([]);
  };

  const handleFiles = (event, replaceIndex = null) => {
    const chosen = Array.from(event.target.files || []);
    if (!chosen.length) return;
    if (chosen.some((file) => file.size > 5 * 1024 * 1024)) {
      toast.error("प्रत्येक फाइल 5 MB पेक्षा लहान असावी");
      event.target.value = "";
      return;
    }
    if (replaceIndex !== null) {
      const [file] = chosen;
      setFiles((current) => {
        const next = [...current];
        next[replaceIndex]?.previewUrl && URL.revokeObjectURL(next[replaceIndex].previewUrl);
        next[replaceIndex] = {
          file,
          previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : "",
        };
        return next;
      });
    } else {
      const remaining = Math.max(0, 3 - files.length);
      if (chosen.length > remaining) toast.error("जास्तीत जास्त 3 फाइल्स निवडा");
      setFiles((current) => [
        ...current,
        ...chosen.slice(0, remaining).map((file) => ({
          file,
          previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : "",
        })),
      ]);
    }
    event.target.value = "";
  };

  const submitVisit = async (event) => {
    event.preventDefault();
    if (!categoryId) return toast.error("भेटीचा प्रकार निवडा");
    if (!description.trim()) return toast.error("भेटीचे कारण लिहा");

    const selected = purposes.find((item) => String(item.dropdown_id) === categoryId);
    const otherCategory = /other|इतर/i.test(`${selected?.dropdown_value || ""} ${selected?.dropdown_value_mar || ""}`) ? "1" : "0";
    const payload = new FormData();
    payload.append("categoryId", categoryId);
    payload.append("otherCategory", otherCategory);
    payload.append("description", description.trim());
    payload.append("issueAt", location.issueAt);
    payload.append("latitude", location.latitude);
    payload.append("longitude", location.longitude);
    files.forEach(({ file }) => payload.append("attachments[]", file));

    setBusy(true);
    try {
      const response = await api.post("/citizen/visits/post_visit", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (response.data?.error || ![200, 201].includes(response.data?.statusCode)) {
        throw new Error(response.data?.message || "भेटीची विनंती सादर झाली नाही");
      }
      toast.success(response.data.message || "भेटीची विनंती यशस्वीरीत्या सादर झाली");
      clearForm();
      setSuccess(response.data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "भेटीची विनंती सादर झाली नाही");
    } finally {
      setBusy(false);
    }
  };

  const today = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "2-digit", year: "numeric",
  }).format(new Date()).replaceAll("/", "-");

  const closeSuccessAndGoDashboard = () => {
    clearForm();
    setSuccess(null);
    navigate("/dashboard");
  };

  return (
    <>
      <style>{visitStyles}</style>
      <Header />
      <main className="visit-page">
        <section className="visit-card">
          <div className="visit-head">
            <h2>भेटीची विनंती</h2>
            <Link
              to="/dashboard"
              className="visit-back"
              onClick={clearForm}
            >
              ← मागे
            </Link>
          </div>

          <form className="visit-form" onSubmit={submitVisit}>
            <div className="visit-field">
              <label htmlFor="visit-purpose">भेटीचा प्रकार <span>*</span></label>
              <Select
                inputId="visit-purpose"
                aria-label="भेटीचा प्रकार निवडा"
                placeholder="भेटीचा प्रकार निवडा"
                isSearchable={false}
                options={purposes.map((item) => ({
                  value: String(item.dropdown_id),
                  label: item.dropdown_value_mar || item.dropdown_value,
                }))}
                value={purposes
                  .map((item) => ({
                    value: String(item.dropdown_id),
                    label: item.dropdown_value_mar || item.dropdown_value,
                  }))
                  .find((option) => option.value === categoryId) || null}
                onChange={(option) => setCategoryId(option?.value || "")}
                menuPlacement="auto"
                styles={{
                  control: (base, state) => ({
                    ...base,
                    minHeight: 48,
                    borderColor: state.isFocused ? "#efa722" : "#eadfd4",
                    borderRadius: 9,
                    boxShadow: state.isFocused ? "0 0 0 2px #efa72222" : "none",
                    fontSize: 18,
                  }),
                  option: (base, state) => ({
                    ...base,
                    fontSize: 18,
                    color: "#30271e",
                    backgroundColor: state.isSelected ? "#ffedcc" : state.isFocused ? "#fff8ed" : "#fff",
                  }),
                }}
              />
            </div>

            <div className="visit-field">
              <label htmlFor="visit-description">कामाचा तपशील <span>*</span></label>
              <textarea id="visit-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="भेटीचे कारण लिहा" required />
            </div>

            <div className="visit-field">
              <label>फोटो</label>
              <div className="visit-upload">
                <label className="visit-upload-label">
                   📷 फाइल जोडा
                  <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf,.doc,.docx" multiple hidden onChange={handleFiles} />
                </label>
                {files.map(({ file, previewUrl }, index) => (
                  <div className="visit-file" key={`${file.name}-${file.lastModified}-${index}`}>
                    {previewUrl ? (
                      <img className="visit-file-preview" src={previewUrl} alt={`${file.name} पूर्वावलोकन`} />
                    ) : (
                      <span className="visit-file-icon">▤</span>
                    )}
                    <div className="visit-file-info">
                      <strong>{file.name}</strong>
                      <small>{file.type || "फाइल"} · {formatFileSize(file.size)}</small>
                    </div>
                    <div className="visit-file-actions">
                      <label>
                        बदला
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,application/pdf,.doc,.docx"
                          hidden
                          onChange={(event) => handleFiles(event, index)}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          previewUrl && URL.revokeObjectURL(previewUrl);
                          setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index));
                        }}
                      >
                        काढून टाका
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="visit-required"><b>*</b> आवश्यक माहिती</p>
            <div className="visit-actions">
              <button type="button" className="visit-cancel" onClick={clearForm}>रद्द करा</button>
              <button type="submit" className="visit-submit" disabled={busy}>
                {busy ? "सादर होत आहे..." : "भेटीची विनंती सादर करा  →"}
              </button>
            </div>
          </form>
        </section>
      </main>

      {success && (
        <div className="visit-success-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeSuccessAndGoDashboard();
        }}>
          <section className="visit-success" role="dialog" aria-modal="true" aria-labelledby="visit-success-title">
            <button type="button" className="visit-success-x" aria-label="बंद करा" onClick={closeSuccessAndGoDashboard}>×</button>
            <div className="visit-success-mark">✓</div>
            <h2 id="visit-success-title">भेटीची विनंती पाठवली</h2>
            <p className="visit-success-sub">आपली भेटीची विनंती यशस्वीरीत्या सादर झाली आहे.</p>
            <div className="visit-token">
              <small>आपला टोकन क्रमांक</small>
              <strong>{success.visit_token || success.token}</strong>
            </div>
            <div className="visit-date-label"><span>▦</span>विनंतीची तारीख</div>
            <input className="visit-date" type="text" readOnly value={today} aria-label="आजची तारीख" />
            <div className="visit-success-actions" style={{ marginTop: 12 }}>
              <button type="button" className="visit-close" onClick={closeSuccessAndGoDashboard}>बंद करा</button>
              <button type="button" className="visit-history" onClick={() => { clearForm(); setSuccess(null); navigate("/services/my-applications"); }}>इतिहास</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
