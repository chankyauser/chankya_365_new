import axios from "axios";
import { toast } from "sonner";

// मतदार शोध. माहिती न मिळाल्यास null परत येते.
// TODO: response चे keys तुमच्या search API नुसार जुळवा.
export const searchVoterApi = async ({ mobile, firstName, middleName, lastName, gender } = {}) => {
  const payload = {
    pageNo: 1,
    recordPerPage: 100,
    fname: firstName || "",
    lname: lastName || "",
    mname: middleName || "",
    gender: gender || "",
    acnos: "",
    relative_name: "",
    age: "",
    idcardno: "",
    advance_search: "",
    district_name: "",
    assembly_no: "",
    list_no: "",
    list: "",
    mobile: mobile || "",
  };
  const { data } = await axios.post(import.meta.env.VITE_VOTER_SEARCH_API_URL, payload);
  if (data?.error) throw new Error(data.message || "मतदार शोधता आला नाही");
  if (data?.message) toast.success(data.message);
  return Array.isArray(data?.data) ? data.data : data?.data ? [data.data] : [];
};
