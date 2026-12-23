export const ADDITIONAL_VIOLATIONS = Object.freeze({
  "drunken-driving": { name: "Drunken Driving", fineAmount: 10000 },
  "driving-without-license": { name: "Driving Without License", fineAmount: 5000 },
  "using-mobile-while-driving": { name: "Using Mobile While Driving", fineAmount: 5000 },
  "no-seat-belt": { name: "No Seat Belt", fineAmount: 1000 },
  "driving-without-insurance": { name: "Driving Without Insurance", fineAmount: 2000 },
  "minor-driving-vehicle": { name: "Minor Driving Vehicle", fineAmount: 25000 },
  "blocking-emergency-vehicles": { name: "Blocking Emergency Vehicles", fineAmount: 10000 },
});

export const assessViolations = ({
  vehicleType,
  speed,
  signalJumped,
  helmetWorn,
  additionalViolations = [],
}) => {
  const violations = new Map();
  const numericSpeed = Number(speed);

  if (Number.isFinite(numericSpeed) && numericSpeed > 80) {
    violations.set("Overspeeding", 1000);
  }
  if (signalJumped) {
    violations.set("Signal Jumping", 1500);
  }
  if (vehicleType === "bike" && !helmetWorn) {
    violations.set("No Helmet", 1000);
  }

  for (const id of new Set(additionalViolations)) {
    const rule = Object.prototype.hasOwnProperty.call(ADDITIONAL_VIOLATIONS, id)
      ? ADDITIONAL_VIOLATIONS[id]
      : null;
    if (!rule) {
      throw new Error(`Unsupported violation type: ${id}`);
    }
    violations.set(rule.name, rule.fineAmount);
  }

  const violationTypes = [...violations.keys()];
  return {
    violationTypes,
    violationType: violationTypes.length ? violationTypes.join(", ") : "No Violation",
    fineAmount: [...violations.values()].reduce((total, amount) => total + amount, 0),
  };
};
