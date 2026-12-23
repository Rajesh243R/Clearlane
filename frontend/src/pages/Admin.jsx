import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import "../styles/admin.css";

const Admin = () => {
  const navigate = useNavigate();
  const [violations, setViolations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  const fetchViolations = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await API.get("/violations/admin/all");
      setViolations(res.data?.data || []);
    } catch (fetchError) {
      console.error("Failed to fetch admin data:", fetchError);
      setError("Violation records could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchViolations();
  }, []);

  const violationTypes = useMemo(
    () => ["All", ...new Set(violations.map((item) => item.violationType).filter(Boolean))],
    [violations]
  );

  const filteredViolations = useMemo(() => {
    const query = search.trim().toLowerCase();
    return violations.filter((item) => {
      const matchesType =
        typeFilter === "All" || item.violationType === typeFilter;
      const matchesSearch =
        !query ||
        [item.vehicleNumber, item.violationType, item.location]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      return matchesType && matchesSearch;
    });
  }, [violations, search, typeFilter]);

  const totalFine = violations.reduce(
    (sum, item) => sum + (Number(item.fineAmount) || 0),
    0
  );

  const locations = new Set(
    violations.map((item) => item.location).filter(Boolean)
  ).size;

  const exportCsv = () => {
    const rows = [
      ["Vehicle Number", "Violation Type", "Location", "Fine Amount", "Detected At"],
      ...filteredViolations.map((item) => [
        item.vehicleNumber || "",
        item.violationType || "",
        item.location || "",
        item.fineAmount || 0,
        item.detectedAt ? new Date(item.detectedAt).toLocaleString() : "",
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "clearlane-violations.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const logout = async () => {
    try {
      await API.post("/users/logout");
    } catch (logoutError) {
      console.error("Failed to invalidate admin session:", logoutError);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      navigate("/admin-login");
    }
  };

  return (
    <>
      <main className="admin-page">
        <header className="admin-header">
          <div>
            <span className="admin-eyebrow">Administration</span>
            <h1>Operations Overview</h1>
            <p>Monitor recorded violations and enforcement activity.</p>
          </div>
          <div className="admin-header-actions">
            <button type="button" className="admin-refresh" onClick={fetchViolations}>
              Refresh data
            </button>
            <button type="button" className="admin-refresh" onClick={logout}>
              Sign out
            </button>
          </div>
        </header>

        <section className="admin-stats" aria-label="Administration summary">
          <article className="admin-stat">
            <span>Total records</span>
            <strong>{violations.length}</strong>
            <small>Violation reports</small>
          </article>
          <article className="admin-stat">
            <span>Total fines</span>
            <strong>₹{totalFine.toLocaleString("en-IN")}</strong>
            <small>Recorded amount</small>
          </article>
          <article className="admin-stat">
            <span>Violation types</span>
            <strong>{Math.max(violationTypes.length - 1, 0)}</strong>
            <small>Categories detected</small>
          </article>
          <article className="admin-stat">
            <span>Locations</span>
            <strong>{locations}</strong>
            <small>Unique recorded locations</small>
          </article>
        </section>

        <section className="admin-records">
          <div className="admin-records-heading">
            <div>
              <h2>Violation Records</h2>
              <p>{filteredViolations.length} records shown</p>
            </div>
            <button
              type="button"
              className="admin-export"
              onClick={exportCsv}
              disabled={!filteredViolations.length}
            >
              Export CSV
            </button>
          </div>

          <div className="admin-filters">
            <input
              className="se-input"
              type="search"
              placeholder="Search vehicle, type or location"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              className="admin-select"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              aria-label="Filter by violation type"
            >
              {violationTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="admin-state">Loading records…</div>
          ) : error ? (
            <div className="admin-state admin-error">{error}</div>
          ) : filteredViolations.length === 0 ? (
            <div className="admin-state">No records match these filters.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Violation</th>
                    <th>Location</th>
                    <th>Fine</th>
                    <th>Detected</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredViolations.map((item, index) => (
                    <tr key={item._id || `${item.vehicleNumber}-${index}`}>
                      <td data-label="Vehicle">
                        <strong>{item.vehicleNumber || "—"}</strong>
                      </td>
                      <td data-label="Violation">
                        <span className="admin-badge">{item.violationType || "Unknown"}</span>
                      </td>
                      <td data-label="Location">{item.location || "—"}</td>
                      <td data-label="Fine">₹{item.fineAmount || 0}</td>
                      <td data-label="Detected">
                        {item.detectedAt
                          ? new Date(item.detectedAt).toLocaleString()
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
};

export default Admin;
