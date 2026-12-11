import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import Select from "react-select";
import Header from "../components/Header";
import RequestSuccessModal from "../components/RequestSuccessModal";
import api from "../api/axios";

const getRequestCategories = async () => {
  const { data } = await api.get("/citizen/requests/categories");
  if (data.error || data.statusCode !== 200) {
    throw new Error(data.message || "वर्ग लोड होऊ शकले नाहीत");
  }
  return data;
};

const submitCitizenRequest = async (payload) => {
  const { data } = await api.post("/citizen/requests/post_request", payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  if (data.error || ![200, 201].includes(data.statusCode)) {
    throw new Error(data.message || "विनंती सादर झाली नाही");
  }
  return data;
};

const LocationMap = lazy(() => import("../components/LocationMap"));

const reverseGeocode = async (lat, lon) => {
  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`,
  );
  if (!response.ok) throw new Error("पत्त्याची माहिती मिळवता आली नाही");
  const data = await response.json();
  return data.display_name || `${lat}, ${lon}`;
};

const createFilePreview = (file) => ({
  file,
  previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : "",
});
const formatFileSize = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export default function ServicePage() {
  const { type } = useParams();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user) || {};
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [landmark, setLandmark] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);
  const [location, setLocation] = useState(null);
  const [locationText, setLocationText] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(null);
  const complaint = type === "complaint";
  const requestType = complaint ? "COMPLAINT" : "HELP_REQUEST";
  const categoryGroups = useMemo(
    () =>
      [
        {
          label: "तक्रारीचे प्रकार",
          options: categories
            .filter((item) => item.requestType === "COMPLAINT")
            .map((item) => ({
              value: String(item.categoryId),
              label: item.dropdown_value_mar || item.category,
              category: item,
            })),
        },
        {
          label: "मदत विनंतीचे प्रकार",
          options: categories
            .filter((item) => item.requestType === "HELP_REQUEST")
            .map((item) => ({
              value: String(item.categoryId),
              label: item.dropdown_value_mar || item.category,
              category: item,
            })),
        },
      ].filter((group) => group.options.length),
    [categories],
  );
  const selectedOption =
    categoryGroups
      .flatMap((group) => group.options)
      .find((option) => option.value === categoryId) || null;
  const selectedCategory = selectedOption?.category;
  const activeRequestType = selectedCategory?.requestType || requestType;

  useEffect(() => {
    getRequestCategories()
      .then((res) => {
        setCategories(res.data || []);
        const first = res.data?.find(
          (item) => item.requestType === requestType,
        );
        if (first) setCategoryId(String(first.categoryId));
        // toast.success(res.message || "प्रकार यशस्वीरीत्या मिळाले");
      })
      .catch((err) => toast.error(err.message || "प्रकार लोड झाले नाहीत"));
  }, [requestType]);

  const updateLocation = async (lat, lon) => {
    const coords = { lat: Number(lat), lon: Number(lon) };
    setLocation(coords);
    try {
      const address = await reverseGeocode(coords.lat, coords.lon);
      setLocationText(address);
    } catch (err) {
      toast.error(err.message);
    }
  };
  const useCurrentLocation = () => {
    if (!navigator.geolocation)
      return toast.error("या उपकरणावर स्थान उपलब्ध नाही");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => updateLocation(coords.latitude, coords.longitude),
      () => toast.error("आपले स्थान मिळू शकले नाही"),
      { enableHighAccuracy: true },
    );
  };
  const searchLocation = async (e) => {
    e.preventDefault();
    if (!searchText.trim()) return;
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(searchText)}`,
      );
      const [result] = await response.json();
      if (!result) return toast.error("हे ठिकाण सापडले नाही");
      await updateLocation(result.lat, result.lon);
    } catch {
      toast.error("ठिकाण शोधता आले नाही");
    }
  };
  const handleFileChange = (e, replaceIndex = null) => {
    const chosen = Array.from(e.target.files || []);
    if (!chosen.length) return;
    if (chosen.some((file) => file.size > 5 * 1024 * 1024)) {
      toast.error("प्रत्येक फाइल 5 MB पेक्षा लहान असावी");
      e.target.value = "";
      return;
    }
    if (replaceIndex !== null) {
      const [file] = chosen;
      setFiles((current) => {
        const next = [...current];
        URL.revokeObjectURL(next[replaceIndex]?.previewUrl);
        next[replaceIndex] = createFilePreview(file);
        return next;
      });
    } else {
      setFiles((current) => {
        if (current.length + chosen.length > 3)
          toast.error("जास्तीत जास्त 3 फाइल्स निवडा");
        const additions = chosen
          .slice(0, Math.max(0, 3 - current.length))
          .map(createFilePreview);
        return [...current, ...additions];
      });
    }
    e.target.value = "";
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!categoryId) return toast.error("प्रकार निवडा");
    if (!description.trim()) return toast.error("तपशील लिहा");
    if (!location) return toast.error("समस्येचे ठिकाण निवडा");
    setBusy(true);
    const payload = new FormData();
    const values = {
      requestType: activeRequestType,
      categoryId,
      title:
        selectedCategory?.dropdown_value_mar ||
        selectedCategory?.category ||
        "इतर",
      description,
      firstName: user.firstName || user.first_name || "",
      middleName: user.middleName || user.middle_name || "",
      lastName: user.lastName || user.last_name || "",
      email: user.email || "",
      mobile: user.mobile || "",
      address1: user.address1 || user.building || "",
      address2: user.address2 || user.street || "",
      pincode: user.pincode || "",
      city: user.city || "",
      village: user.village || "",
      priority: "MEDIUM",
      issueAt: locationText,
      latitude: String(location.lat),
      longitude: String(location.lon),
      landmark,
      otherCategory: selectedCategory?.category === "Other" ? "1" : "0",
    };
    Object.entries(values).forEach(([key, value]) =>
      payload.append(key, value),
    );
    files.forEach(({ file }) => payload.append("files", file));
    try {
      const res = await submitCitizenRequest(payload);
      toast.success(res.message || "विनंती यशस्वीरीत्या सादर झाली");
      const isHelpRequest = activeRequestType === "HELP_REQUEST";
      setSuccess({
        number: isHelpRequest
          ? res.data?.help_request_number || res.data?.complaint_number
          : res.data?.complaint_number || res.data?.help_request_number,
        token: isHelpRequest
          ? res.data?.help_request_token || res.data?.complaint_token
          : res.data?.complaint_token || res.data?.help_request_token,
        isHelpRequest,
      });
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "विनंती सादर झाली नाही",
      );
    } finally {
      setBusy(false);
    }
  };

  if (!complaint && type !== "help")
    return (
      <>
        <Header />
        <main className="page narrow">
          <section className="card form-card">
            <h2>सेवा</h2>
            <p className="muted">हे पान लवकरच उपलब्ध होईल.</p>
            <Link to="/dashboard" className="link">
              ← डॅशबोर्डवर जा
            </Link>
          </section>
        </main>
      </>
    );
  return (
    <>
      <Header />
      <main className="page narrow request-page">
        <form className="card form-card request-form" onSubmit={submit}>
          <div className="form-head">
            <div className="request-heading">
              <span className="request-heading-icon"><FormIcon name="message" /></span>
              <div>
                <small>नागरिक सेवा</small>
                <h2>{complaint ? "तक्रार आणि मदतीची विनंती" : "मदतीची विनंती"}</h2>
                <p>आपली माहिती भरून विनंती नोंदवा.</p>
              </div>
            </div>
            <Link to="/dashboard" className="request-back-link">← मागे</Link>
          </div>
          <Field label="प्रकार" icon="category" required>
            <Select
              classNamePrefix="request-select"
              inputId="request-category"
              aria-label="प्रकार निवडा"
              placeholder="एक प्रकार निवडा"
              options={categoryGroups}
              value={selectedOption}
              onChange={(option) => setCategoryId(option?.value || "")}
              isSearchable={false}
              menuPlacement="auto"
              menuPortalTarget={document.body}
              styles={{
                control: (base, state) => ({
                  ...base,
                  minHeight: 46,
                  borderColor: state.isFocused ? "#efa722" : "#eadfd4",
                  borderRadius: 10,
                  boxShadow: state.isFocused ? "0 0 0 2px #efa72222" : "none",
                  fontSize: 18,
                }),
                valueContainer: (base) => ({ ...base, padding: "3px 11px" }),
                option: (base, state) => ({
                  ...base,
                  fontSize: 18,
                  padding: "11px 15px",
                  color: "#2b1b10",
                  backgroundColor: state.isSelected
                    ? "#ffedcc"
                    : state.isFocused
                      ? "#fff8ed"
                      : "#fff",
                }),
                groupHeading: (base) => ({
                  ...base,
                  color: "#9a550d",
                  fontSize: 16,
                  fontWeight: 800,
                  padding: "8px 14px",
                  background: "#fff8f0",
                }),
                menuPortal: (base) => ({ ...base, zIndex: 10000 }),
                menu: (base) => ({
                  ...base,
                  zIndex: 10000,
                  overflow: "hidden",
                  borderRadius: 12,
                }),
              }}
            />
          </Field>
          
          <Field label="तपशील" icon="description" required>
            <textarea
              rows="4"
              placeholder="वर्णन करा"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </Field>
          <Field label="जवळचे ठिकाण" icon="landmark">
            <div className="input-mic">
              <input
                placeholder="उदा. मंदिराजवळ"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
              />
            </div>
          </Field>
          <Field label="समस्या कुठे आहे?" icon="location" required>
            <button
              type="button"
              className="location-select"
              onClick={() => setPickerOpen(true)}
            >
              <span className="location-pin-icon"><FormIcon name="location" /></span>
              <span className="location-label">
                {locationText || "नकाशावर ठिकाण निवडण्यासाठी टॅप करा"}
              </span>
              <b>निवडा</b>
            </button>
          </Field>
          
          <Field label="फोटो / कागदपत्रे" icon="image">
            <div className="upload-box">
              <label className="upload-button">
                <FormIcon name="image" /> फाइल जोडा
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf,.doc,.docx"
                  multiple
                  hidden
                  onChange={handleFileChange}
                />
              </label>
              {files.map(({ file, previewUrl }, index) => (
                <div
                  className="upload-preview"
                  key={`${file.name}-${file.lastModified}-${index}`}
                >
                  {previewUrl ? (
                    <img src={previewUrl} alt={`${file.name} पूर्वावलोकन`} />
                  ) : (
                    <span className="upload-file-icon">▤</span>
                  )}
                  <div className="upload-file-info">
                    <strong>{file.name}</strong>
                    <small>
                      {file.type || "फाइल"} · {formatFileSize(file.size)}
                    </small>
                  </div>
                  <div className="upload-file-actions">
                    <label>
                      बदला
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf,.doc,.docx"
                        hidden
                        onChange={(e) => handleFileChange(e, index)}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(previewUrl);
                        setFiles((current) =>
                          current.filter((_, i) => i !== index),
                        );
                      }}
                    >
                      काढून टाका
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Field>
          <p className="required-note">* आवश्यक माहिती</p>
          <div className="request-actions">
            <button
              type="button"
              className="btn-soft"
              onClick={() => {
                files.forEach(({ previewUrl }) =>
                  URL.revokeObjectURL(previewUrl),
                );
                setCategoryId("");
                setLandmark("");
                setDescription("");
                setFiles([]);
                setLocation(null);
                setLocationText("");
              }}
            >
              रद्द करा
            </button>
            <button className="btn-primary" disabled={busy}>
              {busy ? "सादर होत आहे..." : `${activeRequestType === "HELP_REQUEST" ? "मदतीची विनंती" : "तक्रार"} सादर करा →`}
            </button>
          </div>
        </form>
      </main>
      {pickerOpen && (
        <div
          className="modal-backdrop map-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && setPickerOpen(false)}
        >
          <section
            className="map-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="map-title"
          >
            <div className="form-head">
              <h2 id="map-title">समस्येचे ठिकाण निवडा</h2>
              <button
                type="button"
                className="icon-button"
                aria-label="बंद करा"
                onClick={() => setPickerOpen(false)}
              >
                ×
              </button>
            </div>
            <form className="map-search" onSubmit={searchLocation}>
              <input
                placeholder="ठिकाण शोधा"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              <button className="btn-soft">शोधा</button>
            </form>
            <Suspense fallback={<div className="map-frame map-loading">नकाशा लोड होत आहे...</div>}>
              <LocationMap
                location={location}
                onPick={({ lat, lon }) => updateLocation(lat, lon)}
              />
            </Suspense>
            <div className="map-controls">
              <button
                type="button"
                className="btn-soft"
                onClick={useCurrentLocation}
              >
                ◎ माझे सध्याचे ठिकाण
              </button>
              <p>{locationText || "शोधा किंवा सध्याचे ठिकाण वापरा"}</p>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-soft"
                onClick={() => setPickerOpen(false)}
              >
                रद्द करा
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={!location}
                onClick={() => setPickerOpen(false)}
              >
                हे ठिकाण निवडा
              </button>
            </div>
          </section>
        </div>
      )}
      {success && (
        <RequestSuccessModal
          token={success.number || success.token}
          title={success.isHelpRequest ? "मदत विनंती सादर झाली" : "तक्रार सादर झाली"}
          message={success.isHelpRequest ? "आपली मदत विनंती यशस्वीरीत्या नोंदवली आहे." : "आपल्या तक्रारीचा टोकन क्रमांक जतन करा."}
          tokenLabel={success.isHelpRequest ? "मदत विनंती क्रमांक" : "आपला टोकन क्रमांक"}
          viewLabel={success.isHelpRequest ? "मदत विनंती पहा →" : "तक्रारीकडे जा →"}
          onClose={() => {
            setSuccess(null);
            navigate("/dashboard");
          }}
          onView={() => {
            setSuccess(null);
            navigate("/services/my-applications");
          }}
        />
      )}
    </>
  );
}

function Field({ label, icon, required, children }) {
  return (
    <div className="field">
      <label className="request-field-label">
        {icon && <span className="request-field-icon"><FormIcon name={icon} /></span>}
        <span>{label}</span>
        {required && <span className="req"> *</span>}
      </label>
      {children}
    </div>
  );
}

function FormIcon({ name }) {
  const props = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  if (name === "category") return <svg {...props}><path d="M4 5h16v14H4zM8 9h8M8 13h5" /></svg>;
  if (name === "description") return <svg {...props}><path d="M6 3.5h8l4 4V20H6zM14 3.5V8h4M9 12h6M9 16h6" /></svg>;
  if (name === "landmark") return <svg {...props}><path d="M3 10h18M5 10v9m4-9v9m6-9v9m4-9v9M3 20h18M12 4l9 5H3z" /></svg>;
  if (name === "location") return <svg {...props}><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
  return <svg {...props}><rect x="3" y="5" width="18" height="15" rx="2" /><circle cx="9" cy="10" r="1.5" /><path d="m4 17 5-4 3 2 3-3 5 5" /></svg>;
}
