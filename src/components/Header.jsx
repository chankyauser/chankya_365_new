import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import { useEffect, useRef, useState } from "react";
import ConfirmModal from "./ConfirmModal";

export default function Header() {
  const { accessToken, user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const displayName = [
    user?.firstName || user?.first_name,
    user?.middleName || user?.middle_name,
    user?.lastName || user?.last_name,
  ].filter(Boolean).join(" ") || user?.mobile || "नागरिक";
  const initials = Array.from(
    displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => Array.from(part)[0]).join(""),
  ).join("").toLocaleUpperCase("mr-IN");

  useEffect(() => {
    if (!profileOpen) return undefined;
    const closeOnOutside = (event) => {
      if (!profileRef.current?.contains(event.target)) setProfileOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [profileOpen]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <header className="header">
      <Link to="/" className="brand">
        <img src="/logo.svg" alt="शिवसेना" />
        <span>शिवसेना</span>
      </Link>
      <div className="header-right">
        <span className="tagline">नागरिकांच्या सेवेसाठी सदैव तत्पर</span>
        {accessToken ? (
          <div className="header-profile" ref={profileRef}>
            <button
              type="button"
              className="profile-trigger"
              onClick={() => setProfileOpen((open) => !open)}
              aria-label="प्रोफाइल उघडा"
              aria-haspopup="dialog"
              aria-expanded={profileOpen}
            >
              <span>{initials || "न"}</span>
            </button>
            {profileOpen && (
              <section className="profile-popover" role="dialog" aria-label="नागरिक प्रोफाइल">
                <div className="profile-popover-user">
                  <span className="profile-popover-avatar">{initials || "न"}</span>
                  <div>
                    <strong>{displayName}</strong>
                    <small>नागरिक</small>
                  </div>
                </div>
                <button
                  type="button"
                  className="profile-logout"
                  onClick={() => {
                    setProfileOpen(false);
                    setConfirmOpen(true);
                  }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H5v16h5M16 8l4 4-4 4m4-4H9" /></svg>
                  लॉगआउट
                </button>
              </section>
            )}
          </div>
        ) : (
          <Link to="/login" className="pill">लॉगिन</Link>
        )}
      </div>
      {confirmOpen && <ConfirmModal title="लॉगआउट करायचे आहे?" message="आपण खात्यातून बाहेर पडू इच्छिता?" cancelLabel="रद्द करा" confirmLabel="लॉगआउट" onCancel={() => setConfirmOpen(false)} onConfirm={() => { setConfirmOpen(false); handleLogout(); }} />}
    </header>
  );
}
