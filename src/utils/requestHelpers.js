// "माझे अर्ज" यादी आणि तपशील पान यांच्यासाठी common मदतनीस

export const TABS = [
  { id: "ALL", label: "सर्व" },
  { id: "COMPLAINT", label: "तक्रार" },
  { id: "HELP_REQUEST", label: "मदत" },
  { id: "VISIT", label: "भेट" },
  { id: "FEEDBACK", label: "फीडबॅक" },
];

export const TYPE_ALIASES = {
  COMPLAINT: ["COMPLAINT"],
  HELP_REQUEST: ["HELP_REQUEST", "HELP"],
  FEEDBACK: ["FEEDBACK", "OPINION", "SUGGESTION"],
  VISIT: ["VISIT", "VISIT_REQUEST", "MEETING", "MEETING_REQUEST", "APPOINTMENT"],
};

export const TYPE_LABELS = {
  COMPLAINT: "तक्रार",
  HELP_REQUEST: "मदत",
  FEEDBACK: "फीडबॅक",
  VISIT: "भेट",
};

export const STATUS_LABELS = {
  SUBMITTED: "प्रलंबित",
  NEW: "प्रलंबित",
  ASSIGNED: "नियुक्त",
  IN_PROGRESS: "सुरू आहे",
  REOPENED: "पुन्हा सुरू",
  RESOLVED: "पूर्ण झाले",
  CLOSED: "पूर्ण झाले",
  REJECTED: "नामंजूर",
};

export const normalize = (value) =>
  String(value || "").trim().toUpperCase().replace(/[ -]+/g, "_");

// requestType -> COMPLAINT | HELP_REQUEST | VISIT | FEEDBACK
export const getTypeKey = (item) =>
  Object.keys(TYPE_ALIASES).find((key) => TYPE_ALIASES[key].includes(normalize(item.requestType)));

export const getTypeLabel = (item) => TYPE_LABELS[getTypeKey(item)] || "अर्ज";
export const getCategory = (item) => item.dropdown_value_mar || item.title || item.category || "";
export const getToken = (item) => item.number || item.token || "";
export const getPlace = (item) => item.issueAt || item.issue_at || item.address || item.address1 || "";
export const getAssignee = (item) => {
  const assignee = item?.assignee;
  if (!assignee) return "";
  if (typeof assignee === "string") return assignee;
  if (typeof assignee === "object") {
    return [assignee.name, assignee.mobile].filter(Boolean).join(" · ");
  }
  return String(assignee);
};

// स्थितीचा रंग-प्रकार: pending | progress | done | rejected
export const getTone = (status) => {
  const s = normalize(status);
  if (["RESOLVED", "CLOSED", "कार्यवाही_पूर्ण", "निकाली", "पूर्ण_झाले"].includes(s)) return "done";
  if (["REJECTED", "नामंजूर"].includes(s)) return "rejected";
  if (["IN_PROGRESS", "REOPENED", "ASSIGNED", "कार्यवाही_सुरू", "प्रगतीत", "नियुक्त"].includes(s)) return "progress";
  return "pending";
};

export const getStatusLabel = (status) => STATUS_LABELS[normalize(status)] || status || "प्रलंबित";

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("mr-IN", { day: "numeric", month: "long", year: "numeric" }).format(date);
};

export const formatDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return formatDate(value);
  const day = new Intl.DateTimeFormat("mr-IN", { day: "numeric", month: "long" }).format(date);
  const time = date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
  return `${day} · ${time}`;
};
