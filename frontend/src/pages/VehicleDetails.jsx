import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import "../styles/auth.css";

const VehicleDetails = () => {
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [makeModel, setMakeModel] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await API.put("/users/vehicle", {
        vehicleNumber,
        vehicleType,
        makeModel,
      });
      sessionStorage.setItem("vehicleComplete", "true");
      navigate("/dashboard");
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          "Vehicle details could not be saved."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <main className="auth-card">
        <div className="auth-brand">ClearLane</div>
        <p className="registration-step">Step 2 of 2</p>
        <h2>Register your vehicle</h2>
        <p className="auth-sub">
          Your violation history and fines will be linked to this vehicle.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label" htmlFor="vehicle-number">
              Vehicle Registration Number
            </label>
            <input
              id="vehicle-number"
              className="se-input"
              type="text"
              placeholder="e.g. UP32 AB 1234"
              value={vehicleNumber}
              onChange={(event) =>
                setVehicleNumber(event.target.value.toUpperCase())
              }
              minLength={4}
              maxLength={20}
              autoCapitalize="characters"
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="vehicle-type">
              Vehicle Type
            </label>
            <select
              id="vehicle-type"
              className="se-input"
              value={vehicleType}
              onChange={(event) => setVehicleType(event.target.value)}
              required
            >
              <option value="">Select vehicle type</option>
              <option value="car">Car</option>
              <option value="bike">Bike</option>
            </select>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="vehicle-make-model">
              Make and Model (optional)
            </label>
            <input
              id="vehicle-make-model"
              className="se-input"
              type="text"
              placeholder="e.g. Honda City"
              value={makeModel}
              onChange={(event) => setMakeModel(event.target.value)}
              maxLength={80}
            />
          </div>

          {error && <p className="vehicle-registration-error" role="alert">{error}</p>}

          <button
            type="submit"
            className="se-btn-accent"
            style={{ marginTop: "10px" }}
            disabled={loading}
          >
            {loading ? "Saving vehicle…" : "Complete registration →"}
          </button>
        </form>
      </main>
    </div>
  );
};

export default VehicleDetails;
