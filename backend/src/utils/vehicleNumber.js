export const normalizeVehicleNumber = (value) =>
  typeof value === "string"
    ? value.trim().replace(/[\s-]/g, "").toUpperCase()
    : "";

export const isValidVehicleNumber = (value) =>
  /^[A-Z0-9]{4,15}$/.test(normalizeVehicleNumber(value));

export const vehicleNumberPattern = (value) => {
  const normalized = normalizeVehicleNumber(value);
  if (!isValidVehicleNumber(normalized)) return null;
  return new RegExp(`^${[...normalized].join("[\\s-]*")}$`, "i");
};
