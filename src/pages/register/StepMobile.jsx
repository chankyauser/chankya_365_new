import { useState } from "react";
import toast from "react-hot-toast";
import Field from "../../components/Field";
import { sendOtpApi, verifyOtpApi, getErrorMessage } from "../../api/authApi";
import { searchVoterApi } from "../../api/voterApi";

export default function StepMobile({ form, setForm }) {
  const [otp, setOtp] = useState("");
  const [voterFound, setVoterFound] = useState(null); // null = अजून शोध नाही

  const update = (changes) => setForm((f) => ({ ...f, ...changes }));

  const handleSendOtp = async () => {
    if (!/^\d{10}$/.test(form.mobile)) return toast.error("10 अंकी मोबाईल नंबर टाका");
    try {
      const res = await sendOtpApi(form.mobile, "register");
      toast.success(res.message);
      if (res.data?.otp) setOtp(res.data.otp); // फक्त testing साठी
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleVerify = async () => {
    if (!otp) return toast.error("OTP टाका");
    try {
      await verifyOtpApi(form.mobile, otp, "register");
      update({ verified: true });

      // मतदार माहिती शोधा आणि मिळाल्यास भरा
      const voter = await searchVoterApi(form.mobile);
      setVoterFound(!!voter);
      if (voter) {
        // TODO: keys तुमच्या search API नुसार बदला
        update({
          verified: true,
          firstName: voter.first_name || "",
          lastName: voter.last_name || "",
          voterId: voter.voter_id || "",
        });
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <Field label="मोबाईल नंबर" required hint="आपल्या मोबाईल नंबरवर आलेला OTP टाकून पडताळणी पूर्ण करा.">
        <div className="row">
          <input
            inputMode="numeric"
            maxLength={10}
            disabled={form.verified}
            placeholder="10 अंकी मोबाईल नंबर"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, "") })}
          />
          <button type="button" className="btn-soft" disabled={form.verified} onClick={handleSendOtp}>OTP पाठवा</button>
        </div>
      </Field>

      <Field label="OTP" required>
        <div className="row">
          <input inputMode="numeric" maxLength={6} disabled={form.verified} placeholder="6 अंकी OTP" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
          <button type="button" className="btn-soft" disabled={form.verified} onClick={handleVerify}>OTP पडताळा</button>
        </div>
      </Field>

      {form.verified && <p className="ok-text">मोबाईल नंबरची पडताळणी पूर्ण झाली.</p>}
      {voterFound === false && (
        <div className="notice">
          <b>मतदाराची माहिती उपलब्ध नाही</b>
          <small>कृपया पुढील पायरीत आपली वैयक्तिक माहिती स्वतः भरा.</small>
        </div>
      )}
      {voterFound === true && (
        <div className="notice">
          <b>मतदाराची माहिती मिळाली</b>
          <small>पुढील पायरीतील माहिती आपोआप भरली आहे. आवश्यक असल्यास बदला.</small>
        </div>
      )}
    </>
  );
}
