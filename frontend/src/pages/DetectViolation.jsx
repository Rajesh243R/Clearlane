import { useState, useEffect, useRef } from "react";
import { createWorker } from "tesseract.js";
import API from "../api/api";
import Navbar from "../components/Navbar.jsx";
import ViolationPayment from "../components/ViolationPayment.jsx";
import { extractIndianLicensePlate } from "../utils/licensePlate";
import {
  ADDITIONAL_VIOLATION_OPTIONS,
  calculateViolationAssessment,
} from "../utils/violationRules";
import "../styles/detect.css";

const DetectViolation = () => {
  const isAdmin = localStorage.getItem("role") === "admin";
  /* ---- Manual form state ---- */
  const [vehicleType,   setVehicleType]   = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [speed,         setSpeed]         = useState("");
  const [signalJumped,  setSignalJumped]  = useState(false);
  const [helmetWorn,    setHelmetWorn]    = useState(false);
  const [additionalViolations, setAdditionalViolations] = useState([]);

  /* ---- Results ---- */
  const [result,        setResult]        = useState(null);
  const [allViolations, setAllViolations] = useState([]);
  const [evidenceImage, setEvidenceImage] = useState("");
  const [evidenceFileName, setEvidenceFileName] = useState("");
  const [evidenceError, setEvidenceError] = useState("");
  const [cameraError, setCameraError] = useState("");
  const [plateReadStatus, setPlateReadStatus] = useState("");
  const [plateReading, setPlateReading] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const videoRef = useRef(null);

  /* ---- Loading ---- */
  const [manualLoading, setManualLoading] = useState(false);
  const assessment = calculateViolationAssessment({
    vehicleType,
    speed,
    signalJumped,
    helmetWorn,
    additionalViolations,
  });

  useEffect(() => {
    if (cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
    }

    return () => {
      cameraStream?.getTracks().forEach((track) => track.stop());
    };
  }, [cameraStream]);

  const startCamera = async () => {
    setCameraError("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not available in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      setCameraStream(stream);
    } catch (error) {
      console.error("Could not access the camera:", error);
      setCameraError("Camera access was denied or no camera is available.");
    }
  };

  const captureImage = () => {
    const video = videoRef.current;
    if (!video?.videoWidth || !video?.videoHeight) {
      setCameraError("The camera is not ready yet. Please try again.");
      return;
    }

    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1920 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) {
      setCameraError("Could not capture an image from the camera.");
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const image = canvas.toDataURL("image/jpeg", 0.8);
    if (image.length > 5_600_000) {
      setCameraError("Captured image exceeds 4 MB. Please try again.");
      return;
    }
    setEvidenceImage(image);
    setEvidenceFileName("Camera capture");
    setPlateReadStatus("");
    setCameraStream(null);
    setCameraError("");
    setEvidenceError("");
  };

  const selectEvidence = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setEvidenceError("");
    if (!file.type.startsWith("image/")) {
      setEvidenceError("Choose an image file.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setEvidenceError("Image files must be 4 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setEvidenceImage(reader.result);
      setEvidenceFileName(file.name);
      setPlateReadStatus("");
      setCameraStream(null);
      setCameraError("");
    };
    reader.onerror = () => setEvidenceError("Could not read the selected image.");
    reader.readAsDataURL(file);
  };

  const removeEvidence = () => {
    setEvidenceImage("");
    setEvidenceFileName("");
    setPlateReadStatus("");
    setEvidenceError("");
  };

  const detectVehicleNumber = async () => {
    setPlateReading(true);
    setPlateReadStatus("");
    let worker;

    try {
      worker = await createWorker("eng");
      const { data } = await worker.recognize(evidenceImage);
      const plate = extractIndianLicensePlate(data.text);

      if (!plate) {
        setPlateReadStatus("No clear Indian plate number was found. Try a sharper image.");
        return;
      }

      setVehicleNumber(plate);
      setPlateReadStatus(`Read ${plate}. Please verify it before submitting.`);
    } catch (error) {
      console.error("Plate OCR failed:", error);
      setPlateReadStatus("Plate reading failed. Please enter the number manually.");
    } finally {
      await worker?.terminate();
      setPlateReading(false);
    }
  };

  const submitViolation = async (e) => {
    e.preventDefault();
    setManualLoading(true);
    try {
      const res = await API.post("/violations/detect", {
        vehicleType,
        vehicleNumber,
        speed: Number(speed),
        signalJumped,
        helmetWorn: vehicleType === "bike" ? helmetWorn : false,
        additionalViolations,
        location: "Main Junction",
        imageUrl: evidenceImage,
      });
      setResult(res.data);
      if (isAdmin) fetchAllViolations();
    } catch (error) {
      console.error("Manual detection failed:", error);
      alert(error.response?.data?.message || "Manual detection failed");
    } finally {
      setManualLoading(false);
    }
  };

  const fetchAllViolations = async () => {
    try {
      const res = await API.get("/violations/all");
      const records = (res.data?.data || []).map((item) => ({
        _id:           item._id,
        vehicleNumber: item.vehicleNumber,
        violationType: item.violationType,
        fineAmount:    item.fineAmount,
        paymentStatus: item.paymentStatus,
        detectedAt:    item.detectedAt,
        imageUrl:      item.imageUrl,
      }));
      setAllViolations(records);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (isAdmin) fetchAllViolations();
  }, [isAdmin]);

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

                <div className="additional-violations">
                  <div className="additional-violations-heading">
                    <span className="input-label">Additional Violations</span>
                    <span>Select all that apply</span>
                  </div>
                  {ADDITIONAL_VIOLATION_OPTIONS.map((violation) => (
                    <label className="detect-checkbox-row" key={violation.id}>
                      <input
                        type="checkbox"
                        checked={additionalViolations.includes(violation.id)}
                        onChange={(event) => {
                          setAdditionalViolations((selected) => event.target.checked
                            ? [...selected, violation.id]
                            : selected.filter((id) => id !== violation.id));
                        }}
                      />
                      <span>{violation.label}</span>
                      <strong>₹{violation.fineAmount.toLocaleString("en-IN")}</strong>
                    </label>
                  ))}
                </div>

                <div className="assessment-summary" aria-live="polite">
                  <h3>Violation Charges</h3>
                  {assessment.violations.length ? (
                    <>
                      {assessment.violations.map((violation) => (
                        <div className="assessment-row" key={violation.label}>
                          <span>{violation.label}</span>
                          <strong>₹{violation.fineAmount.toLocaleString("en-IN")}</strong>
                        </div>
                      ))}
                      <div className="assessment-total">
                        <span>Total fine</span>
                        <strong>₹{assessment.fineAmount.toLocaleString("en-IN")}</strong>
                      </div>
                    </>
                  ) : (
                    <p>Choose observed violations or enter a speed above 80 km/h.</p>
                  )}
                </div>

                <div className="evidence-field">
                  <label className="input-label">Photo Evidence (optional)</label>
                  <div className="evidence-actions">
                    <button
                      type="button"
                      className="evidence-button"
                      onClick={cameraStream ? captureImage : startCamera}
                    >
                      {cameraStream ? "Capture photo" : "Open camera"}
                    </button>
                    {cameraStream && (
                      <button
                        type="button"
                        className="evidence-button"
                        onClick={() => setCameraStream(null)}
                      >
                        Stop camera
                      </button>
                    )}
                    <label className="evidence-button evidence-upload">
                      Upload image
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={selectEvidence}
                      />
                    </label>
                  </div>
                  <p className="evidence-help">Image files up to 4 MB</p>

                  {cameraStream && (
                    <div className="evidence-preview">
                      <video ref={videoRef} autoPlay playsInline muted />
                    </div>
                  )}
                  {evidenceImage && (
                    <>
                      <div className="evidence-actions">
                        <button
                          type="button"
                          className="evidence-button"
                          onClick={detectVehicleNumber}
                          disabled={plateReading}
                        >
                          {plateReading ? "Reading plate…" : "Auto-detect plate number"}
                        </button>
                      </div>
                      {plateReadStatus && (
                        <p className="evidence-help" role="status">{plateReadStatus}</p>
                      )}
                      <div className="evidence-preview">
                        <img src={evidenceImage} alt="Selected violation evidence" />
                        <div className="evidence-preview-footer">
                          <span>{evidenceFileName}</span>
                          <button type="button" onClick={removeEvidence}>
                            Remove
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                  {cameraError && <p className="evidence-error">{cameraError}</p>}
                  {evidenceError && <p className="evidence-error">{evidenceError}</p>}
                </div>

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

        {isAdmin && (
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
                <div key={item._id || index} className="history-item">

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
                    <ViolationPayment
                      violation={item}
                      onPaid={fetchAllViolations}
                    />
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
        )}

      </div>
    </>
  );
};

export default DetectViolation;