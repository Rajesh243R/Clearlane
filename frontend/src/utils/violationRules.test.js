import { calculateViolationAssessment } from "./violationRules";

describe("calculateViolationAssessment", () => {
  test("adds charges for multiple violations instead of replacing earlier ones", () => {
    const assessment = calculateViolationAssessment({
      vehicleType: "bike",
      speed: "95",
      signalJumped: true,
      helmetWorn: false,
      additionalViolations: ["no-seat-belt", "using-mobile-while-driving"],
    });

    expect(assessment.violations.map(({ label }) => label)).toEqual([
      "Overspeeding",
      "Signal Jumping",
      "No Helmet",
      "No Seat Belt",
      "Using Mobile While Driving",
    ]);
    expect(assessment.fineAmount).toBe(9500);
  });
});
