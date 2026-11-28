import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Award, BookOpen, CalendarDays, Check, ChevronDown, Coffee, Croissant, Download, Eye, LayoutDashboard, LogOut, Plus, Search, Sparkles, Users, X } from "lucide-react";
import api, { unwrapList } from "../../services/api";
import { EmptyState, errorText, Loading, Toast } from "../common/Ui";
import { modules } from "./resourceConfig";
import { dashboardNav } from "./navigation";

export function Protected({ user, loading, children }) {
  if (loading)
    return (
      <div className="full-loading">
        <Loading />
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export function Dashboard({ user, signOut }) {
  const location = useLocation(),
    navigate = useNavigate();
  const active = location.pathname.split("/")[2];
  const visibleNav = dashboardNav.filter(
    ([, path]) => path !== "/dashboard/staff" || user.role === "admin",
  );
  return (
    <div className="dashboard-shell">
      <aside className="dash-sidebar">
        <Link to="/" className="brand">
          <span className="brand-mark">M</span>
          <span>
            MIRROR <small>INSTITUTE</small>
          </span>
        </Link>
        <div className="dash-nav-label">WORKSPACE</div>
        <nav>
          {visibleNav.map(([label, path, Icon]) => (
            <Link
              key={path}
              to={path}
              className={
                (
                  path === "/dashboard"
                    ? !active
                    : active === path.split("/")[2]
                )
                  ? "active"
                  : ""
              }
            >
              <Icon size={17} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-chip">
            <span className="user-avatar">
              {user.first_name?.[0] || user.username?.[0] || "M"}
            </span>
            <span>
              <b>{user.first_name || user.username}</b>
              <small>{user.role}</small>
            </span>
          </div>
          <button
            onClick={() => {
              signOut();
              navigate("/");
            }}
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <div className="dash-main">
        <header className="dash-topbar">
          <div>
            <span className="dash-top-kicker">
              MIRROR INSTITUTE / WORKSPACE
            </span>
            <strong>{active ? modules[active]?.title : "Overview"}</strong>
          </div>
          <Link to="/" className="view-site">
            View website <ArrowRight size={15} />
          </Link>
        </header>
        <div className="dash-content">
          {active &&
          modules[active] &&
          visibleNav.some(([, path]) => path === location.pathname) ? (
            <ResourceManager resource={active} config={modules[active]} userRole={user.role} />
          ) : (
            <DashboardOverview />
          )}
        </div>
      </div>
    </div>
  );
}

export function DashboardOverview() {
  const [data, setData] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/dashboard/")
      .then(({ data }) => setData(data))
      .catch(() => setError("Could not load institute overview."));
  }, []);
  const stats = [
    ["Enrolled students", data?.students ?? "—", Users, "Active learner records"],
    ["Active courses", data?.courses ?? "—", BookOpen, "Programs and training"],
    [
      "Pending admissions",
      data?.admissions ?? "—",
      CalendarDays,
      "Ready for review",
    ],
    [
      "Collected revenue",
      data ? `₹${Number(data.revenue).toLocaleString("en-IN")}` : "—",
      Coffee,
      "Paid fees to date",
    ],
  ];
  return (
    <>
      <div className="dash-welcome">
        <div>
          <span className="eyebrow">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
          <h1>
            A little progress, <em>every day.</em>
          </h1>
          <p>Here’s what’s happening across Mirror today.</p>
        </div>
        <Link to="/dashboard/courses" className="button button-dark">
          <Plus size={16} /> Add a course
        </Link>
      </div>
      {error && <Toast text={error} />}
      <div className="stats-grid">
        {stats.map(([label, value, Icon, note]) => (
          <article className="stat-card" key={label}>
            <div className="stat-card-top">
              <span>{label}</span>
              <Icon size={18} />
            </div>
            <strong>{value}</strong>
            <small>{note}</small>
          </article>
        ))}
      </div>
      <div className="overview-grid">
        <section className="dash-panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">The bigger picture</span>
              <h2>Institute at a glance</h2>
            </div>
            <span className="panel-period">
              All time <ChevronDown size={14} />
            </span>
          </div>
          <div className="overview-bars">
            {[
              ["Students", data?.students || 0],
              ["Courses", data?.courses || 0],
              ["Trainers", data?.trainers || 0],
              ["Upcoming classes", data?.upcoming_sessions || 0],
            ].map(([label, value], i) => (
              <div className="bar-row" key={label}>
                <span>{label}</span>
                <div className="bar-track">
                  <i
                    style={{
                      width: `${Math.max(7, Math.min(100, (Number(value) || 0) * 8))}%`,
                      opacity: 1 - i * 0.1,
                    }}
                  />
                </div>
                <b>{value}</b>
              </div>
            ))}
          </div>
          <div className="panel-footnote">
            Live figures from institute records
          </div>
        </section>
        <section className="dash-panel quick-panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">Keep things moving</span>
              <h2>Quick actions</h2>
            </div>
          </div>
          <div className="quick-links">
            <Link to="/dashboard/admissions">
              <span>
                <CalendarDays />
              </span>
              <div>
                <b>Review applications</b>
                <small>Review and approve new admissions</small>
              </div>
              <ArrowRight />
            </Link>
            <Link to="/dashboard/sessions">
              <span>
                <BookOpen />
              </span>
              <div>
                <b>Schedule a class</b>
                <small>Plan the next practical session</small>
              </div>
              <ArrowRight />
            </Link>
            <Link to="/dashboard/payments">
              <span>
                <Coffee />
              </span>
              <div>
                <b>Record a payment</b>
                <small>Keep student accounts up to date</small>
              </div>
              <ArrowRight />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}

export function ResourceManager({ resource, config, userRole }) {
  const [rows, setRows] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [query, setQuery] = useState(""),
    [editing, setEditing] = useState(null),
    [notice, setNotice] = useState(""),
    [page, setPage] = useState(1);
  const [modal, setModal] = useState(false);
  const apiPath = `/${resource}/`;
  async function load() {
    setLoading(true);
    setError("");
    try {
      let next = apiPath;
      const allRows = [];
      while (next) {
        const { data } = await api.get(next);
        allRows.push(...unwrapList(data));
        next = data.next;
      }
      setRows(allRows);
    } catch (e) {
      setError(
        e.response?.data
          ? errorText(e.response.data)
          : "Unable to load records. Please check your API connection and access.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, [resource]);
  const filtered = rows.filter((row) =>
    Object.values(row).some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(query.toLowerCase()),
    ),
  );
  const pageRows = filtered.slice((page - 1) * 10, page * 10);
  function openForm(row = null) {
    setEditing(row);
    setModal(true);
  }
  async function save(values) {
    setError("");
    try {
      let payload = values;
      if (resource === "admissions" && values.document instanceof File && values.document.size) {
        payload = new FormData();
        Object.entries(values).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") payload.append(key, value);
        });
      } else if (resource === "course-notes" || resource === "certificates") {
        payload = new FormData();
        Object.entries(values).forEach(([key, value]) => {
          if (value === undefined || value === null || value === "") return;
          if (value instanceof File && value.size === 0) return;
          payload.append(key, value);
        });
      } else if (resource === "admissions") {
        const { document, ...withoutDocument } = values;
        payload = withoutDocument;
      }
      if (editing) await api.patch(`${apiPath}${editing.id}/`, payload);
      else await api.post(apiPath, payload);
      setModal(false);
      setNotice(
        `${config.singular} ${editing ? "updated" : "created"} successfully.`,
      );
      load();
      setTimeout(() => setNotice(""), 3200);
    } catch (e) {
      const detail = e.response?.data;
      const message = detail ? errorText(detail) : "Could not save this record.";
      throw new Error(message);
    }
  }
  async function remove(row) {
    if (
      !window.confirm(
        `Delete this ${config.singular.toLowerCase()}? This action cannot be undone.`,
      )
    )
      return;
    try {
      await api.delete(`${apiPath}${row.id}/`);
      setNotice("Record deleted.");
      load();
      setTimeout(() => setNotice(""), 3200);
    } catch {
      setError(
        "This record could not be deleted. It may still be linked to other records.",
      );
    }
  }
  async function updateStatus(row, status) {
    try {
      await api.patch(`${apiPath}${row.id}/`, { status });
      load();
    } catch {
      setError("Could not update the application status.");
    }
  }
  async function downloadDocument(row) {
    try {
      const { data } = await api.get(`${apiPath}${row.id}/document_download/`, { responseType: "blob" });
      const url = URL.createObjectURL(data);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `admission-${row.id}-document`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("The admission document could not be downloaded.");
    }
  }
  async function openNote(row) {
    const noteWindow = window.open("about:blank", "_blank");
    if (!noteWindow) {
      setError("Allow pop-ups to open course notes.");
      return;
    }
    noteWindow.opener = null;
    try {
      const { data } = await api.get(`${apiPath}${row.id}/view/`, { responseType: "blob" });
      const url = URL.createObjectURL(data);
      noteWindow.location.replace(url);
      window.setTimeout(() => URL.revokeObjectURL(url), 300000);
    } catch {
      noteWindow.close();
      setError("The course note could not be opened.");
    }
  }
  async function openCertificate(row) {
    const certificateWindow = window.open("about:blank", "_blank");
    if (!certificateWindow) {
      setError("Allow pop-ups to open certificates.");
      return;
    }
    certificateWindow.opener = null;
    try {
      const { data } = await api.get(`${apiPath}${row.id}/view/`, { responseType: "blob" });
      const url = URL.createObjectURL(data);
      certificateWindow.location.replace(url);
      window.setTimeout(() => URL.revokeObjectURL(url), 300000);
    } catch {
      certificateWindow.close();
      setError("The certificate could not be opened.");
    }
  }
  return (
    <section className="resource-view">
      <div className="resource-title">
        <div>
          <span className="eyebrow">Manage your institute</span>
          <h1>{config.title}</h1>
          <p>Keep your records accurate and up to date.</p>
        </div>
        <button className="button button-dark" onClick={() => openForm()}>
          <Plus size={16} /> Add {config.singular.toLowerCase()}
        </button>
      </div>
      {notice && (
        <div className="toast">
          <Check size={16} />
          {notice}
        </div>
      )}
      {error && <Toast text={error} />}
      <div className="table-card">
        <div className="table-toolbar">
          <div>
            <strong>{filtered.length} records</strong>
            <span>·</span>
            <span>All records</span>
          </div>
          <label className="table-search">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search records"
            />
          </label>
        </div>
        {loading ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <EmptyState text="No matching records yet. Add your first record to get started." />
        ) : (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    {config.columns.map((col) => (
                      <th key={col}>{col.replaceAll("_", " ")}</th>
                    ))}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((row) => (
                    <tr key={row.id}>
                      {config.columns.map((col) => (
                        <td key={col}>
                          {col === "status" ? (
                            <span className={`status-pill status-${row[col]}`}>
                              {row[col]}
                            </span>
                          ) : col === "image" && row[col] ? (
                            <img
                              className="table-thumb"
                              src={row[col]}
                              alt=""
                            />
                          ) : typeof row[col] === "boolean" ? (
                            <span
                              className={
                                row[col]
                                  ? "status-pill status-paid"
                                  : "status-pill status-pending"
                              }
                            >
                              {row[col] ? "Yes" : "No"}
                            </span>
                          ) : (
                            String(row[col] ?? "—")
                          )}
                        </td>
                      ))}
                      <td>
                        <div className="row-actions">
                          {resource === "admissions" && row.document_available && (
                            <button onClick={() => downloadDocument(row)} aria-label={`Download document for ${row.name}`}><Download size={13} /> Document</button>
                          )}
                          {resource === "course-notes" && (
                            <button onClick={() => openNote(row)}>
                              <Eye size={13} /> Open
                            </button>
                          )}
                          {resource === "certificates" && row.file_name && (
                            <button onClick={() => openCertificate(row)}>
                              <Eye size={13} /> Open
                            </button>
                          )}
                          {resource === "admissions" &&
                            row.status === "pending" && (
                              <>
                                <button
                                  className="approve-button"
                                  onClick={() => updateStatus(row, "approved")}
                                >
                                  Approve
                                </button>
                                <button
                                  className="reject-button"
                                  onClick={() => updateStatus(row, "rejected")}
                                >
                                  Reject
                                </button>
                              </>
                            )}
                          <button onClick={() => openForm(row)}>Edit</button>
                          <button
                            className="delete-action"
                            onClick={() => remove(row)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-pagination">
              <span>
                Showing {Math.min((page - 1) * 10 + 1, filtered.length)}–
                {Math.min(page * 10, filtered.length)} of {filtered.length}
              </span>
              <div>
                <button disabled={page === 1} onClick={() => setPage(page - 1)}>
                  Previous
                </button>
                <button
                  disabled={page * 10 >= filtered.length}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
      {modal && (
        <ResourceModal
          config={config}
          userRole={userRole}
          row={editing}
          onClose={() => setModal(false)}
          onSave={save}
        />
      )}
    </section>
  );
}

export function ResourceModal({ config, row, onClose, onSave, userRole }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [relationOptions, setRelationOptions] = useState({}),
    [relationsLoading, setRelationsLoading] = useState(false),
    [relationError, setRelationError] = useState("");

  useEffect(() => {
    const endpoints = [
      ...new Set(
        config.fields
          .filter(([, , type, relation]) => (
            type === "relation" && (!relation.adminOnly || userRole === "admin")
          ))
          .map(([, , , relation]) => relation.endpoint),
      ),
    ];
    if (!endpoints.length) return undefined;

    let active = true;
    setRelationsLoading(true);
    setRelationError("");
    Promise.all(
      endpoints.map(async (endpoint) => {
        let next = endpoint;
        const options = [];
        while (next) {
          const { data } = await api.get(next);
          options.push(...unwrapList(data));
          next = data.next;
        }
        return [endpoint, options];
      }),
    )
      .then((entries) => {
        if (active) setRelationOptions(Object.fromEntries(entries));
      })
      .catch(() => {
        if (active) setRelationError("Could not load related records for the dropdowns.");
      })
      .finally(() => {
        if (active) setRelationsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [config, userRole]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(e.currentTarget),
      values = {};
    config.fields.forEach(([key, , type, options]) => {
      if (options?.adminOnly && userRole !== "admin") return;
      if (key === "password" && !data.get(key)) return;
      if (type === "relation" && options.multiple) {
        values[key] = data.getAll(key).map(Number);
      } else if (type === "relation") {
        const selected = data.get(key);
        if (selected) values[key] = Number(selected);
      } else if (type === "checkbox") values[key] = data.get(key) === "on";
      else if (data.get(key) !== "") values[key] = data.get(key);
    });
    try {
      if (config.singular === "Student") {
        const {
          username,
          email,
          first_name,
          last_name,
          password,
          phone,
          ...rest
        } = values;
        Object.assign(rest, {
          user: { username, email, first_name, last_name, phone, password },
        });
        await onSave(rest);
      } else {
        await onSave(values);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form className="resource-modal" onSubmit={submit}>
        <div className="modal-heading">
          <div>
            <span className="section-kicker">
              {row ? "Update record" : "New record"}
            </span>
            <h2>
              {row ? `Edit ${config.singular}` : `Add ${config.singular}`}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">
            <X />
          </button>
        </div>
        {error && <Toast text={error} />}
        {relationError && <Toast text={relationError} />}
        <div className="modal-fields">
          {config.fields.filter(([, , , options]) => (
            !options?.adminOnly || userRole === "admin"
          )).map(([key, label, type, options]) => {
            const value =
              key === "username"
                ? row?.user?.username
                : key === "email" && config.singular === "Student"
                  ? row?.user?.email
                  : row?.[key];
            const required =
              ([
                "title",
                "name",
                "email",
                "username",
                "student_id",
                "category",
                "duration",
                "fees",
                "student",
                "course",
                "batch",
                "starts_at",
                "ends_at",
                "amount",
                "certificate_number",
                "issued_at",
              ].includes(key) &&
                !row) ||
              (key === "password" && !row);
            const choices =
              type === "relation" ? relationOptions[options.endpoint] || [] : [];
            return (
              <label className="field" key={key}>
                <span>{label}</span>
                {type === "file" ? (
                  <input
                    name={key}
                    type="file"
                    accept={config.singular === "Course note"
                      ? ".pdf,application/pdf"
                      : config.singular === "Certificate"
                        ? ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                        : ".pdf,.jpg,.jpeg,.png"}
                    required={key === "file" && !row}
                  />
                ) : type === "textarea" ? (
                  <textarea name={key} rows="3" defaultValue={value || ""} />
                ) : type === "relation" ? (
                  <>
                    <select
                      name={key}
                      defaultValue={
                        options.multiple
                          ? (Array.isArray(value) ? value.map(String) : [])
                          : value ?? ""
                      }
                      multiple={Boolean(options.multiple)}
                      required={required}
                      disabled={relationsLoading || !choices.length}
                    >
                      {!options.multiple && (
                        <option value="" disabled={required}>
                          {relationsLoading
                            ? "Loading options…"
                            : choices.length
                              ? required
                                ? "Select an option"
                                : "No selection"
                              : "No options available"}
                        </option>
                      )}
                      {choices.map((option) => (
                        <option key={option.id} value={option.id}>
                          {options.labelFields
                            .map((field) => option[field])
                            .filter(Boolean)
                            .join(" — ") || `#${option.id}`}
                        </option>
                      ))}
                    </select>
                    {options.multiple && (
                      <small className="field-helper">
                        Hold Ctrl or Command to select multiple.
                      </small>
                    )}
                  </>
                ) : type === "select" ? (
                  <select
                    name={key}
                    defaultValue={value || options.split(",")[0]}
                  >
                    {options.split(",").map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                ) : type === "checkbox" ? (
                  <input
                    name={key}
                    type="checkbox"
                    defaultChecked={value ?? false}
                  />
                ) : (
                  <input
                    name={key}
                    type={key === "password" ? "password" : type || "text"}
                    defaultValue={key === "password" ? "" : value || ""}
                    minLength={key === "password" ? 8 : undefined}
                    required={required}
                  />
                )}
              </label>
            );
          })}
        </div>
        <div className="modal-actions">
          <button
            type="button"
            className="button button-outline"
            onClick={onClose}
          >
            Cancel
          </button>
          <button disabled={busy} className="button button-dark">
            {busy ? "Saving…" : "Save changes"} <Check size={15} />
          </button>
        </div>
      </form>
    </div>
  );
}

export function StudentPortal({ user, signOut }) {
  const [overview, setOverview] = useState(null),
    [records, setRecords] = useState({}),
    [error, setError] = useState("");
  useEffect(() => {
    Promise.all([
      api.get("/dashboard/"),
      api.get("/students/"),
      api.get("/sessions/"),
      api.get("/attendance/"),
      api.get("/payments/"),
      api.get("/assessments/"),
      api.get("/certificates/"),
      api.get("/course-notes/"),
    ])
      .then(([o, s, sc, a, p, as, c, n]) => {
        setOverview(o.data);
        setRecords({
          student: unwrapList(s.data)[0],
          sessions: unwrapList(sc.data),
          attendance: unwrapList(a.data),
          payments: unwrapList(p.data),
          assessments: unwrapList(as.data),
          certificates: unwrapList(c.data),
          notes: unwrapList(n.data),
        });
      })
      .catch(() => setError("Could not load your learning information."));
  }, []);
  return (
    <div className="portal-shell">
      <header className="portal-header">
        <Link to="/" className="brand">
          <span className="brand-mark">M</span>
          <span>
            MIRROR <small>LEARNING PORTAL</small>
          </span>
        </Link>
        <div className="portal-user">
          <span>Welcome, {user.first_name || user.username}</span>
          <button onClick={signOut}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </header>
      <main className="portal-content">
        <div className="dash-welcome">
          <div>
            <span className="eyebrow">Your Mirror learning space</span>
            <h1>
              Keep your craft <em>growing.</em>
            </h1>
            <p>Everything you need for your next class, all in one place.</p>
          </div>
        </div>
        {error && <Toast text={error} />}
        <div className="stats-grid portal-stats">
          {[
            ["Courses", overview?.courses ?? "—", BookOpen],
            [
              "Attendance",
              overview ? `${overview.attendance_rate}%` : "—",
              Check,
            ],
            ["Assessments", overview?.assessments ?? "—", Award],
            ["Certificates", overview?.certificates ?? "—", Sparkles],
          ].map(([l, v, I]) => (
            <article className="stat-card" key={l}>
              <div className="stat-card-top">
                <span>{l}</span>
                <I size={18} />
              </div>
              <strong>{v}</strong>
              <small>Your learning journey</small>
            </article>
          ))}
        </div>
        <div className="portal-grid">
          <StudentTable
            title="Enrolled courses"
            columns={["title", "duration", "fees"]}
            rows={records.student?.courses_detail}
          />
          <StudentTable
            title="Class timetable"
            columns={["title", "starts_at", "location", "practical"]}
            rows={records.sessions}
          />
          <StudentTable
            title="Attendance history"
            columns={["session_title", "status", "marked_at"]}
            rows={records.attendance}
          />
          <StudentTable
            title="Fee status"
            columns={["course_title", "amount", "due_date", "status"]}
            rows={records.payments}
          />
          <StudentTable
            title="Results & assessments"
            columns={["course_title", "title", "score", "max_score"]}
            rows={records.assessments}
          />
          <StudentCertificates certificates={records.certificates} />
          <StudentNotes notes={records.notes} />
        </div>
      </main>
    </div>
  );
}

export function StudentNotes({ notes = [] }) {
  const [error, setError] = useState("");

  async function openNote(note) {
    setError("");
    const noteWindow = window.open("about:blank", "_blank");
    if (!noteWindow) {
      setError("Allow pop-ups to open course notes.");
      return;
    }
    noteWindow.opener = null;
    try {
      const { data } = await api.get(`/course-notes/${note.id}/view/`, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(data);
      noteWindow.location.replace(url);
      window.setTimeout(() => URL.revokeObjectURL(url), 300000);
    } catch {
      noteWindow.close();
      setError("This course note could not be opened.");
    }
  }

  return (
    <section className="dash-panel student-table">
      <div className="panel-heading">
        <h2>Course notes</h2>
      </div>
      {error && <Toast text={error} />}
      {notes.length ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Course</th>
                <th>Note</th>
                <th>Description</th>
                <th>Uploaded</th>
                <th>View</th>
              </tr>
            </thead>
            <tbody>
              {notes.map((note) => (
                <tr key={note.id}>
                  <td>{note.course_title}</td>
                  <td>{note.title}</td>
                  <td>{note.description || "—"}</td>
                  <td>{new Date(note.created_at).toLocaleDateString()}</td>
                  <td>
                    <button className="text-link" onClick={() => openNote(note)}>
                      <Eye size={14} /> Open {note.file_name}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="student-empty">Your trainer has not shared any notes yet.</p>
      )}
    </section>
  );
}

export function StudentCertificates({ certificates = [] }) {
  const [error, setError] = useState("");

  async function openCertificate(certificate) {
    setError("");
    const certificateWindow = window.open("about:blank", "_blank");
    if (!certificateWindow) {
      setError("Allow pop-ups to open certificates.");
      return;
    }
    certificateWindow.opener = null;
    try {
      const { data } = await api.get(`/certificates/${certificate.id}/view/`, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(data);
      certificateWindow.location.replace(url);
      window.setTimeout(() => URL.revokeObjectURL(url), 300000);
    } catch {
      certificateWindow.close();
      setError("This certificate could not be opened.");
    }
  }

  return (
    <section className="dash-panel student-table">
      <div className="panel-heading">
        <h2>Your certificates</h2>
      </div>
      {error && <Toast text={error} />}
      {certificates.length ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Certificate number</th>
                <th>Course</th>
                <th>Issued</th>
                <th>View</th>
              </tr>
            </thead>
            <tbody>
              {certificates.map((certificate) => (
                <tr key={certificate.id}>
                  <td>{certificate.certificate_number}</td>
                  <td>{certificate.course_title}</td>
                  <td>{certificate.issued_at}</td>
                  <td>
                    {certificate.file_name ? (
                      <button
                        className="text-link"
                        onClick={() => openCertificate(certificate)}
                      >
                        <Eye size={14} /> Open certificate
                      </button>
                    ) : (
                      "Not uploaded"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="student-empty">Nothing to show just yet.</p>
      )}
    </section>
  );
}

export function StudentTable({ title, columns, rows }) {
  return (
    <section className="dash-panel student-table">
      <div className="panel-heading">
        <h2>{title}</h2>
      </div>
      {rows?.length ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c}>{c.replaceAll("_", " ")}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => (
                    <td key={c}>{String(row[c] ?? "—")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="student-empty">Nothing to show just yet.</p>
      )}
    </section>
  );
}
