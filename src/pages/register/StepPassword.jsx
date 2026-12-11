import Field from "../../components/Field";

export default function StepPassword({ form, setForm }) {
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <>
      <div className="grid-form">
        <Field label="पासवर्ड" required hint="पासवर्डमध्ये किमान 8 अक्षरे असावीत.">
          <input type="password" name="password" placeholder="किमान 8 अक्षरे" value={form.password} onChange={onChange} />
        </Field>
        <Field label="पासवर्डची पुष्टी करा" required>
          <input type="password" name="confirmPassword" placeholder="पासवर्ड पुन्हा टाका" value={form.confirmPassword} onChange={onChange} />
        </Field>
      </div>
      <label className="check">
        <input type="checkbox" checked={form.agree} onChange={(e) => setForm({ ...form, agree: e.target.checked })} />
        <span>मी दिलेली माहिती माझ्या माहितीनुसार खरी व अचूक आहे, याची मी पुष्टी करतो / करते. *</span>
      </label>
    </>
  );
}
