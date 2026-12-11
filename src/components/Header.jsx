import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import { useState } from "react";
import ConfirmModal from "./ConfirmModal";

export default function Header() {
  const { accessToken, user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);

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
          <button className="pill" onClick={() => setConfirmOpen(true)}>
            {user?.firstName} {user?.lastName} • लॉगआउट
          </button>
        ) : (
          <Link to="/login" className="pill">लॉगिन</Link>
        )}
      </div>
      {confirmOpen && <ConfirmModal title="लॉगआउट करायचे आहे?" message="आपण खात्यातून बाहेर पडू इच्छिता?" cancelLabel="रद्द करा" confirmLabel="लॉगआउट" onCancel={() => setConfirmOpen(false)} onConfirm={() => { setConfirmOpen(false); handleLogout(); }} />}
    </header>
  );
}
