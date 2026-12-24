import { GoogleGenAI } from "@google/genai";
import Violation from "../models/violation.model.js";
import User from "../models/user.model.js";
import { assessViolations } from "../config/violationRules.js";
import {
  isValidVehicleNumber,
  normalizeVehicleNumber,
  vehicleNumberPattern,
} from "../utils/vehicleNumber.js";
import { userViolationFilter } from "../utils/violationAccess.js";

let aiClient;
let aiApiKey;

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!aiClient || aiApiKey !== apiKey) {
    aiApiKey = apiKey;
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
};

const createFallbackReport = ({
  vehicleNumber,
  vehicleType,
  location,
  violationType,
  speed,
  fineAmount
}) => `
TRAFFIC VIOLATION REPORT

Vehicle Number: ${vehicleNumber}
Vehicle Type: ${vehicleType}
Location: ${location}

Violation: ${violationType}
Detected Speed: ${speed} km/h
Fine Amount: ₹${fineAmount}

Safety Note: Please follow traffic rules and drive safely.
`;

export const detectViolation = async (req, res) => {
  try {
    const {
      vehicleType,
      vehicleNumber,
      speed,
      signalJumped,
      helmetWorn,
      location,
      imageUrl,
      additionalViolations = [],
    } = req.body || {};

    const normalizedVehicleNumber = normalizeVehicleNumber(vehicleNumber);
    const parsedSpeed = Number(speed);

    if (!["car", "bike"].includes(vehicleType)) {
      return res.status(400).json({ message: "Vehicle type must be either car or bike" });
    }

    if (!isValidVehicleNumber(normalizedVehicleNumber)) {
      return res.status(400).json({ message: "A valid vehicle number is required" });
    }

    if (
      typeof imageUrl !== "string" ||
      !/^data:image\/[a-z0-9.+-]+;base64,/i.test(imageUrl) ||
      imageUrl.length > 5_600_000
    ) {
      return res.status(400).json({ message: "Photo evidence is required and must be 4 MB or smaller" });
    }

    if (
      speed === "" ||
      speed === null ||
      speed === undefined ||
      !Number.isFinite(parsedSpeed) ||
      parsedSpeed < 0
    ) {
      return res.status(400).json({ message: "Speed must be a valid non-negative number" });
    }

    if (
      !Array.isArray(additionalViolations) ||
      additionalViolations.some((id) => typeof id !== "string")
    ) {
      return res.status(400).json({ message: "Additional violations must be a list of violation IDs" });
    }

    let assessment;
    try {
      assessment = assessViolations({
        vehicleType,
        speed: parsedSpeed,
        signalJumped,
        helmetWorn,
        additionalViolations,
      });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
    const { violationTypes, violationType, fineAmount } = assessment;
    const vehicleOwner = await User.findOne({
      "vehicle.vehicleNumber": normalizedVehicleNumber,
    });
    if (
      vehicleOwner &&
      vehicleOwner.vehicle.vehicleType !== vehicleType
    ) {
      return res.status(400).json({
        message: "Vehicle type does not match the registered vehicle",
      });
    }

    // Clean structured prompt (faster response)
    const prompt = `
Generate a SHORT traffic violation report.

Vehicle: ${normalizedVehicleNumber}
Type: ${vehicleType}
Location: ${location}
Violation: ${violationType}
Speed: ${parsedSpeed} km/h
Fine: ₹${fineAmount}

Provide 1 safety recommendation.
`;

    let report = createFallbackReport({
      vehicleNumber: normalizedVehicleNumber,
      vehicleType,
      location,
      violationType,
      speed: parsedSpeed,
      fineAmount
    });

    const ai = getAiClient();
    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: prompt
        });

        report =
          response.text ||
          response.candidates?.[0]?.content?.parts?.[0]?.text ||
          report;
      } catch (error) {
        console.error("Gemini report generation failed; using fallback:", error);
      }
    }

    const violation = await Violation.create({
      user: vehicleOwner?._id || null,
      vehicleNumber: normalizedVehicleNumber,
      vehicleType,
      violationTypes: violationTypes.length ? violationTypes : ["No Violation"],
      violationType,
      location: typeof location === "string" ? location.trim() : "",
      fineAmount,
      imageUrl
    });

    res.json({
      message: "Violation detected",
      data: violation,
      report
    });

  } catch (error) {
    console.error("Error:", error);

    res.status(500).json({
      message: "Violation detection failed"
    });
  }
};


