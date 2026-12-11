import Field from "../../components/Field";
import { CONSTITUENCIES, WARDS } from "../../utils/constants";

export default function StepAddress({ form, setForm }) {
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div className="grid-form">
      <div className="full">
        <Field label="इमारतीचे नाव / घर क्रमांक" required>
          <input name="building" placeholder="इमारतीचे नाव किंवा घर क्रमांक" value={form.building} onChange={onChange} />
        </Field>
      </div>
      <div className="full">
        <Field label="रस्ता / परिसर" required>
          <input name="street" placeholder="रस्त्याचे नाव / परिसर" value={form.street} onChange={onChange} />
        </Field>
      </div>
      <Field label="पिनकोड" required>
        <input name="pincode" inputMode="numeric" maxLength={6} placeholder="6 अंकी पिनकोड" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "") })} />
      </Field>
      <Field label="शहर" required>
        <input name="city" placeholder="पिनकोडनुसार शहर" value={form.city} onChange={onChange} />
      </Field>
      <Field label="विधानसभा मतदारसंघ" required>
        <select name="constituency" value={form.constituency} onChange={onChange}>
          <option value="">विधानसभा निवडा</option>
          {CONSTITUENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="प्रभाग / वॉर्ड" required>
        <select name="ward" value={form.ward} onChange={onChange}>
          <option value="">प्रभाग निवडा</option>
          {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
        </select>
      </Field>
    </div>
  );
}
