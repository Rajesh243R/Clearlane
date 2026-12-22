const server = process.env.REACT_APP_API_URL || (
  process.env.NODE_ENV === "production"
    ? "https://smarteyebackend.onrender.com"
    : "http://localhost:5000"
);

export default server;