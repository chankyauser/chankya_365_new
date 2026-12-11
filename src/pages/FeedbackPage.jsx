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

const feedbackStyles = `
.feedback-page { max-width: 520px; margin: 0 auto; padding: 18px 16px 16px; }
.feedback-card { overflow: hidden; background: #fff; border: 1px solid #fde1c4; border-radius: 16px; }
.feedback-head { display: flex; justify-content: space-between; align-items: center; padding: 18px 18px 12px; }
.feedback-head h2 { font-size: 23px; color: #2b1b10; }
.feedback-back { color: #b3430a; font-weight: 800; font-size: 17px; text-decoration: none; }
.feedback-form { padding: 0 18px 18px; }
.feedback-field { margin-bottom: 15px; }
.feedback-field label { display: block; margin-bottom: 7px; font-size: 18px; font-weight: 800; color: #33291f; }
.feedback-field label span { color: #df2e2e; }
.feedback-field select, .feedback-field textarea { width: 100%; border: 1px solid #eadfd4; border-radius: 9px; background: #fff; color: #30271e; outline: none; }
.feedback-field select { height: 48px; padding: 0 13px; font-size: 18px; }
.feedback-field textarea { min-height: 112px; resize: vertical; padding: 13px; font-size: 18px; line-height: 1.55; }
.feedback-field select:focus, .feedback-field textarea:focus { border-color: #efa722; box-shadow: 0 0 0 2px #efa72222; }
.feedback-related-card { margin-top: 10px; padding: 10px 12px; border: 1px solid #eadfd4; border-radius: 9px; background: #fffaf4; color: #4d4033; font-size: 14px; line-height: 1.7; }
.feedback-related-card strong { display: block; color: #2b1b10; font-size: 16px; }
.feedback-rating { display: flex; align-items: center; gap: 4px; }
.feedback-star { width: 38px; height: 38px; border: 0; background: transparent; color: #d4d4d4; font-size: 36px; line-height: 1; cursor: pointer; padding: 0; }
.feedback-star.active { color: #f6ad32; }
.feedback-upload { min-height: 112px; border: 1px dashed #e6c8a7; border-radius: 9px; padding: 10px; background: #fff; color: #738096; font-size: 16px; line-height: 1.5; }
.feedback-upload-label { display: inline-block; border: 1px dashed #9b9b9b; border-radius: 8px; padding: 8px 12px; color: #604e3e; cursor: pointer; font-weight: 700; font-size: 16px; }
.feedback-upload-note { display: block; color: #738096; font-size: 14px; line-height: 1.5; margin-top: 6px; }
.feedback-file { display: flex; align-items: center; gap: 10px; min-width: 0; margin-top: 8px; padding: 7px; border: 1px solid #e5e1dc; border-radius: 10px; background: #fff; }
.feedback-file-preview, .feedback-file-icon { display: grid; place-items: center; width: 46px; height: 46px; flex: 0 0 46px; border-radius: 7px; background: #fff5e8; object-fit: cover; color: #9d6729; font-size: 22px; }
.feedback-file-info { display: flex; flex: 1; min-width: 0; flex-direction: column; gap: 3px; text-align: left; }
.feedback-file-info strong { overflow: hidden; color: #5c4631; font-size: 15px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.feedback-file-info small { color: #7d8798; font-size: 14px; }
.feedback-file-actions { display: flex; align-items: center; gap: 9px; flex-shrink: 0; }
.feedback-file-actions label, .feedback-file-actions button { border: 0; background: transparent; font-size: 14px; cursor: pointer; }
.feedback-file-actions label { color: #a56615; }
.feedback-file-actions button { color: #df3939; }
.feedback-required { margin: 8px 0 12px; color: #a09a91; font-size: 14px; }
.feedback-required b { color: #df2e2e; }
.feedback-actions { display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid #eee7e0; margin: 14px -18px -18px; padding: 12px 18px; }
.feedback-actions button { min-height: 44px; border-radius: 9px; font-weight: 800; cursor: pointer; font-size: 17px; }
.feedback-cancel { border: 1px solid #eadfd4; background: #fff; color: #6b5a48; padding: 0 16px; }
.feedback-submit { border: 0; background: linear-gradient(90deg, #f7c86d, #efa722); color: #4a351a; padding: 0 20px; }
.feedback-submit:disabled { opacity: .65; cursor: wait; }
.feedback-success-backdrop { position: fixed; inset: 0; z-index: 50; display: grid; align-items: end; background: #17120f55; backdrop-filter: blur(3px); }
.feedback-success { position: relative; width: min(100%, 430px); justify-self: center; border-radius: 22px 22px 0 0; overflow: hidden; background: #fff; text-align: center; box-shadow: 0 -8px 35px #0002; }
.feedback-success-top { position: relative; min-height: 190px; padding: 25px 18px 20px; background: linear-gradient(160deg, #f8d276 0 76%, #efa824 76%); }
.feedback-success-x { position: absolute; right: 13px; top: 13px; width: 36px; height: 36px; border: 0; border-radius: 50%; background: #fff2d4; color: #7a5b2a; font-size: 21px; cursor: pointer; }
.feedback-success-mark { display: grid; place-items: center; width: 62px; height: 62px; margin: 0 auto 14px; border-radius: 50%; background: #fff; color: #267c4c; font: 800 38px system-ui; box-shadow: 0 4px 12px #0002; }
.feedback-success h2 { margin: 0 0 4px; color: #4a351a; font-size: 22px; }
.feedback-success-sub { color: #7a6549; font-size: 13px; }
.feedback-success-body { padding: 14px 18px 18px; }
.feedback-success-info { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }
.feedback-success-box { min-width: 0; border: 1px solid #eadfd4; border-radius: 10px; background: #fffaf4; padding: 11px 10px; text-align: left; }
.feedback-success-box small { display: block; color: #91836f; margin-bottom: 4px; }
.feedback-success-box strong { display: block; color: #4a351a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.feedback-success-actions { display: flex; gap: 8px; }
.feedback-success-actions button { flex: 1; min-height: 44px; border-radius: 9px; font-weight: 800; cursor: pointer; }
.feedback-success-close { border: 1px solid #eadfd4; background: #fff; color: #695946; }
.feedback-success-view { border: 0; background: linear-gradient(90deg, #f8cf70, #eea51c); color: #4a351a; }
@media (max-width: 640px) { .feedback-page { padding: 12px 10px; } .feedback-head { padding: 16px 12px 12px; } .feedback-head h2 { font-size: 24px; } .feedback-form { padding: 0 12px 12px; } .feedback-field { margin-bottom: 16px; } .feedback-field label { font-size: 18px; } .feedback-field textarea { min-height: 112px; } .feedback-actions { margin: 14px -12px -12px; padding: 12px; } }
`;

