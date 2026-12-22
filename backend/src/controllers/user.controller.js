import httpStatus from "http-status";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const users = [];

const findUserByEmail = (email) =>
  users.find((user) => user.email.toLowerCase() === email.toLowerCase());

const findUserByToken = (token) =>
  users.find((user) => user.token === token);

const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "All fields are required" });
  }

  if (
    typeof password !== "string" ||
    password.length < 8 ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({
        message:
          "Password must be at least 8 characters and include a number and a special symbol"
      });
  }

  if (findUserByEmail(email)) {
    return res
      .status(httpStatus.CONFLICT)
      .json({ message: "User already exists" });
  }

  users.push({
    name,
    email,
    password: await bcrypt.hash(password, 10),
    token: null
  });

  return res
    .status(httpStatus.CREATED)
    .json({ message: "User registered successfully" });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Please provide email and password" });
  }

  const user = findUserByEmail(email);
  if (!user) {
    return res
      .status(httpStatus.NOT_FOUND)
      .json({ message: "User not found" });
  }

  if (!(await bcrypt.compare(password, user.password))) {
    return res
      .status(httpStatus.UNAUTHORIZED)
      .json({ message: "Invalid email or password" });
  }

  user.token = crypto.randomBytes(20).toString("hex");
  return res.status(httpStatus.OK).json({
    message: "Login successful",
    token: user.token
  });
};

const logout = (req, res) => {
  const authorization = req.get("Authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : authorization || req.query.token;

  if (!token) {
    return res
      .status(httpStatus.UNAUTHORIZED)
      .json({ message: "Invalid token" });
  }

  const user = findUserByToken(token);
  if (!user) {
    return res
      .status(httpStatus.UNAUTHORIZED)
      .json({ message: "Invalid token" });
  }

  user.token = null;
  return res
    .status(httpStatus.OK)
    .json({ message: "Logged out successfully" });
};

const getProfile = (req, res) => {
  const user = findUserByToken(req.query.token);
  if (!user) {
    return res
      .status(httpStatus.UNAUTHORIZED)
      .json({ message: "Invalid token" });
  }

  return res.status(httpStatus.OK).json({
    name: user.name,
    email: user.email
  });
};

export { register, login, logout, getProfile };
