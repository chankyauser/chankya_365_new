import { useEffect, useState } from "react";
import { toast } from "sonner";
import Field from "../../components/Field";
import { getAssembliesApi, getErrorMessage, getWardsApi } from "../../api/authApi";

export default function StepAddress({ form, setForm }) {
  const [assemblies, setAssemblies] = useState([]);
  const [wards, setWards] = useState([]);

  useEffect(() => {
    Promise.all([getAssembliesApi(), getWardsApi()]).then(([assemblyRes, wardRes]) => {
      setAssemblies(assemblyRes.data || []);
      setWards(wardRes.data || []);
      toast.success(assemblyRes.message || "विधानसभा यादी मिळाली");
      toast.success(wardRes.message || "प्रभाग यादी मिळाली");
    }).catch((err) => toast.error(getErrorMessage(err)));
  }, []);

  const onChange = (e) => setForm((current) => ({ ...current, [e.target.name]: e.target.value }));
  const onAssemblyChange = (e) => {
    const assembly = assemblies.find((item) => String(item.assembly_id) === e.target.value);
    setForm((current) => ({ ...current, constituency: e.target.value, assemblyNumber: assembly?.assembly_number || "", ward: "" }));
  };
  const visibleWards = wards.filter((ward) => !form.assemblyNumber || String(ward.assembly_number) === String(form.assemblyNumber));

  return (
    <div className="grid-form">
      <div className="full"><Field label="इमारतीचे नाव / घर क्रमांक" required><input name="building" placeholder="इमारतीचे नाव किंवा घर क्रमांक" value={form.building} onChange={onChange} /></Field></div>
      <div className="full"><Field label="रस्ता / परिसर" required><input name="street" placeholder="रस्त्याचे नाव / परिसर" value={form.street} onChange={onChange} /></Field></div>
      <Field label="पिनकोड" required><input name="pincode" inputMode="numeric" maxLength={6} placeholder="6 अंकी पिनकोड" value={form.pincode} onChange={(e) => setForm((current) => ({ ...current, pincode: e.target.value.replace(/\D/g, "") }))} /></Field>
      <Field label="शहर" required><input name="city" placeholder="पिनकोडनुसार शहर" value={form.city} onChange={onChange} /></Field>
      <Field label="विधानसभा मतदारसंघ" required>
        <select name="constituency" value={form.constituency || ""} onChange={onAssemblyChange}>
          <option value="">विधानसभा निवडा</option>
          {assemblies.map((assembly) => <option key={assembly.assembly_id} value={assembly.assembly_id}>{assembly.assembly_name} ({assembly.assembly_number})</option>)}
        </select>
      </Field>
      <Field label="प्रभाग / वॉर्ड" required>
        <select name="ward" value={form.ward || ""} onChange={onChange} disabled={!form.constituency}>
          <option value="">प्रभाग निवडा</option>
          {visibleWards.map((ward) => <option key={ward.ward_id} value={ward.ward_id}>{ward.ward_name}</option>)}
        </select>
      </Field>
    </div>
  );
}