export default function FeedbackPage() {
  const navigate = useNavigate();
  const [modules, setModules] = useState([]);
  const [feedbackAboutId, setFeedbackAboutId] = useState("");
  const [relatedOptions, setRelatedOptions] = useState([]);
  const [relatedId, setRelatedId] = useState("");
  const [isSatisfy, setIsSatisfy] = useState("");
  const [rating, setRating] = useState(0);
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    api.get("/masters/dropdowns", { params: { title: "FEEDBACK_MODULE" } })
      .then((response) => {
        const data = response.data?.data || [];
        setModules(data);
        const selected = data.find((item) => item.is_default === 1) || data[0];
        if (selected) setFeedbackAboutId(String(selected.dropdown_id));
      })
      .catch((error) => toast.error(error.response?.data?.message || error.message || "फीडबॅक प्रकार लोड झाला नाही"));
  }, []);

  useEffect(() => {
    if (!feedbackAboutId) {
      setRelatedOptions([]);
      setRelatedId("");
      return;
    }
    api.post("/citizen/feedback/related_options", {
      feedbackAboutId: Number(feedbackAboutId),
    })
      .then((response) => {
        setRelatedOptions(response.data?.data || []);
        setRelatedId("");
      })
      .catch((error) => {
        setRelatedOptions([]);
        setRelatedId("");
        toast.error(error.response?.data?.message || error.message || "संबंधित अर्ज लोड झाले नाहीत");
      });
  }, [feedbackAboutId]);

  const clearForm = () => {
    files.forEach(({ previewUrl }) => previewUrl && URL.revokeObjectURL(previewUrl));
    setFeedbackAboutId(modules[0] ? String(modules[0].dropdown_id) : "");
    setRelatedId("");
    setIsSatisfy("");
    setRating(0);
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

  const selectedModule = modules.find((item) => String(item.dropdown_id) === feedbackAboutId);
  const selectedRelated = relatedOptions.find((item) => String(item.id) === relatedId);

  const submitFeedback = async (event) => {
    event.preventDefault();
    if (!feedbackAboutId) return toast.error("फीडबॅक प्रकार निवडा");
    if (!relatedId) return toast.error("संबंधित विनंती निवडा");
    if (!isSatisfy) return toast.error("समाधानी आहात का निवडा");
    if (!rating) return toast.error("रेटिंग निवडा");
    if (!description.trim()) return toast.error("फीडबॅक तपशील लिहा");

    const payload = new FormData();
    payload.append("feedbackAboutId", feedbackAboutId);
    payload.append("relatedId", relatedId);
    payload.append("isSatisfy", String(isSatisfy === "yes"));
    payload.append("rating", String(rating));
    payload.append("subject", `${selectedModule?.dropdown_value_mar || selectedModule?.dropdown_value || "फीडबॅक"} फीडबॅक`);
    payload.append("description", description.trim());
    files.forEach(({ file }) => payload.append("files", file));

    setBusy(true);
    try {
      const response = await api.post("/citizen/feedback/post_feedback", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (response.data?.error || ![200, 201].includes(response.data?.statusCode)) {
        throw new Error(response.data?.message || "फीडबॅक सादर झाला नाही");
      }
      toast.success(response.data.message || "फीडबॅक यशस्वीरीत्या सादर झाला");
      setSuccess(response.data.data);
      clearForm();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "फीडबॅक सादर झाला नाही");
    } finally {
      setBusy(false);
    }
  };

  const closeSuccess = () => {
    setSuccess(null);
    navigate("/dashboard");
  };

  return (
    <>
      <style>{feedbackStyles}</style>
      <Header />
      <main className="feedback-page">
        <section className="feedback-card">
          <div className="feedback-head">
            <h2>फीडबॅक</h2>
            <Link to="/dashboard" className="feedback-back" onClick={clearForm}>← मागे</Link>
          </div>
          <form className="feedback-form" onSubmit={submitFeedback}>
            <div className="feedback-field">
              <label htmlFor="feedback-module">फीडबॅक प्रकार <span>*</span></label>
              <Select
                inputId="feedback-module"
                aria-label="फीडबॅक प्रकार निवडा"
                placeholder="फीडबॅक प्रकार निवडा"
                isSearchable={false}
                options={modules.map((item) => ({
                  value: String(item.dropdown_id),
                  label: item.dropdown_value_mar || item.dropdown_value,
                }))}
                value={modules.map((item) => ({
                  value: String(item.dropdown_id),
                  label: item.dropdown_value_mar || item.dropdown_value,
                })).find((option) => option.value === feedbackAboutId) || null}
                onChange={(option) => setFeedbackAboutId(option?.value || "")}
                menuPlacement="auto"
                styles={{ control: (base, state) => ({ ...base, minHeight: 48, borderColor: state.isFocused ? "#efa722" : "#eadfd4", borderRadius: 9, boxShadow: state.isFocused ? "0 0 0 2px #efa72222" : "none", fontSize: 18 }), option: (base, state) => ({ ...base, fontSize: 18, color: "#30271e", backgroundColor: state.isSelected ? "#ffedcc" : state.isFocused ? "#fff8ed" : "#fff" }) }}
              />
            </div>

            {feedbackAboutId && (
              <div className="feedback-field">
                <label htmlFor="related-request">संबंधित विनंती <span>*</span></label>
                <Select
                  inputId="related-request"
                  aria-label="संबंधित विनंती निवडा"
                  placeholder="संबंधित विनंती निवडा"
                  isSearchable={false}
                  options={relatedOptions.map((item) => ({
                    value: String(item.id),
                    label: `${item.number} - ${item.title}`,
                  }))}
                  value={relatedOptions.map((item) => ({
                    value: String(item.id),
                    label: `${item.number} - ${item.title}`,
                  })).find((option) => option.value === relatedId) || null}
                  onChange={(option) => setRelatedId(option?.value || "")}
                  menuPlacement="auto"
                  styles={{ control: (base, state) => ({ ...base, minHeight: 48, borderColor: state.isFocused ? "#efa722" : "#eadfd4", borderRadius: 9, boxShadow: state.isFocused ? "0 0 0 2px #efa72222" : "none", fontSize: 18 }), option: (base, state) => ({ ...base, fontSize: 18, color: "#30271e", backgroundColor: state.isSelected ? "#ffedcc" : state.isFocused ? "#fff8ed" : "#fff" }) }}
                />
                {selectedRelated && (
                  <div className="feedback-related-card">
                    <strong>अर्ज क्रमांक: {selectedRelated.number}</strong>
                    <div>मुद्द्याचे नाव: {selectedRelated.title}</div>
                    <div>सध्याची स्थिती: {selectedRelated.status}</div>
                  </div>
                )}
              </div>
            )}

            <div className="feedback-field">
              <label>तुम्ही समाधानी आहात का? <span>*</span></label>
              <Select
                aria-label="तुम्ही समाधानी आहात का?"
                placeholder="निवडा"
                isSearchable={false}
                options={[
                  { value: "yes", label: "हो" },
                  { value: "no", label: "नाही" },
                ]}
                value={isSatisfy ? { value: isSatisfy, label: isSatisfy === "yes" ? "हो" : "नाही" } : null}
                onChange={(option) => setIsSatisfy(option?.value || "")}
                styles={{ control: (base, state) => ({ ...base, minHeight: 48, borderColor: state.isFocused ? "#efa722" : "#eadfd4", borderRadius: 9, boxShadow: state.isFocused ? "0 0 0 2px #efa72222" : "none", fontSize: 18 }), option: (base, state) => ({ ...base, fontSize: 18, color: "#30271e", backgroundColor: state.isSelected ? "#ffedcc" : state.isFocused ? "#fff8ed" : "#fff" }) }}
              />
            </div>

            <div className="feedback-field">
              <label>रेटिंग <span>*</span></label>
              <div className="feedback-rating" role="radiogroup" aria-label="रेटिंग">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    className={`feedback-star${value <= rating ? " active" : ""}`}
                    onClick={() => setRating(value)}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div className="feedback-field">
              <label htmlFor="feedback-description">फीडबॅक तपशील <span>*</span></label>
              <textarea
                id="feedback-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="आपला फीडबॅक लिहा"
                required
              />
            </div>

            <div className="feedback-field">
              <label>फोटो</label>
              <div className="feedback-upload">
                <label className="feedback-upload-label">
                  📷 फाइल जोडा
                  <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf,.doc,.docx" multiple hidden onChange={handleFiles} />
                </label>
                <small className="feedback-upload-note">JPG, PNG, WEBP, PDF या DOC · प्रत्येकी 5 MB पर्यंत · जास्तीत जास्त 3 फाइल्स</small>
                {files.map(({ file, previewUrl }, index) => (
                  <div className="feedback-file" key={`${file.name}-${file.lastModified}-${index}`}>
                    {previewUrl ? (
                      <img className="feedback-file-preview" src={previewUrl} alt={`${file.name} पूर्वावलोकन`} />
                    ) : (
                      <span className="feedback-file-icon">▤</span>
                    )}
                    <div className="feedback-file-info">
                      <strong>{file.name}</strong>
                      <small>{file.type || "फाइल"} · {formatFileSize(file.size)}</small>
                    </div>
                    <div className="feedback-file-actions">
                      <label>
                        बदला
                        <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf,.doc,.docx" hidden onChange={(event) => handleFiles(event, index)} />
                      </label>
                      <button type="button" onClick={() => {
                        previewUrl && URL.revokeObjectURL(previewUrl);
                        setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index));
                      }}>काढून टाका</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="feedback-required"><b>*</b> आवश्यक माहिती</p>
            <div className="feedback-actions">
              <button type="button" className="feedback-cancel" onClick={clearForm}>रद्द करा</button>
              <button type="submit" className="feedback-submit" disabled={busy}>
                {busy ? "सादर होत आहे..." : "फीडबॅक सबमिट करा →"}
              </button>
            </div>
          </form>
        </section>
      </main>

      {success && (
        <div className="feedback-success-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeSuccess();
        }}>
          <section className="feedback-success" role="dialog" aria-modal="true" aria-labelledby="feedback-success-title">
            <div className="feedback-success-top">
              <button type="button" className="feedback-success-x" aria-label="बंद करा" onClick={closeSuccess}>×</button>
              <div className="feedback-success-mark">✓</div>
              <h2 id="feedback-success-title">फीडबॅक सादर केले</h2>
              <p className="feedback-success-sub">तुमचे फीडबॅक विचारात घेण्यात आले आहे.</p>
            </div>
            <div className="feedback-success-body">
              <div className="feedback-success-info">
                <div className="feedback-success-box">
                  <small>सादर केले</small>
                  <strong>{success.added_date || "आज"}</strong>
                </div>
                <div className="feedback-success-box">
                  <small>फीडबॅक क्रमांक</small>
                  <strong>{success.feedback_number}</strong>
                </div>
              </div>
              <div className="feedback-success-actions">
                <button type="button" className="feedback-success-close" onClick={closeSuccess}>बंद करा</button>
                <button type="button" className="feedback-success-view" onClick={() => navigate("/dashboard")}>फीडबॅक पहा →</button>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
