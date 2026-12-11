import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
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
  const [success, setSuccess] = useState("");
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
        toast.success(res.message || "प्रकार यशस्वीरीत्या मिळाले");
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
      setSuccess(res.data?.complaint_number || "");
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
            <h2>{complaint ? "तक्रार नोंदवा" : "मदतीची विनंती"}</h2>
            <Link to="/dashboard" className="link">
              ← मागे
            </Link>
          </div>
          <Field label="प्रकार" required>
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
          <Field label="जवळचे ठिकाण">
            <div className="input-mic">
              <input
                placeholder="उदा. मंदिराजवळ"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
              />
            </div>
          </Field>
          <Field label="तपशील" required>
            <textarea
              rows="4"
              placeholder="वर्णन करा"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </Field>
          <Field label="समस्या कुठे आहे?" required>
            <button
              type="button"
              className="location-select"
              onClick={() => setPickerOpen(true)}
            >
              <span>📍</span>
              <span className="location-label">
                {locationText || "नकाशावर ठिकाण निवडण्यासाठी टॅप करा"}
              </span>
              <b>निवडा</b>
            </button>
          </Field>
          <Field label="">
            <div className="upload-box">
              <label className="upload-button">
                📷 फाइल जोडा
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
              {busy ? "सादर होत आहे..." : "तक्रार सादर करा →"}
            </button>
          </div>
        </form>
      </main>
      {pickerOpen && (
        <div className="modal-backdrop">
          <section
            className="map-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="map-title"
          >
            <div className="form-head">
              <h2 id="map-title">समस्येचे ठिकाण निवडा</h2>
              <button
                className="icon-button"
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
            <div className="map-frame">
              {location ? (
                <iframe
                  title="नकाशा"
                  src={`https://maps.google.com/maps?q=${location.lat},${location.lon}&z=16&t=h&output=embed`}
                />
              ) : (
                <iframe
                  title="नकाशा"
                  src="https://maps.google.com/maps?q=Panvel%2C%20Maharashtra&z=14&t=h&output=embed"
                />
              )}
            </div>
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
          token={success}
          onClose={() => setSuccess("")}
          onView={() => {
            setSuccess("");
            navigate("/services/my-applications");
          }}
        />
      )}
    </>
  );
}

function Field({ label, required, children }) {
  return (
    <div className="field">
      <label>
        {label}
        {required && <span className="req"> *</span>}
      </label>
      {children}
    </div>
  );
}
