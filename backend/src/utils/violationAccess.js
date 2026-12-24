import { vehicleNumberPattern } from "./vehicleNumber.js";

export const userViolationFilter = (user) => {
  const filters = [{ user: user._id }];
  const vehiclePattern = vehicleNumberPattern(user.vehicle?.vehicleNumber);
  if (vehiclePattern) {
    filters.push({ user: null, vehicleNumber: vehiclePattern });
  }
  return { $or: filters };
};
