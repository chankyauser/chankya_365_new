import { Fragment, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { getCitizenRequests } from "../api/requestApi";
import {
  TABS,
  TYPE_ALIASES,
  STATUS_LABELS,
  normalize,
  formatDate,
  getTypeLabel,
  getCategory,
  getToken,
  getAssignee,
  getTone,
  getStatusLabel,
} from "../utils/requestHelpers";
import "./applications.css";

const PAGE_SIZE = 10;

export default function MyApplications() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(null);
  const [hasNextPage, setHasNextPage] = useState(false);

  const [tab, setTab] = useState("ALL");
  const [view, setView] = useState("table"); // table | card
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sort, setSort] = useState({ key: "addedDate", direction: "desc" });

  useEffect(() => {
    setLoading(true);
    getCitizenRequests(page, PAGE_SIZE)
      .then((res) => {
        const rows = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.records)
            ? res.data.records
            : [];
        const total = Number(res.totalRecords ?? res.pagination?.totalRecords ?? res.data?.totalRecords);
        setRequests(rows);
        setTotalRecords(Number.isFinite(total) && total > 0 ? total : null);
        setHasNextPage(
          Number.isFinite(total) && total > 0
            ? page * PAGE_SIZE < total
            : rows.length === PAGE_SIZE,
        );
      })
      .catch((err) => toast.error(err.message || "अर्ज मिळू शकले नाहीत"))
      .finally(() => setLoading(false));
  }, [page]);

  // टॅब / शोध / फिल्टर नुसार यादी (नवीन आधी)
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return requests
      .filter((item) => {
        if (
          tab !== "ALL" &&
          !TYPE_ALIASES[tab].includes(normalize(item.requestType))
        )
          return false;
        if (status && normalize(item.status) !== status) return false;
        const date = String(item.addedDate || "").slice(0, 10);
        if (fromDate && date < fromDate) return false;
        if (toDate && date > toDate) return false;
        const text = [
          getToken(item),
          getCategory(item),
          item.description,
          getAssignee(item),
        ]
          .join(" ")
          .toLowerCase();
        return !search || text.includes(search);
      })
      .sort((a, b) => {
        const value = (item) => ({
          requestType: `${getTypeLabel(item)} ${getCategory(item)}`,
          category: getCategory(item),
          assignee: getAssignee(item),
          token: getToken(item),
          description: item.description || "",
          addedDate: item.addedDate || "",
          status: getStatusLabel(item.status),
        })[sort.key] || "";
        const compared = String(value(a)).localeCompare(String(value(b)), "mr", { numeric: true, sensitivity: "base" });
        return sort.direction === "asc" ? compared : -compared;
      });
  }, [requests, tab, query, status, fromDate, toDate, sort]);

  const visible = filtered;
  const firstRecord = requests.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastRecord = (page - 1) * PAGE_SIZE + requests.length;
  const pageCount = totalRecords ? Math.max(1, Math.ceil(totalRecords / PAGE_SIZE)) : null;
  const pageButtons = pageCount
    ? pageCount <= 7
      ? Array.from({ length: pageCount }, (_, index) => index + 1)
      : [...new Set([1, page - 1, page, page + 1, pageCount].filter((number) => number >= 1 && number <= pageCount))]
    : [page];
  const statusOptions = [
    ...new Set(requests.map((r) => normalize(r.status)).filter(Boolean)),
  ];

  const openDetail = (item) => {
    const id = item.id ?? item.requestId;
    if (!id || !item.requestType) {
      toast.error("या अर्जाचा तपशील उपलब्ध नाही");
      return;
    }
    navigate(
      `/services/my-applications/${encodeURIComponent(item.requestType)}/${id}`,
      { state: { request: item } },
    );
  };

  const changeSort = (key) => setSort((current) => ({
    key,
    direction: current.key === key && current.direction === "asc" ? "desc" : "asc",
  }));

  const reset = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  return (
    <>
      <Header />
      <main className="ma-page">
      {/* शीर्षक + शोध बटण */}
      <header className="ma-head">
        <div>
          <Link to="/dashboard" className="ma-back" aria-label="डॅशबोर्ड">
            ← मागे
          </Link>
          <h1>मी केलेले अर्ज</h1>
          <p>आपल्या सर्व अर्जांची माहिती येथे पाहा.</p>
        </div>
        <button
          className={`ma-circle ${searchOpen ? "on" : ""}`}
          onClick={() => setSearchOpen((o) => !o)}
          aria-label="फिल्टर दाखवा किंवा लपवा"
          aria-expanded={searchOpen}
        >
          <FilterIcon />
        </button>
      </header>

      {searchOpen && (
        <section className="ma-search">
          <input
            autoFocus
            value={query}
            onChange={reset(setQuery)}
            placeholder="शोधा: टोकन, विषय, तपशील किंवा जबाबदार..."
            aria-label="अर्ज शोधा"
          />
          <div className="ma-search-row">
            <select value={status} onChange={reset(setStatus)}>
              <option value="">सर्व स्थिती</option>
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s] || s}
                </option>
              ))}
            </select>
            <label>पासून तारीख<input type="date" value={fromDate} max={toDate || undefined} onChange={reset(setFromDate)} aria-label="पासून तारीख" /></label>
            <label>पर्यंत तारीख<input type="date" value={toDate} min={fromDate || undefined} onChange={reset(setToDate)} aria-label="पर्यंत तारीख" /></label>
          </div>
        </section>
      )}

      {/* प्रकार chips + दृश्य बदला */}
      <div className="ma-toolbar">
        <div className="ma-chips">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={tab === t.id ? "on" : ""}
              onClick={() => {
                setTab(t.id);
                setPage(1);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="ma-toggle">
          <button
            className={view === "card" ? "on" : ""}
            onClick={() => setView("card")}
          >
            <GridIcon /> कार्ड
          </button>
          <button
            className={view === "table" ? "on" : ""}
            onClick={() => setView("table")}
          >
            <TableIcon /> टेबल
          </button>
        </div>
      </div>

      <section className="ma-list">
        {loading ? (
          <div className="ma-empty">अर्ज लोड होत आहेत...</div>
        ) : visible.length === 0 ? (
          <div className="ma-empty">
            <span>📂</span>
            <b>अर्ज सापडले नाहीत</b>
            <small>फिल्टर बदला किंवा दुसरा प्रकार निवडा.</small>
          </div>
        ) : view === "card" ? (
          visible.map((item) => (
            <button
              className="ma-card"
              key={`${item.requestType}-${item.id}`}
              onClick={() => openDetail(item)}
            >
              <div className="ma-card-top">
                <b className="ma-token">#{getToken(item)}</b>
                <Badge status={item.status} />
              </div>
              <h3>
                {getTypeLabel(item)}
                {getCategory(item) && ` · ${getCategory(item)}`}
              </h3>
              <p>{item.description || "तपशील उपलब्ध नाही"}</p>
              <div className="ma-card-foot">
                <span>{formatDate(item.addedDate)}</span>
                <span className="ma-owner">
                  {getAssignee(item) && <>जबाबदार: {getAssignee(item)}</>}
                  <i>›</i>
                </span>
              </div>
            </button>
          ))
        ) : (
          <div className="ma-table-wrap">
            <table className="ma-table">
              <thead>
                <tr>
                  <th>अ. क्र.</th>
                  <SortHeader label="प्रकार" field="requestType" sort={sort} onSort={changeSort} />
                  <SortHeader label="टोकन" field="token" sort={sort} onSort={changeSort} />
                  <SortHeader label="तपशील" field="description" sort={sort} onSort={changeSort} />
                  <SortHeader label="तारीख" field="addedDate" sort={sort} onSort={changeSort} />
                  <SortHeader label="जबाबदार" field="assignee" sort={sort} onSort={changeSort} />
                  <SortHeader label="स्थिती" field="status" sort={sort} onSort={changeSort} />
                </tr>
              </thead>
              <tbody>
                {visible.map((item, index) => (
                  <tr
                    key={`${item.requestType}-${item.id}`}
                    onClick={() => openDetail(item)}
                    tabIndex={0}
                    onKeyDown={(event) => event.key === "Enter" && openDetail(item)}
                  >
                    <td>{(page - 1) * PAGE_SIZE + index + 1}</td>
                    <td className="ma-type-cell">
                      <span className="ma-type-badge">{getTypeLabel(item)}</span>
                      <strong>{getCategory(item) || "—"}</strong>
                    </td>
                    <td className="ma-token">#{getToken(item)}</td>
                    <td className="ma-description" title={item.description || ""}>{item.description || "—"}</td>
                    <td>{formatDate(item.addedDate)}</td>
                    <td>{getAssignee(item) || "—"}</td>
                    <td>
                      <Badge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && requests.length > 0 && (
          <nav className="ma-pagination" aria-label="अर्ज यादी पृष्ठे">
            <span>
              दाखवत आहे {firstRecord} ते {lastRecord}{totalRecords ? ` पैकी ${totalRecords} नोंदी` : " नोंदी"} · प्रति पान {PAGE_SIZE}
            </span>
            <div>
              <button type="button" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>
                मागील
              </button>
              {pageButtons.map((pageNumber, index) => (
                <Fragment key={pageNumber}>
                  {pageCount > 7 && index > 0 && pageNumber - pageButtons[index - 1] > 1 && <span className="ma-page-ellipsis">…</span>}
                  <button
                    type="button"
                    className={pageNumber === page ? "active" : ""}
                    aria-current={pageNumber === page ? "page" : undefined}
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                </Fragment>
              ))}
              <button type="button" disabled={!hasNextPage} onClick={() => setPage((current) => current + 1)}>
                पुढील
              </button>
            </div>
          </nav>
        )}
      </section>
      </main>
      <Footer />
    </>
  );
}

function Badge({ status }) {
  return (
    <span className={`ma-badge tone-${getTone(status)}`}>
      {getStatusLabel(status)}
    </span>
  );
}

function SortHeader({ label, field, sort, onSort }) {
  return <th><button className="ma-sort" onClick={() => onSort(field)}>{label}<span>{sort.key === field ? (sort.direction === "asc" ? "↑" : "↓") : "↕"}</span></button></th>;
}

/* छोटे icons */
const icon = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};
const FilterIcon = () => (
  <svg {...icon} width="22" height="22">
    <path d="M4 6h16M7 12h10m-7 6h4" />
    <circle cx="8" cy="6" r="1.5" fill="currentColor" />
    <circle cx="15" cy="12" r="1.5" fill="currentColor" />
    <circle cx="11" cy="18" r="1.5" fill="currentColor" />
  </svg>
);
const GridIcon = () => (
  <svg {...icon}>
    <rect x="4" y="4" width="6" height="6" rx="1" />
    <rect x="14" y="4" width="6" height="6" rx="1" />
    <rect x="4" y="14" width="6" height="6" rx="1" />
    <rect x="14" y="14" width="6" height="6" rx="1" />
  </svg>
);
const TableIcon = () => (
  <svg {...icon}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <path d="M4 10h16M4 15h16" />
  </svg>
);
