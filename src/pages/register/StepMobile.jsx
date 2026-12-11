import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import Field from "../../components/Field";
import { sendOtpApi, verifyOtpApi, getErrorMessage } from "../../api/authApi";
import { searchVoterApi } from "../../api/voterApi";

const voterName = (voter) =>
  voter.fullnamemar ||
  voter.fullname ||
  [voter.name, voter.middlename, voter.surname].filter(Boolean).join(" ");
const voterGenderLabel = (voter) => {
  const gender = String(voter.sex || voter.gender || "").trim().toLowerCase();
  if (["male", "m", "पुरुष"].includes(gender)) return "M";
  if (["female", "f", "स्त्री"].includes(gender)) return "F";
  if (["other", "others", "o", "इतर"].includes(gender)) return "O";
  return "";
};

const StepMobile = forwardRef(function StepMobile(
  { form, setForm, onVerified, onOtpSentChange },
  ref,
) {
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [voters, setVoters] = useState([]);
  const [searchState, setSearchState] = useState("idle");
  const sentOtpFor = useRef("");

  const update = (changes) =>
    setForm((current) => ({ ...current, ...changes }));

  const sendOtp = async (mobile = form.mobile, resend = false) => {
    if (!/^\d{10}$/.test(mobile))
      return toast.error("10 अंकी मोबाईल नंबर टाका");
    if (!resend && sentOtpFor.current === mobile) return;
    sentOtpFor.current = mobile;
    try {
      const res = await sendOtpApi(mobile, "register");
      setOtpSent(true);
      onOtpSentChange?.(true);
      setSecondsLeft(60);
      toast.success(res.message || "OTP पाठवला आहे");
      if (res.data?.otp) setOtp(res.data.otp);
    } catch (err) {
      sentOtpFor.current = "";
      setOtpSent(false);
      onOtpSentChange?.(false);
      toast.error(getErrorMessage(err));
    }
  };

  useEffect(() => {
    if (!otpSent || secondsLeft <= 0) return undefined;
    const timer = window.setTimeout(
      () => setSecondsLeft((remaining) => remaining - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [otpSent, secondsLeft]);

  useEffect(() => {
    if (!/^\d{10}$/.test(form.mobile) || form.verified) {
      setVoters([]);
      setSearchState("idle");
      if (!form.verified) {
        setOtpSent(false);
        onOtpSentChange?.(false);
      }
      return undefined;
    }
    let active = true;
    const mobile = form.mobile;
    setSearchState("searching");
    setVoters([]);
    setOtpSent(false);
    onOtpSentChange?.(false);
    setSecondsLeft(0);
    setOtp("");
    sentOtpFor.current = "";
    const timer = window.setTimeout(async () => {
      try {
        const matches = await searchVoterApi({ mobile });
        if (!active) return;
        setVoters(matches);
        setSearchState(matches.length ? "found" : "none");
        if (!matches.length) {
          await sendOtp(mobile);
        }
      } catch (err) {
        if (!active) return;
        toast.error(getErrorMessage(err));
        setSearchState("none");
        await sendOtp(mobile);
      }
    }, 400);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [form.mobile, form.verified]);

  const chooseVoter = (voter) => {
    update({
      voterRecordSelected: true,
      firstName: voter.name || voter.namem || "",
      middleName: voter.middlename || voter.middlenamem || "",
      lastName: voter.surname || voter.surnamem || "",
      gender:
        String(voter.gender || "").toLowerCase() === "f" ||
        String(voter.sex || "").toLowerCase() === "female"
          ? "female"
          : "male",
      voterId: voter.idcard_no || voter.voter_cd || "",
      mobile: form.mobile,
    });
    setVoters([]);
    setSearchState("selected");
    sendOtp(form.mobile);
  };

  const chooseNotMe = () => {
    setVoters([]);
    setSearchState("none");
    update({ voterRecordSelected: false });
    sendOtp(form.mobile);
  };

  const handleVerify = async () => {
    if (!otp) return toast.error("OTP टाका");
    try {
      const res = await verifyOtpApi(form.mobile, otp, "register");
      update({ verified: true });
      toast.success(res.message || "मोबाईल नंबरची पडताळणी झाली");
      onVerified?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  useImperativeHandle(ref, () => ({ verify: handleVerify, otpSent }), [
    handleVerify,
    otpSent,
  ]);

  return (
    <>
      <Field
        label="मोबाईल नंबर"
        required
        hint="मोबाईल नंबर टाकल्यावर मतदार नोंदी तपासल्या जातील."
      >
        <input
          inputMode="numeric"
          maxLength={10}
          disabled={form.verified}
          placeholder="10 अंकी मोबाईल नंबर"
          value={form.mobile}
          onChange={(e) =>
            update({ mobile: e.target.value.replace(/\D/g, ""), voterRecordSelected: false })
          }
        />
      </Field>

      {searchState === "searching" && (
        <p className="muted voter-status">मतदार नोंदी तपासत आहोत...</p>
      )}
      {searchState === "found" && voters.length > 0 && !form.verified && (
        <Field label="मतदार यादीतील आपले नाव निवडा" required>
          <div className="voter-list">
            {voters.map((voter, index) => (
              <button
                type="button"
                className="voter-option"
                key={`${voter.voter_id || voter.voter_cd || voter.idcard_no}-${index}`}
                onClick={() => chooseVoter(voter)}
              >
                {voter.jpgimage && (
                  <img
                    src={voter.jpgimage.replace(/^http:/, "https:")}
                    alt=""
                  />
                )}
                <span>
                  <strong>
                    {voterName(voter)} ({voterGenderLabel(voter)}-{voter.age || "अज्ञात"})
                  </strong>
                  <small>
                    {voter.ac_no}/{voter.list_no}/{voter.voter_id}
                    · {voter.assembly_name_mar ||
                      voter.assembly_name_eng ||
                      "मतदार नोंद"}{" "} . {voter.idcard_no || voter.voter_cd || ""}
                  </small>
                </span>
                <b>निवडा</b>
              </button>
            ))}
          </div>
          <button type="button" className="not-my-name" onClick={chooseNotMe}>
            या मध्ये माझे नाव नाही
          </button>
        </Field>
      )}

      {otpSent && !form.verified && (
        <>
          <Field label="OTP" required hint="आपल्या मोबाईलवर पाठवलेला OTP टाका.">
            <div className="row">
              <input
                inputMode="numeric"
                maxLength={6}
                placeholder="6 अंकी OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              />
            </div>
          </Field>
          {secondsLeft > 0 ? (
            <p className="otp-countdown">
              OTP पुन्हा पाठवता येईल: ०{Math.floor(secondsLeft / 60)}:
              {String(secondsLeft % 60).padStart(2, "0")}
            </p>
          ) : (
            <button
              type="button"
              className="link-button"
              onClick={() => sendOtp(form.mobile, true)}
            >
              OTP पुन्हा पाठवा
            </button>
          )}
        </>
      )}
      {form.verified && (
        <p className="ok-text">मोबाईल नंबरची पडताळणी पूर्ण झाली.</p>
      )}
    </>
  );
});

export default StepMobile;
