// import api from "./axios";

// export const getRequestCategories = async () => {
//   const { data } = await api.get("/citizen/requests/categories");
//   if (data.error || data.statusCode !== 200) throw new Error(data.message || "वर्ग लोड होऊ शकले नाहीत");
//   return data;
// };

// export const submitCitizenRequest = async (payload) => {
//   const { data } = await api.post("/citizen/requests/post_request", payload, {
//     headers: { "Content-Type": "multipart/form-data" },
//   });
//   if (data.error || ![200, 201].includes(data.statusCode)) throw new Error(data.message || "विनंती सादर झाली नाही");
//   return data;
// };
