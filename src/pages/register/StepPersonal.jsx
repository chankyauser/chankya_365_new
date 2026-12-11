import { useEffect, useState } from "react";
import { toast } from "sonner";
import Field from "../../components/Field";
import { GENDERS } from "../../utils/constants";
import { getErrorMessage, getRolesApi } from "../../api/authApi";
import { searchVoterApi } from "../../api/voterApi";

const voterName = (voter) => voter.fullnamemar || voter.fullname || [voter.name, voter.middlename, voter.surname].filter(Boolean).join(" ");

export default function StepPersonal({ form, setForm }) {
  const [roles, setRoles] = useState([]);
  const [profilePreview, setProfilePreview] = useState("");
  const [voterMatches, setVoterMatches] = useState([]);
  const [voterSearchState, setVoterSearchState] = useState("idle");
  const [searchingVoters, setSearchingVoters] = useState(false);
  useEffect(() => {
    getRolesApi().then((res) => {
      setRoles(res.data || []);
      toast.success(res.message || "वापरकर्ता प्रकार मिळाले");
    }).catch((err) => toast.error(getErrorMessage(err)));
  }, []);

  useEffect(() => {
    if (!form.profile) { setProfilePreview(""); return undefined; }
    const previewUrl = URL.createObjectURL(form.profile);
    setProfilePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [form.profile]);

  useEffect(() => {
    if (form.voterRecordSelected || ![form.firstName, form.middleName, form.lastName, form.gender].every((value) => String(value || "").trim())) {
      setVoterMatches([]);
      setVoterSearchState("idle");
      setSearchingVoters(false);
      return undefined;
    }
    let active = true;
    setVoterMatches([]);
    setVoterSearchState("idle");
    setSearchingVoters(true);
    const timer = window.setTimeout(async () => {
      try {
        const matches = await searchVoterApi({
          firstName: form.firstName.trim(),
          middleName: form.middleName.trim(),
          lastName: form.lastName.trim(),
          gender: form.gender === "male" ? "m" : "f",
        });
        if (!active) return;
        setVoterMatches(matches);
        setVoterSearchState(matches.length ? "found" : "none");
      } catch (err) {
        if (!active) return;
        setVoterMatches([]);
        setVoterSearchState("error");
        toast.error(getErrorMessage(err));
      } finally {
        if (active) setSearchingVoters(false);
      }
    }, 1000);
    return () => { active = false; window.clearTimeout(timer); };
  }, [form.voterRecordSelected, form.firstName, form.middleName, form.lastName, form.gender]);

  // input चे नाव = form चे key
  const onChange = (e) => {
    const role = e.target.name === "roleId" ? roles.find((item) => String(item.role_id) === e.target.value) : null;
    setForm((current) => ({ ...current, [e.target.name]: e.target.value, ...(role ? { roleName: role.role_name } : {}) }));
  };
  const selectedRole = roles.find((role) => String(role.role_id) === String(form.roleId));
  const isCoordinator = selectedRole?.role_name?.toLowerCase() === "coordinator";
  const selectVoter = (voter) => setForm((current) => ({
    ...current,
    voterRecordSelected: true,
    firstName: voter.name || voter.namem || current.firstName,
    middleName: voter.middlename || voter.middlenamem || current.middleName,
    lastName: voter.surname || voter.surnamem || current.lastName,
    gender: String(voter.gender || "").toLowerCase() === "f" || String(voter.sex || "").toLowerCase() === "female" ? "female" : "male",
    voterId: voter.idcard_no || voter.voter_cd || current.voterId,
  }));

  return (
    <div className="grid-form">
      <div className="full">
        <Field label="वापरकर्ता प्रकार" required>
          <select name="roleId" value={form.roleId || ""} onChange={onChange}>
            <option value="">प्रकार निवडा</option>
            {roles.map((role) => <option key={role.role_id} value={role.role_id}>{role.role_name === "Coordinator" ? "स्वयंसेवक" : role.role_name === "Citizen" ? "नागरिक" : role.role_name}</option>)}
          </select>
        </Field>
      </div>
      <div className="full">
        <Field label="वापरकर्ता प्रोफाइल" required={isCoordinator} hint={isCoordinator ? "स्वयंसेवक नोंदणीसाठी प्रोफाइल फोटो आवश्यक आहे." : "प्रोफाइल फोटो (ऐच्छिक)"}>
          <input type="file" accept="image/*" onChange={(e) => setForm((current) => ({ ...current, profile: e.target.files?.[0] || null }))} />
          {form.profile && <div className="profile-preview"><img src={profilePreview} alt="प्रोफाइल पूर्वावलोकन" /><span>{form.profile.name}</span><button type="button" onClick={() => setForm((current) => ({ ...current, profile: null }))}>काढून टाका</button></div>}
        </Field>
      </div>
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
      {(searchingVoters || voterSearchState === "found" || voterSearchState === "none") && <div className="full personal-voter-matches">
        {searchingVoters && <small className="muted">मतदार नोंदी तपासत आहोत...</small>}
        {voterSearchState === "found" && <><b>जुळणारे मतदार</b><div className="voter-list">{voterMatches.map((voter, index) => <button type="button" className="voter-option" key={`${voter.voter_id || voter.voter_cd || voter.idcard_no}-${index}`} onClick={() => selectVoter(voter)}>
          {voter.jpgimage && <img src={voter.jpgimage.replace(/^http:/, "https:")} alt="" />}
          <span><strong>{voterName(voter)}</strong><small>{voter.assembly_name_mar || voter.assembly_name_eng || "मतदार नोंद"} · {voter.idcard_no || voter.voter_cd || ""}</small></span><b>निवडा</b>
        </button>)}</div></>}
        {voterSearchState === "none" && <small className="muted">जुळणारी मतदार नोंद आढळली नाही.</small>}
      </div>}
    </div>
  );
}
