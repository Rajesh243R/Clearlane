import { useEffect, useMemo, useState } from "react";
import API from "../api/api";
import Navbar from "../components/Navbar.jsx";
import {
  normalizeVehicleNumber,
  parseVehicleNumberSearch,
} from "../utils/vehicleSearch";
import "../styles/admin.css";

const getViolationTypes = (record) => {
  const types =
    Array.isArray(record.violationTypes) && record.violationTypes.length
      ? record.violationTypes
      : [record.violationType];

  return [
    ...new Set(
      types
        .flatMap((type) => String(type || "").split(","))
        .map((type) => type.trim())
        .filter((type) => type && type.toLowerCase() !== "no violation")
    ),
  ];
};

const Admin = () => {
  const [violations, setViolations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [vehicleSearch, setVehicleSearch] = useState("");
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
    () => ["All", ...new Set(violations.flatMap(getViolationTypes))],
    [violations]
  );

  const searchedVehicleNumbers = useMemo(
    () => parseVehicleNumberSearch(vehicleSearch),
    [vehicleSearch]
  );

  const filteredViolations = useMemo(() => {
    const query = search.trim().toLowerCase();
    return violations.filter((item) => {
      const matchesType =
        typeFilter === "All" || getViolationTypes(item).includes(typeFilter);
      const matchesVehicle =
        !searchedVehicleNumbers.size ||
        searchedVehicleNumbers.has(normalizeVehicleNumber(item.vehicleNumber));
      const matchesSearch =
        !query ||
        [
          item.vehicleNumber,
          item.violationType,
          item.location,
          item.user?.name,
          item.user?.email,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      return matchesType && matchesVehicle && matchesSearch;
    });
  }, [violations, search, searchedVehicleNumbers, typeFilter]);

  const totalFine = violations.reduce(
    (sum, item) => sum + (Number(item.fineAmount) || 0),
    0
  );

  const locations = new Set(
    violations.map((item) => item.location).filter(Boolean)
  ).size;

  const violationAnalysis = useMemo(() => {
    const totals = new Map();
    violations.forEach((record) => {
      getViolationTypes(record).forEach((type) =>
        totals.set(type, (totals.get(type) || 0) + 1)
      );
    });
    return [...totals.entries()].sort((left, right) => right[1] - left[1]);
  }, [violations]);

  const userAnalysis = useMemo(() => {
    const totals = new Map();
    violations.forEach((record) => {
      const userId = record.user?._id || "unassigned";
      const label = record.user
        ? `${record.user.name} (${record.user.email})`
        : "Unassigned vehicle";
      const current = totals.get(userId) || { label, count: 0 };
      current.count += 1;
      totals.set(userId, current);
    });
    return [...totals.values()].sort((left, right) => right.count - left.count);
  }, [violations]);

  const chartColors = [
    "#00a878",
    "#4f8cff",
    "#ff9f43",
    "#8b6be8",
    "#e45c68",
    "#1ba3b8",
    "#dc64a3",
    "#7b9c36",
    "#d5a300",
  ];
  const pieTotal = violationAnalysis.reduce(
    (total, [, count]) => total + count,
    0
  );
  let pieAngle = 0;
  const pieBackground = pieTotal
    ? `conic-gradient(${violationAnalysis
        .map(([, count], index) => {
          const start = pieAngle;
          pieAngle += (count / pieTotal) * 360;
          return `${chartColors[index % chartColors.length]} ${start}deg ${pieAngle}deg`;
        })
        .join(", ")})`
    : "var(--surface-2)";
  const highestUserCount = userAnalysis[0]?.count || 0;

  const exportCsv = () => {
    const rows = [
      ["Vehicle Owner", "Email", "Vehicle Number", "Violation Type", "Location", "Fine Amount", "Detected At"],
      ...filteredViolations.map((item) => [
        item.user?.name || "Unassigned",
        item.user?.email || "",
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

  return (
    <>
      <Navbar />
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

        <section className="admin-charts" aria-label="Overall violation analysis">
          <article className="admin-chart-card">
            <div className="admin-chart-heading">
              <div>
                <h2>Violations by type</h2>
                <p>Overall distribution across recorded reports</p>
              </div>
              <strong>{pieTotal} total</strong>
            </div>
            {pieTotal ? (
              <div className="admin-pie-layout">
                <div
                  className="admin-pie-chart"
                  style={{ background: pieBackground }}
                  role="img"
                  aria-label={`Chart showing ${pieTotal} violations by type`}
                />
                <ul className="admin-chart-legend">
                  {violationAnalysis.map(([type, count], index) => (
                    <li key={type}>
                      <span
                        style={{
                          backgroundColor:
                            chartColors[index % chartColors.length],
                        }}
                      />
                      <span>{type}</span>
                      <strong>{count}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="admin-chart-empty">No violations to analyze yet.</p>
            )}
          </article>

          <article className="admin-chart-card">
            <div className="admin-chart-heading">
              <div>
                <h2>History by user</h2>
                <p>Violation reports grouped by registered owner</p>
              </div>
              <strong>{userAnalysis.length} groups</strong>
            </div>
            {userAnalysis.length ? (
              <ul className="admin-user-chart">
                {userAnalysis.map((item) => (
                  <li key={item.label}>
                    <span title={item.label}>{item.label}</span>
                    <div className="admin-user-chart-track">
                      <span
                        style={{
                          width: `${(item.count / highestUserCount) * 100}%`,
                        }}
                      />
                    </div>
                    <strong>{item.count}</strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="admin-chart-empty">No user history to analyze yet.</p>
            )}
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
              placeholder="Search owner, vehicle, type or location"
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
            <label className="admin-vehicle-search">
              <span>Search multiple vehicle numbers</span>
              <textarea
                className="se-input"
                rows={2}
                placeholder={"Enter numbers separated by commas or new lines"}
                value={vehicleSearch}
                onChange={(event) => setVehicleSearch(event.target.value)}
              />
              <small>Spaces and hyphens in registration numbers are ignored.</small>
            </label>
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
                    <th>Vehicle Owner</th>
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
                      <td data-label="Vehicle owner">
                        <strong>{item.user?.name || "Unassigned"}</strong>
                        <small className="admin-owner-email">{item.user?.email || ""}</small>
                      </td>
                      <td data-label="Vehicle">
                        <strong>{item.vehicleNumber || "—"}</strong>
                        <small className="admin-vehicle-meta">
                          {[
                            item.user?.vehicle?.vehicleType || item.vehicleType,
                            item.user?.vehicle?.makeModel,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "Vehicle details unavailable"}
                        </small>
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
