const hostname = window.location.hostname;
const isPrivateLanHost =
  /^(10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})$/.test(
    hostname
  ) || hostname.endsWith(".local");
const isProduction = process.env.NODE_ENV === "production";

const configuredApiUrl = process.env.REACT_APP_API_URL?.trim().replace(/\/+$/, "");
const configuredServer = configuredApiUrl
  ? /^https?:\/\//i.test(configuredApiUrl)
    ? configuredApiUrl
    : `${isProduction ? "https" : "http"}://${configuredApiUrl}`
  : "";

const server =
  configuredServer ||
  (isProduction && !isPrivateLanHost && hostname !== "localhost"
    ? ""
    : `http://${hostname}:5000`);

export default server;