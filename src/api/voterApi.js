import axios from "axios";

// मतदार शोध. माहिती न मिळाल्यास null परत येते.
// TODO: response चे keys तुमच्या search API नुसार जुळवा.
export const searchVoterApi = async (mobile) => {
  try {
    const { data } = await axios.get(import.meta.env.VITE_VOTER_SEARCH_API_URL, {
      params: { mobile },
    });
    const voter = Array.isArray(data?.data) ? data.data[0] : data?.data;
    return voter || null;
  } catch {
    return null;
  }
};
