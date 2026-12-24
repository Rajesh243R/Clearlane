import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/api";
import Navbar from "../components/Navbar.jsx";
import "../styles/home.css";

const CityScene = () => (
  <svg
    className="city-scene"
    viewBox="0 0 1440 820"
    role="img"
    aria-label="Illustrated aerial view of a smart-city intersection with tracked traffic"
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <linearGradient id="city-ground" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#153a52" />
        <stop offset=".52" stopColor="#204c60" />
        <stop offset="1" stopColor="#102d43" />
      </linearGradient>
      <linearGradient id="road-surface" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#203447" />
        <stop offset="1" stopColor="#122638" />
      </linearGradient>
      <linearGradient id="building-face" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#7d9eaa" />
        <stop offset="1" stopColor="#34576a" />
      </linearGradient>
      <linearGradient id="building-roof" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#b0c5c6" />
        <stop offset="1" stopColor="#668796" />
      </linearGradient>
      <pattern id="city-grid" width="38" height="38" patternUnits="userSpaceOnUse">
        <path d="M38 0H0V38" fill="none" stroke="#9cc5ce" strokeOpacity=".09" />
      </pattern>
      <filter id="city-glow" x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <rect width="1440" height="820" fill="url(#city-ground)" />
    <rect width="1440" height="820" fill="url(#city-grid)" />

    <g opacity=".95">
      <path d="M0 128 476 344 476 476 0 260Z" fill="#32634f" />
      <path d="M965 345 1440 126 1440 263 965 482Z" fill="#35674f" />
      <path d="M0 600 476 380 476 508 0 729Z" fill="#35674f" />
      <path d="M965 377 1440 596 1440 730 965 511Z" fill="#32634f" />
      <path d="M0 0H1440V820H0Z" fill="none" stroke="#8eb8a4" strokeOpacity=".13" />
    </g>

    <g fill="#4a7961" opacity=".8">
      <path d="m54 75 110-51 93 43-110 52z" /><path d="m310 189 83-39 47 21-84 39z" />
      <path d="m1054 85 104-48 83 39-104 48z" /><path d="m1288 216 88-41 64 30-88 41z" />
      <path d="m91 702 117-54 70 33-117 54z" /><path d="m1080 679 88-41 98 46-88 41z" />
    </g>

    <g stroke="#bfd3d1" strokeOpacity=".32" strokeWidth="2">
      <g>
        <path d="m80 42 109-50 0 112-109 51z" fill="url(#building-face)" />
        <path d="m80 42 0 113-27-13V29z" fill="#294a5c" />
        <path d="m53 29 109-50 27 13L80 42z" fill="url(#building-roof)" />
        <path d="m101 41 0 68m24-79v68m23-79v68" fill="none" />
      </g>
      <g>
        <path d="m276 117 76-35v91l-76 35z" fill="url(#building-face)" />
        <path d="m276 117 0 91-25-12v-91z" fill="#294a5c" />
        <path d="m251 105 76-35 25 12-76 35z" fill="url(#building-roof)" />
      </g>
      <g>
        <path d="m1083 43 112-52v117l-112 52z" fill="url(#building-face)" />
        <path d="m1083 43 0 117-30-14V29z" fill="#294a5c" />
        <path d="m1053 29 112-52 30 14-112 52z" fill="url(#building-roof)" />
        <path d="m1107 39v74m26-86v74m26-86v74" fill="none" />
      </g>
      <g>
        <path d="m1285 119 74-34v93l-74 34z" fill="url(#building-face)" />
        <path d="m1285 119v93l-27-13v-93z" fill="#294a5c" />
        <path d="m1258 106 74-34 27 13-74 34z" fill="url(#building-roof)" />
      </g>
      <g>
        <path d="m76 613 113-52v123L76 736z" fill="url(#building-face)" />
        <path d="m76 613v123l-28-13V600z" fill="#294a5c" />
        <path d="m48 600 113-52 28 13-113 52z" fill="url(#building-roof)" />
      </g>
      <g>
        <path d="m280 528 76-35v94l-76 35z" fill="url(#building-face)" />
        <path d="m280 528v94l-27-13v-93z" fill="#294a5c" />
        <path d="m253 516 76-35 27 12-76 35z" fill="url(#building-roof)" />
      </g>
      <g>
        <path d="m1082 532 110-51v120l-110 51z" fill="url(#building-face)" />
        <path d="m1082 532v120l-29-13V518z" fill="#294a5c" />
        <path d="m1053 518 110-51 29 14-110 51z" fill="url(#building-roof)" />
      </g>
      <g>
        <path d="m1280 616 83-38v99l-83 38z" fill="url(#building-face)" />
        <path d="m1280 616v99l-28-13v-99z" fill="#294a5c" />
        <path d="m1252 603 83-38 28 13-83 38z" fill="url(#building-roof)" />
      </g>
    </g>

    <path d="M0 250 1440 568v93L0 343Z" fill="#091b2b" />
    <path d="M0 0 1440 661v94L0 94Z" fill="#0b1c2b" />
    <path d="M0 297 1440 615" stroke="#456273" strokeWidth="3" />
    <path d="M0 297 1440 615" stroke="#b6d2d3" strokeOpacity=".65" strokeWidth="2" strokeDasharray="22 20" />
    <path d="M0 47 1440 708" stroke="#456273" strokeWidth="3" />
    <path d="M0 47 1440 708" stroke="#b6d2d3" strokeOpacity=".65" strokeWidth="2" strokeDasharray="22 20" />

    <g transform="rotate(23 720 410)">
      <rect x="630" y="-180" width="180" height="1160" fill="url(#road-surface)" />
      <path d="M634 -180v1160M806 -180v1160" stroke="#a9c5ca" strokeOpacity=".32" strokeWidth="3" />
      <path d="M720 -180v1160" stroke="#d8e6e5" strokeOpacity=".58" strokeWidth="3" strokeDasharray="25 23" />
      <path d="M648 308h144M648 512h144" stroke="#d8e6e5" strokeWidth="7" strokeDasharray="12 7" opacity=".65" />
      <path d="M648 330h144M648 490h144" stroke="#16d9f2" strokeWidth="2" opacity=".65" />
    </g>

    <g fill="#dbe6df" opacity=".82" transform="rotate(23 720 410)">
      <path d="M649 298h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8z" />
      <path d="M649 508h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8zm16 0h8v14h-8z" />
    </g>

    <g filter="url(#city-glow)">
      <circle cx="718" cy="405" r="52" fill="none" stroke="#16d9f2" strokeOpacity=".75" strokeWidth="2" />
      <circle cx="718" cy="405" r="35" fill="none" stroke="#168bff" strokeOpacity=".8" strokeWidth="2" strokeDasharray="5 8" />
      <circle cx="718" cy="405" r="7" fill="#16d9f2" />
    </g>
    <g fill="none" stroke="#16d9f2" strokeWidth="2">
      <path d="M394 234h43v27" /><path d="M1009 534h-43v-27" />
      <circle cx="394" cy="234" r="5" fill="#16d9f2" /><circle cx="1009" cy="534" r="5" fill="#16d9f2" />
    </g>
    <g transform="rotate(23 720 410)">
      <g className="city-car city-car--one">
        <rect x="686" y="188" width="24" height="42" rx="8" fill="#16d9f2" />
        <rect x="690" y="194" width="16" height="13" rx="3" fill="#143047" />
        <path d="M690 224h16" stroke="#fff" strokeWidth="2" />
      </g>
    </g>
    <g transform="rotate(23 720 410)">
      <g className="city-car city-car--two">
        <rect x="751" y="586" width="24" height="42" rx="8" fill="#f3b84b" />
        <rect x="755" y="592" width="16" height="13" rx="3" fill="#143047" />
        <path d="M755 622h16" stroke="#fff" strokeWidth="2" />
      </g>
    </g>
    <g transform="rotate(23 720 410)">
      <g className="city-car city-car--three">
        <rect x="739" y="90" width="21" height="37" rx="7" fill="#eaf4f5" />
        <rect x="743" y="96" width="13" height="12" rx="3" fill="#143047" />
      </g>
    </g>
  </svg>
);

