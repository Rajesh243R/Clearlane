import { timingSafeEqual } from "node:crypto";

export const isAdminAccessCodeValid = (providedCode, configuredCode) => {
  if (
    typeof providedCode !== "string" ||
    typeof configuredCode !== "string" ||
    !providedCode.trim() ||
    !configuredCode.trim()
  ) {
    return false;
  }

  const provided = Buffer.from(providedCode.trim());
  const configured = Buffer.from(configuredCode.trim());
  return (
    provided.length === configured.length &&
    timingSafeEqual(provided, configured)
  );
};
