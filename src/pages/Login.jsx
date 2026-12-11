import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import Hero from "../components/Hero";
import Field from "../components/Field";
import { loginWithPassword, loginWithOtp } from "../store/authSlice";
import { sendOtpApi, getErrorMessage } from "../api/authApi";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { accessToken, loading } = useSelector((s) => s.auth);

  const [tab, setTab] = useState("password"); // password | otp
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  if (accessToken) return <Navigate to="/dashboard" replace />;

  const isMobileValid = /^\d{10}$/.test(mobile);

  const handleSendOtp = async () => {
    if (!isMobileValid) return toast.error("10 अंकी मोबाईल नंबर टाका");
    try {
      const res = await sendOtpApi(mobile, "login");
      setOtpSent(true);
      toast.success(res.message);
      if (res.data?.otp) setOtp(res.data.otp); // फक्त testing साठी: OTP आपोआप भरतो
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isMobileValid) return toast.error("10 अंकी मोबाईल नंबर टाका");

    const action =
      tab === "password"
        ? loginWithPassword({ mobile, password })
        : loginWithOtp({ mobile, otp });

    if (tab === "password" && !password) return toast.error("पासवर्ड टाका");
    if (tab === "otp" && !otp) return toast.error("OTP टाका");

    const result = await dispatch(action);
    if (result.meta.requestStatus === "fulfilled") {
      toast.success(result.payload?.message || "लॉगिन यशस्वी");
      navigate("/dashboard", { replace: true });
    } else {
      toast.error(result.payload);
    }
  };

  return (
    <main className="page narrow">
      <Hero
        badge="नागरिक सहाय्यता केंद्र"
        text="आपली अडचण आम्हाला सांगा. मदत करण्यासाठी आम्ही सदैव आपल्या सोबत आहोत."
      >
        आपल्या लाडक्या नागरिकांच्या समस्या सोडवण्यासाठी <span className="accent">आम्ही येथे आहोत.</span>
      </Hero>

      <form className="card form-card" onSubmit={handleSubmit}>
        <div className="form-head">
          <h2>लॉगिन करा</h2>
          <Link to="/register" className="link">नवीन नोंदणी</Link>
        </div>

        <div className="tabs">
          <button type="button" className={tab === "password" ? "active" : ""} onClick={() => setTab("password")}>पासवर्ड</button>
          <button type="button" className={tab === "otp" ? "active" : ""} onClick={() => setTab("otp")}>OTP</button>
        </div>

        <Field label="मोबाईल नंबर">
          <input
            inputMode="numeric"
            maxLength={10}
            placeholder="10 अंकी मोबाईल नंबर"
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
          />
        </Field>

        {tab === "password" ? (
          <Field label="पासवर्ड">
            <input type="password" placeholder="पासवर्ड टाका" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
        ) : (
          <Field label="OTP">
            <div className="row">
              <input inputMode="numeric" maxLength={6} placeholder="6 अंकी OTP" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
              <button type="button" className="btn-soft" onClick={handleSendOtp}>{otpSent ? "पुन्हा पाठवा" : "OTP पाठवा"}</button>
            </div>
          </Field>
        )}

        <button className="btn-primary" disabled={loading}>{loading ? "कृपया थांबा..." : "लॉगिन"}</button>
      </form>
    </main>
  );
}
