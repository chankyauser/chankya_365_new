import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Hero from "../components/Hero";
import StepMobile from "./register/StepMobile";
import StepPersonal from "./register/StepPersonal";
import StepAddress from "./register/StepAddress";
import StepPassword from "./register/StepPassword";
import { registerCitizenApi, getErrorMessage } from "../api/authApi";

const STEPS = [
  { icon: "📱", label: "मोबाईल पडताळणी" },
  { icon: "👤", label: "वैयक्तिक माहिती" },
  { icon: "📍", label: "पत्त्याची माहिती" },
  { icon: "🔒", label: "पासवर्ड सेट करा" },
];

const emptyForm = {
  mobile: "", verified: false, voterRecordSelected: false,
  firstName: "", middleName: "", lastName: "", dob: "", gender: "", voterId: "",
  roleId: "", roleName: "", profile: null,
  building: "", street: "", pincode: "", city: "", constituency: "", assemblyNumber: "", ward: "",
  password: "", confirmPassword: "", agree: false,
};

// प्रत्येक step ची तपासणी. चूक असल्यास message परत करते.
const validate = (step, f) => {
  if (step === 0) {
    if (!/^\d{10}$/.test(f.mobile)) return "10 अंकी मोबाईल नंबर टाका";
    if (!f.verified) return "कृपया मोबाईल नंबरची पडताळणी करा";
  }
  if (step === 1) {
    if (!f.roleId) return "वापरकर्ता प्रकार निवडा";
    if (f.roleName === "Coordinator" && !f.profile) return "स्वयंसेवकासाठी प्रोफाइल फोटो आवश्यक आहे";
    if (!f.firstName.trim() || !f.lastName.trim()) return "पहिले नाव आणि आडनाव आवश्यक आहे";
    if (!f.dob) return "जन्मतारीख निवडा";
    if (!f.gender) return "लिंग निवडा";
  }
  if (step === 2) {
    if (!f.building.trim() || !f.street.trim()) return "इमारत आणि रस्त्याची माहिती भरा";
    if (!/^\d{6}$/.test(f.pincode)) return "6 अंकी पिनकोड टाका";
    if (!f.city.trim()) return "शहर भरा";
    if (!f.constituency || !f.ward) return "विधानसभा आणि प्रभाग निवडा";
  }
  if (step === 3) {
    if (f.password.length < 8) return "पासवर्डमध्ये किमान 8 अक्षरे असावीत";
    if (f.password !== f.confirmPassword) return "पासवर्ड जुळत नाही";
    if (!f.agree) return "कृपया माहितीची पुष्टी करा";
  }
  return "";
};

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const stepMobileRef = useRef(null);

  const isLast = step === STEPS.length - 1;

  const handleNext = async () => {
    if (step === 0) {
      if (!otpSent) return toast.error("मतदाराचे नाव निवडा किंवा शोध पूर्ण होईपर्यंत थांबा");
      return stepMobileRef.current?.verify();
    }
    const error = validate(step, form);
    if (error) return toast.error(error);
    if (!isLast) return setStep(step + 1);

    // शेवटची step: नोंदणी पूर्ण करा
    setSaving(true);
    try {
      const payload = {
        mobile: form.mobile,
        role_id: form.roleId,
        first_name: form.firstName,
        middle_name: form.middleName,
        last_name: form.lastName,
        dob: form.dob,
        gender: form.gender,
        voter_id: form.voterId,
        building: form.building,
        street: form.street,
        pincode: form.pincode,
        city: form.city,
        assembly: form.constituency,
        assembly_id: form.constituency,
        assembly_number: form.assemblyNumber,
        ward: form.ward,
        ward_id: form.ward,
        password: form.password,
      };
      let response;
      if (form.profile) {
        const multipart = new FormData();
        Object.entries(payload).forEach(([key, value]) => multipart.append(key, value ?? ""));
        multipart.append("profile", form.profile);
        response = await registerCitizenApi(multipart);
      } else response = await registerCitizenApi(payload);
      toast.success(response.message || "नोंदणी यशस्वी झाली. कृपया लॉगिन करा.");
      navigate("/login");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const stepProps = { form, setForm };

  return (
    <main className="page narrow">
      {step === 0 && <Hero text="नोंदणी करा आणि नागरिकांच्या समस्या, सूचना व मदतीसाठी आमच्याशी थेट जोडले जा.">
        आपल्या सेवेसाठी <span className="accent">एक विश्वासू व्यासपीठ.</span>
      </Hero>}

      <div className="card form-card">
        <div className="form-head">
          <h2>नवीन नागरिक नोंदणी</h2>
          <Link to="/login" className="link">← लॉगिन पृष्ठावर जा</Link>
        </div>

        {/* Step indicator */}
        <ol className="stepper">
          {STEPS.map(({ icon, label }, i) => (
            <li key={label} className={i === step ? "active" : i < step ? "done" : ""}>
              <span>{i < step ? "✓" : icon}</span>
              <em>{label}</em>
            </li>
          ))}
        </ol>

        {step === 0 && <StepMobile {...stepProps} ref={stepMobileRef} onOtpSentChange={setOtpSent} onVerified={() => { setOtpSent(false); setStep(1); }} />}
        {step === 1 && <StepPersonal {...stepProps} />}
        {step === 2 && <StepAddress {...stepProps} />}
        {step === 3 && <StepPassword {...stepProps} />}

        <div className={`wizard-actions ${step > 0 ? "wizard-actions-row" : ""}`}>
          {step > 0 && <button type="button" className="btn-soft" onClick={() => setStep(step - 1)}>← मागे</button>}
          <button type="button" className="btn-primary" disabled={saving || (step === 0 && !otpSent)} onClick={handleNext}>
            {step === 0 ? "OTP पडताळा →" : isLast ? (saving ? "कृपया थांबा..." : "नोंदणी पूर्ण करा") : "पुढे →"}
          </button>
        </div>
      </div>
    </main>
  );
}
