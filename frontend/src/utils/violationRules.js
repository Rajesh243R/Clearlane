export const ADDITIONAL_VIOLATION_OPTIONS = [
  { id: "drunken-driving", label: "Drunken Driving", fineAmount: 10000 },
  { id: "driving-without-license", label: "Driving Without License", fineAmount: 5000 },
  { id: "using-mobile-while-driving", label: "Using Mobile While Driving", fineAmount: 5000 },
  { id: "no-seat-belt", label: "No Seat Belt", fineAmount: 1000 },
  { id: "driving-without-insurance", label: "Driving Without Insurance", fineAmount: 2000 },
  { id: "minor-driving-vehicle", label: "Minor Driving Vehicle", fineAmount: 25000 },
  { id: "blocking-emergency-vehicles", label: "Blocking Emergency Vehicles", fineAmount: 10000 },
];

export const calculateViolationAssessment = ({
  vehicleType,
  speed,
  signalJumped,
  helmetWorn,
  additionalViolations,
}) => {
  const violations = [];
  const numericSpeed = Number(speed);

  if (Number.isFinite(numericSpeed) && numericSpeed > 80) {
    violations.push({ label: "Overspeeding", fineAmount: 1000 });
  }
  if (signalJumped) {
    violations.push({ label: "Signal Jumping", fineAmount: 1500 });
  }
  if (vehicleType === "bike" && !helmetWorn) {
    violations.push({ label: "No Helmet", fineAmount: 1000 });
  }

  for (const id of new Set(additionalViolations)) {
    const rule = ADDITIONAL_VIOLATION_OPTIONS.find((option) => option.id === id);
    if (rule) violations.push({ label: rule.label, fineAmount: rule.fineAmount });
  }

  return {
    violations,
    fineAmount: violations.reduce((total, violation) => total + violation.fineAmount, 0),
  };
};
