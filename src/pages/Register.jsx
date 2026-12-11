import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Hero from "../components/Hero";
import StepMobile from "./register/StepMobile";
import StepPersonal from "./register/StepPersonal";
import StepAddress from "./register/StepAddress";
import StepPassword from "./register/StepPassword";
import { registerCitizenApi, getErrorMessage } from "../api/authApi";

const STEPS = ["मोबाईल पडताळणी", "वैयक्तिक माहिती", "पत्त्याची माहिती", "पासवर्ड सेट करा"];

const emptyForm = {
  mobile: "", verified: false,
  firstName: "", middleName: "", lastName: "", dob: "", gender: "", voterId: "",
  building: "", street: "", pincode: "", city: "", constituency: "", ward: "",
  password: "", confirmPassword: "", agree: false,
};

// प्रत्येक step ची तपासणी. चूक असल्यास message परत करते.
const validate = (step, f) => {
  if (step === 0) {
    if (!/^\d{10}$/.test(f.mobile)) return "10 अंकी मोबाईल नंबर टाका";
    if (!f.verified) return "कृपया मोबाईल नंबरची पडताळणी करा";
  }
  if (step === 1) {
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

  const isLast = step === STEPS.length - 1;

  const handleNext = async () => {
    const error = validate(step, form);
    if (error) return toast.error(error);
    if (!isLast) return setStep(step + 1);

    // शेवटची step: नोंदणी पूर्ण करा
    setSaving(true);
    try {
      const response = await registerCitizenApi({
        mobile: form.mobile,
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
        ward: form.ward,
        password: form.password,
      });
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
      <Hero text="नोंदणी करा आणि नागरिकांच्या समस्या, सूचना व मदतीसाठी आमच्याशी थेट जोडले जा.">
        आपल्या सेवेसाठी <span className="accent">एक विश्वासू व्यासपीठ.</span>
      </Hero>

      <div className="card form-card">
        <div className="form-head">
          <h2>नवीन नागरिक नोंदणी</h2>
          <Link to="/login" className="link">← लॉगिन पृष्ठावर जा</Link>
        </div>

        {/* Step indicator */}
        <ol className="stepper">
          {STEPS.map((name, i) => (
            <li key={name} className={i === step ? "active" : i < step ? "done" : ""}>
              <span>{i < step ? "✓" : i + 1}</span>
              <em>{name}</em>
            </li>
          ))}
        </ol>

        {step === 0 && <StepMobile {...stepProps} />}
        {step === 1 && <StepPersonal {...stepProps} />}
        {step === 2 && <StepAddress {...stepProps} />}
        {step === 3 && <StepPassword {...stepProps} />}

        <div className="wizard-actions">
          {step > 0 && <button type="button" className="btn-soft" onClick={() => setStep(step - 1)}>← मागे</button>}
          <button type="button" className="btn-primary" disabled={saving} onClick={handleNext}>
            {isLast ? (saving ? "कृपया थांबा..." : "नोंदणी पूर्ण करा") : "पुढे →"}
          </button>
        </div>
      </div>
    </main>
  );
}
