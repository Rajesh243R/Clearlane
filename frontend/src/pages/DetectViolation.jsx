import { useState, useEffect, useRef } from "react";
import API from "../api/api";
import Navbar from "../components/Navbar.jsx";
import "../styles/detect.css";

const DetectViolation = () => {
  /* ---- Manual form state ---- */
  const [vehicleType,   setVehicleType]   = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [speed,         setSpeed]         = useState("");
  const [signalJumped,  setSignalJumped]  = useState(false);
  const [helmetWorn,    setHelmetWorn]    = useState(false);

  /* ---- Results ---- */
  const [result,        setResult]        = useState(null);
  const [allViolations, setAllViolations] = useState([]);

  /* ---- Loading ---- */
  const [manualLoading, setManualLoading] = useState(false);

  /* ---- Camera ---- */
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [capturedImage, setCapturedImage] = useState("");

  const handleEvidenceUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setCameraError("Please select an image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCapturedImage(String(reader.result));
      setCameraError("");
    };
    reader.readAsDataURL(file);
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not supported by this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch (error) {
      setCameraError(
        error.name === "NotAllowedError"
          ? "Camera permission was denied. Allow camera access and try again."
          : "Unable to access the camera."
      );
      setCameraActive(false);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCapturedImage(canvas.toDataURL("image/jpeg", 0.85));
  };

  const submitViolation = async (e) => {
    e.preventDefault();
    setManualLoading(true);
    try {
      const res = await API.post("/violations/detect", {
        vehicleType,
        vehicleNumber,
        speed,
        signalJumped,
        helmetWorn: vehicleType === "bike" ? helmetWorn : false,
        location: "Main Junction",
        imageUrl: capturedImage,
      });
      setResult(res.data);
      fetchAllViolations();
    } catch {
      alert("Manual detection failed");
    } finally {
      setManualLoading(false);
    }
  };

  const fetchAllViolations = async () => {
    try {
      const res = await API.get("/violations/all");
      const records = (res.data?.data || []).map((item) => ({
        vehicleNumber: item.vehicleNumber,
        violationType: item.violationType,
        fineAmount:    item.fineAmount,
        detectedAt:    item.detectedAt,
        imageUrl:      item.imageUrl,
      }));
      setAllViolations(records);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => { fetchAllViolations(); }, []);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  return (
    <>
      <Navbar />

      <div className="detect-page">

        {/* ════════ PAGE HEADER ════════ */}
        <div className="detect-page-header">
          <h1>Detection Center</h1>
          <p>Enter vehicle details to check and record traffic violations</p>
        </div>

        <div className="detect-panels">

          <div className="detect-panel panel-manual">
            <div className="detect-panel-header">
              <div className="detect-panel-icon">🧾</div>
              <div>
                <h2>Manual Detection</h2>
                <span>Officer-entered vehicle data</span>
              </div>
            </div>

            <div className="detect-panel-body">
              <div className="camera-section">
                <div className="camera-preview">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={cameraActive ? "camera-video active" : "camera-video"}
                  />
                  {capturedImage && (
                    <img
                      src={capturedImage}
                      alt="Captured violation evidence"
                      className="camera-capture"
                    />
                  )}
                  {!cameraActive && !capturedImage && (
                    <div className="camera-placeholder">Camera preview</div>
                  )}
                </div>

                <div className="camera-actions">
                  {!cameraActive ? (
                    <button type="button" className="camera-btn" onClick={startCamera}>
                      Start Camera
                    </button>
                  ) : (
                    <>
                      <button type="button" className="camera-btn" onClick={capturePhoto}>
                        Capture Photo
                      </button>
                      <button type="button" className="camera-btn secondary" onClick={stopCamera}>
                        Stop Camera
                      </button>
                    </>
                  )}
                  {capturedImage && (
                    <button
                      type="button"
                      className="camera-btn secondary"
                      onClick={() => setCapturedImage("")}
                    >
                      Remove Capture
                    </button>
                  )}
                  <label className="camera-btn secondary camera-upload-label">
                    Upload Evidence
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleEvidenceUpload}
                    />
                  </label>
                </div>
                {cameraError && <div className="camera-error">{cameraError}</div>}
              </div>

              <form className="detect-form" onSubmit={submitViolation}>

                <div className="input-group">
                  <label className="input-label">Vehicle Type</label>
                  <select
                    className="detect-select"
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    required
                  >
                    <option value="">Select type…</option>
                    <option value="car">Car</option>
                    <option value="bike">Bike</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Vehicle Number</label>
                  <input
                    className="se-input"
                    placeholder="e.g. UP32 AB 1234"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Speed (km/h)</label>
                  <input
                    className="se-input"
                    type="number"
                    placeholder="e.g. 85"
                    value={speed}
                    onChange={(e) => setSpeed(e.target.value)}
                    required
                  />
                </div>

                <label className="detect-checkbox-row">
                  <input
                    type="checkbox"
                    checked={signalJumped}
                    onChange={(e) => setSignalJumped(e.target.checked)}
                  />
                  <span>🚦 Signal Jumped</span>
                </label>

                {vehicleType === "bike" && (
                  <label className="detect-checkbox-row">
                    <input
                      type="checkbox"
                      checked={helmetWorn}
                      onChange={(e) => setHelmetWorn(e.target.checked)}
                    />
                    <span>⛑️ Helmet Worn</span>
                  </label>
                )}

                <button
                  type="submit"
                  className="detect-submit-btn btn-manual"
                  disabled={manualLoading}
                >
                  {manualLoading ? "Detecting…" : "▶ Run Manual Check"}
                </button>

              </form>

              {/* Manual result */}
              {result && (
                <div className="result-box">
                  <h4>Detection Result</h4>
                  <div className="result-row">
                    <span className="result-row-label">Violation</span>
                    <span className="result-row-value">{result.data?.violationType || "—"}</span>
                  </div>
                  <div className="result-row">
                    <span className="result-row-label">Fine</span>
                    <span className="result-row-value green">₹{result.data?.fineAmount}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* ════════ HISTORY ════════ */}
        <div className="history-section">

          <div className="history-header">
            <h2>Violation History</h2>
            <span className="table-count-badge">{allViolations.length} records</span>
          </div>

          {allViolations.length === 0 ? (
            <div className="history-empty">No records yet</div>
          ) : (
            <div className="history-list">
              {allViolations.map((item, index) => (
                <div key={index} className="history-item">

                  {/* Source tag */}
                  <span className="history-source source-manual">Manual</span>

                  {/* Body */}
                  <div className="history-body">
                    <div className="history-vehicle">{item.vehicleNumber}</div>
                    <div className="history-meta">{item.violationType}</div>
                  </div>

                  {/* Right */}
                  <div className="history-right">
                    <span className="history-fine">₹{item.fineAmount}</span>
                    <span className="history-date">
                      {item.detectedAt
                        ? new Date(item.detectedAt).toLocaleString()
                        : "—"}
                    </span>
                  </div>

                  {/* Evidence image */}
                  {item.imageUrl && (
                    <div className="history-image">
                      <img src={item.imageUrl} alt="evidence" />
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}

        </div>

      </div>
    </>
  );
};

export default DetectViolation;