export const normalizeVehicleNumber = (value) =>
  String(value || "").replace(/[\s-]/g, "").toUpperCase();

export const parseVehicleNumberSearch = (value) =>
  new Set(
    value
      .split(/[\n,;]+/)
      .map(normalizeVehicleNumber)
      .filter(Boolean)
  );