const useCountUp = (target) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!target) {
      setCount(0);
      return undefined;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setCount(target);
      return undefined;
    }

    let frame;
    let start;
    const animate = (time) => {
      if (start === undefined) start = time;
      const progress = Math.min((time - start) / 850, 1);
      setCount(Math.round(target * progress));
      if (progress < 1) frame = window.requestAnimationFrame(animate);
    };
    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [target]);

  return count;
};

const Home = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(sessionStorage.getItem("token"))
  );
  const isAdmin = sessionStorage.getItem("role") === "admin";
  const [violations, setViolations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState("");
  const platformPath = isAuthenticated ? (isAdmin ? "/admin" : "/dashboard") : "/login";
  const reportPath = isAuthenticated && isAdmin ? "/detect" : "/login";
  const getStartedPath = isAuthenticated ? platformPath : "/register";

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    API.get(isAdmin ? "/violations/admin/all" : "/violations/payable")
      .then((response) => {
        if (!Array.isArray(response.data?.data)) {
          throw new Error("The traffic report response was not a list.");
        }
        if (active) setViolations(response.data.data);
      })
      .catch((error) => {
        console.error("Failed to load homepage traffic reports:", error);
        if (active) {
          if (error.response?.status === 401) {
            setIsAuthenticated(false);
            setDataError("");
          } else {
            setDataError(error.response?.data?.message || "Traffic report data is unavailable.");
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, isAdmin]);

  const analytics = useMemo(() => {
    const totals = violations.reduce((result, record) => {
      if (record.paymentStatus === "paid") result.paid += 1;
      if (record.paymentStatus === "pending") result.pending += 1;
      if (record.paymentStatus === "unpaid") result.unpaid += 1;

      const types = record.violationType
        ? record.violationType.split(",").map((type) => type.trim()).filter(Boolean)
        : [];
      types.forEach((type) => {
        result.categories.set(type, (result.categories.get(type) || 0) + 1);
      });
      return result;
    }, { paid: 0, pending: 0, unpaid: 0, categories: new Map() });

    return {
      ...totals,
      categories: [...totals.categories.entries()].sort((left, right) => right[1] - left[1]),
    };
  }, [violations]);

  const totalCount = useCountUp(violations.length);
  const paidCount = useCountUp(analytics.paid);
  const pendingCount = useCountUp(analytics.pending);
  const unpaidCount = useCountUp(analytics.unpaid);
  const maxCategoryCount = Math.max(1, ...analytics.categories.map(([, count]) => count));

  const statCards = [
    { label: "Total reports", value: totalCount, tone: "cyan", note: "Recorded in ClearLane" },
    { label: "Unpaid fines", value: unpaidCount, tone: "blue", note: "Awaiting payment" },
    { label: "Payment pending", value: pendingCount, tone: "amber", note: "Payment status" },
    { label: "Paid fines", value: paidCount, tone: "green", note: "Payment complete" },
  ];

  return (
    <div className="command-center">
      <Navbar commandCenter />

      <main>
        <section className="cc-hero" aria-labelledby="cc-heading">
          <CityScene />
          <div className="cc-hero-shade" />
          <div className="cc-hero-content">
            <div className="cc-kicker"><span /> CLEARLANE · TRAFFIC OPERATIONS</div>
            <h1 id="cc-heading">INTELLIGENT TRAFFIC.<br /><span>SAFER TOMORROW.</span></h1>
            <p>Transforming traffic monitoring through smart detection, rule-based verification and centralized traffic management.</p>
            <div className="cc-hero-actions">
              <Link to={platformPath} className="cc-button cc-button--primary">Explore Platform <span aria-hidden="true">↗</span></Link>
              <Link to={reportPath} className="cc-button cc-button--outline">Report a Violation <span aria-hidden="true">＋</span></Link>
            </div>
          </div>

          <div className="cc-coordinate" aria-hidden="true">CITY GRID · SIMULATION</div>
          <div className="cc-feed-status"><span /> CITY VIEW · ILLUSTRATIVE</div>

          <div className="cc-dashboard">
            <section className="cc-panel cc-panel--stats" aria-label="Violation and payment totals">
              <div className="cc-panel-heading">
                <div><span className="cc-eyebrow">NETWORK OVERVIEW</span><h2>Report activity</h2></div>
                <span className={`cc-data-state${dataError ? " is-error" : ""}`}>
                  <i /> {loading ? "SYNCING" : !isAuthenticated ? "SIGN IN REQUIRED" : dataError ? "UNAVAILABLE" : "REPORT DATA"}
                </span>
              </div>
              <div className="cc-stat-grid">
                {statCards.map((card) => (
                  <div className={`cc-stat cc-stat--${card.tone}`} key={card.label}>
                    <span>{card.label}</span>
                    <strong>{loading || !isAuthenticated || dataError ? "—" : card.value.toLocaleString()}</strong>
                    <small>{card.note}</small>
                  </div>
                ))}
              </div>
              {dataError && <p className="cc-panel-message">{dataError}</p>}
              <div className="cc-panel-footnote">
                {!isAuthenticated && "Sign in to view report data. "}
                Review status is not provided by the current traffic report service.
              </div>
            </section>

            <section className="cc-panel cc-panel--categories" aria-label="Violation category analytics">
              <div className="cc-panel-heading">
                <div><span className="cc-eyebrow">DETECTION ANALYTICS</span><h2>Violation categories</h2></div>
                <span className="cc-chart-total">{loading || !isAuthenticated || dataError ? "—" : violations.length} <small>reports</small></span>
              </div>
              {loading ? (
                <p className="cc-panel-message">Loading traffic report data…</p>
              ) : !isAuthenticated ? (
                <p className="cc-panel-message">Sign in to view recorded report analytics.</p>
              ) : dataError ? (
                <p className="cc-panel-message">Categories unavailable until the report service responds.</p>
              ) : analytics.categories.length ? (
                <div className="cc-category-list">
                  {analytics.categories.slice(0, 4).map(([category, count], index) => (
                    <div className="cc-category" key={category}>
                      <div><span>{category}</span><strong>{count}</strong></div>
                      <div className="cc-bar"><span style={{ "--bar-width": `${(count / maxCategoryCount) * 100}%`, "--bar-delay": `${index * 100}ms` }} /></div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="cc-panel-message">No violation reports are recorded yet.</p>
              )}
              <div className="cc-chart-note">Monthly trend unavailable · report dates are not exposed by the current service.</div>
              <div className="cc-safety-note"><span>SAFETY INSIGHT · EDITORIAL</span>Allow extra space for people walking and cycling near intersections.</div>
            </section>
          </div>
          <div className="cc-scene-caption"><span className="cc-target-icon">⌖</span><span>INTERSECTION 04<br /><small>TRACKING OVERLAY · DEMONSTRATION</small></span></div>
        </section>

        <section className="cc-section cc-features" id="about">
          <div className="cc-section-heading">
            <span className="cc-eyebrow">A CLEARER VIEW OF THE ROAD</span>
            <h2>Traffic operations, <span>connected.</span></h2>
            <p>From the first report to final payment, ClearLane gives teams one dependable place to coordinate.</p>
          </div>
          <div className="cc-feature-grid">
            <article className="cc-feature-card">
              <span className="cc-feature-index">01 / DETECT</span>
              <span className="cc-feature-icon">⌖</span>
              <h3>Manual Detection</h3>
              <p>Report traffic violations with vehicle details and supporting evidence.</p>
              <Link to={reportPath}>Open detection center <span aria-hidden="true">↗</span></Link>
            </article>
            <article className="cc-feature-card">
              <span className="cc-feature-index">02 / VERIFY</span>
              <span className="cc-feature-icon">✓</span>
              <h3>Rule-Based Verification</h3>
              <p>Organize and verify reports against consistent traffic violation rules.</p>
              <Link to="/#workflow">See verification workflow <span aria-hidden="true">↗</span></Link>
            </article>
            <article className="cc-feature-card">
              <span className="cc-feature-index">03 / MANAGE</span>
              <span className="cc-feature-icon">▤</span>
              <h3>Centralized Management</h3>
              <p>Manage reports, authority reviews and fine information in one platform.</p>
              <Link to={isAuthenticated ? "/services" : "/login"}>Explore services <span aria-hidden="true">↗</span></Link>
            </article>
          </div>
        </section>

        <section className="cc-section cc-workflow" id="workflow">
          <div className="cc-section-heading">
            <span className="cc-eyebrow">HOW IT WORKS</span>
            <h2>From detection to <span>resolution.</span></h2>
            <p>A connected workflow keeps every report moving with clarity.</p>
          </div>
          <div className="cc-steps">
            {["Detection", "Verification", "Authority approval", "Fine management"].map((step, index) => (
              <div className="cc-step" key={step}>
                <div className="cc-step-marker"><span>0{index + 1}</span><i /></div>
                <h3>{step}</h3>
                <p>{[
                  "Capture vehicle details and supporting evidence.",
                  "Check each report against established traffic rules.",
                  "Route records for authority review and decision.",
                  "Track payment status in one centralized view.",
                ][index]}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="cc-join">
          <div><span className="cc-eyebrow">THE CITY MOVES BETTER TOGETHER</span><h2>BUILDING SAFER ROADS,<br /><span>TOGETHER.</span></h2></div>
          <p>Join the movement towards smarter and more responsible traffic management.</p>
          <Link to={getStartedPath} className="cc-button cc-button--primary">Get Started <span aria-hidden="true">↗</span></Link>
        </section>
      </main>

      <footer className="cc-footer" id="contact">
        <Link to="/" className="cc-footer-brand"><span className="cc-brand-mark">C</span> CLEARLANE</Link>
        <span>Traffic intelligence for safer streets.</span>
        <div><Link to={isAuthenticated ? "/services" : "/login"}>Services</Link><Link to={reportPath}>Detection Center</Link><Link to="/login">Sign in</Link></div>
        <small>© 2026 ClearLane · Traffic management platform</small>
      </footer>
    </div>
  );
};

export default Home;