// Dashboard API
export const getAllViolations = async (req, res) => {
  try {

    const violations = await Violation.find(
      {},
      "_id user vehicleNumber vehicleType violationType violationTypes imageUrl location fineAmount paymentStatus detectedAt paidAt"
    )
      .populate("user", "name email vehicle")
      .sort({ detectedAt: -1 })
      .lean();
    const unlinkedNumbers = [
      ...new Set(
        violations
          .filter((violation) => !violation.user)
          .map((violation) =>
            normalizeVehicleNumber(violation.vehicleNumber)
          )
          .filter(Boolean)
      ),
    ];
    if (unlinkedNumbers.length) {
      const owners = await User.find({
        "vehicle.vehicleNumber": { $in: unlinkedNumbers },
      })
        .select("name email vehicle")
        .lean();
      const ownersByVehicle = new Map(
        owners.map((owner) => [owner.vehicle.vehicleNumber, owner])
      );
      violations.forEach((violation) => {
        if (!violation.user) {
          violation.user =
            ownersByVehicle.get(
              normalizeVehicleNumber(violation.vehicleNumber)
            ) || null;
        }
      });
    }

    res.json({
      message: "Violations fetched successfully",
      data: violations
    });

  } catch (error) {
    console.error("Failed to fetch violations:", error);

    res.status(500).json({
      message: "Failed to fetch violations"
    });

  }
};

export const getMyViolations = async (req, res) => {
  try {
    const violations = await Violation.find(
      userViolationFilter(req.user),
      "_id vehicleNumber vehicleType violationType violationTypes imageUrl location fineAmount paymentStatus detectedAt paidAt"
    ).sort({ detectedAt: -1 });
    res.json({
      message: "Your violations fetched successfully",
      data: violations,
    });
  } catch (error) {
    console.error("Failed to fetch user violations:", error);
    res.status(500).json({ message: "Failed to fetch your violations" });
  }
};

export const getPayableViolations = async (req, res) => {
  try {
    const violations = await Violation.find(
      userViolationFilter(req.user),
      "_id vehicleNumber vehicleType violationType location fineAmount paymentStatus detectedAt"
    ).sort({ detectedAt: -1 });

    res.json({
      message: "Payable violations fetched successfully",
      data: violations,
    });
  } catch (error) {
    console.error("Failed to fetch payable violations:", error);
    res.status(500).json({
      message: "Failed to fetch payable violations",
    });
  }
};

export const lookupViolationsByVehicle = async (req, res) => {
  const normalizedVehicleNumber = normalizeVehicleNumber(
    req.body?.vehicleNumber
  );
  if (!isValidVehicleNumber(normalizedVehicleNumber)) {
    return res.status(400).json({
      message: "Enter a valid vehicle registration number",
    });
  }

  try {
    const violations = await Violation.find(
      { vehicleNumber: vehicleNumberPattern(normalizedVehicleNumber) },
      "_id vehicleNumber vehicleType violationType violationTypes location fineAmount paymentStatus detectedAt paidAt"
    ).sort({ detectedAt: -1 });

    return res.json({
      message: "Vehicle fine details fetched successfully",
      data: violations,
    });
  } catch (error) {
    console.error("Failed to look up vehicle fines:", error);
    return res.status(500).json({
      message: "Vehicle fine details could not be loaded",
    });
  }
};