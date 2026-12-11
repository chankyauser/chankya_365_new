import Field from "../../components/Field";
import { GENDERS } from "../../utils/constants";

export default function StepPersonal({ form, setForm }) {
  // input चे नाव = form चे key
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div className="grid-form">
      <Field label="पहिले नाव" required>
        <input name="firstName" placeholder="पहिले नाव" value={form.firstName} onChange={onChange} />
      </Field>
      <Field label="वडिलांचे / मधले नाव">
        <input name="middleName" placeholder="मधले नाव" value={form.middleName} onChange={onChange} />
      </Field>
      <Field label="आडनाव" required>
        <input name="lastName" placeholder="आडनाव" value={form.lastName} onChange={onChange} />
      </Field>
      <Field label="जन्मतारीख" required>
        <input type="date" name="dob" value={form.dob} onChange={onChange} />
      </Field>
      <Field label="लिंग" required>
        <select name="gender" value={form.gender} onChange={onChange}>
          <option value="">लिंग निवडा</option>
          {GENDERS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
        </select>
      </Field>
      <Field label="मतदार ओळखपत्र क्रमांक (ऐच्छिक)">
        <input name="voterId" placeholder="उदा. ABC1234567" value={form.voterId} onChange={onChange} />
      </Field>
    </div>
  );
}
