function optional(name, fallback = "") {
  return process.env[name] ?? fallback;
}

const nodeEnv = optional("NODE_ENV", "development");
const isProduction = nodeEnv === "production";

function required(name, fallback = undefined) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === "") {
    throw new Error(`Missing env var: ${name}`);
  }
  return value;
}

function requiredAllowEmpty(name, fallback = "") {
  const value = process.env[name] ?? fallback;
  if (value === undefined) throw new Error(`Missing env var: ${name}`);
  return value;
}

function positiveNumber(name, fallback) {
  const value = Number(optional(name, fallback));
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`Invalid env var ${name}: must be a positive number`);
  }
  return value;
}

function assertProduction(name, valid, message) {
  if (isProduction && !valid) {
    throw new Error(`Invalid env var ${name}: ${message}`);
  }
}

const frontendUrl = optional("FRONTEND_URL", "http://localhost:5173");
assertProduction("FRONTEND_URL", /^https:\/\//.test(frontendUrl) && !/localhost|127\.0\.0\.1/i.test(frontendUrl), "use the public HTTPS URL");

const dbHost = required("DB_HOST", "localhost");
assertProduction("DB_HOST", !/localhost|127\.0\.0\.1/i.test(dbHost), "use the Azure MySQL host");

const dbUser = required("DB_USER");
const dbPassword = requiredAllowEmpty("DB_PASSWORD", "");
assertProduction("DB_PASSWORD", Boolean(dbPassword), "password is required");

const dbSsl = optional("DB_SSL", "false") === "true";
assertProduction("DB_SSL", dbSsl, "must be true");

const jwtSecret = required("JWT_SECRET");
assertProduction(
  "JWT_SECRET",
  jwtSecret.length >= 32 && !/^(change_me|changeme|replace_with_[a-z0-9_]+|your_jwt_secret)$/i.test(jwtSecret),
  "use a random secret of at least 32 characters",
);

const cookieSecure = optional("COOKIE_SECURE", "false") === "true";
assertProduction("COOKIE_SECURE", cookieSecure, "must be true");

const cookieSameSite = optional("COOKIE_SAMESITE", "lax").toLowerCase();
if (!["lax", "strict", "none"].includes(cookieSameSite)) {
  throw new Error("Invalid env var COOKIE_SAMESITE: use lax, strict or none");
}
assertProduction("COOKIE_SAMESITE", cookieSameSite !== "none" || cookieSecure, "none requires COOKIE_SECURE=true");

export const env = {
  nodeEnv,
  isProduction,
  port: positiveNumber("PORT", "4000"),
  frontendUrl,
  db: {
    host: dbHost,
    port: positiveNumber("DB_PORT", "3306"),
    name: required("DB_NAME", "glowtogo"),
    user: dbUser,
    password: dbPassword,
    ssl: dbSsl,
    sslCa: optional("DB_SSL_CA", ""),
    allowPublicKeyRetrieval: optional("DB_ALLOW_PUBLIC_KEY_RETRIEVAL", "false") === "true",
  },
  jwtSecret,
  jwtExpiresIn: optional("JWT_EXPIRES_IN", "1d"),
  adminCookieName: optional("ADMIN_COOKIE_NAME", "glowtogo_admin"),
  cookieSecure,
  cookieSameSite,
  loginMaxAttempts: positiveNumber("LOGIN_MAX_ATTEMPTS", "5"),
  loginWindowMinutes: positiveNumber("LOGIN_WINDOW_MINUTES", "15"),
  whatsappPhone: optional("WHATSAPP_PHONE", ""),
  whatsappDefaultMessage: optional("WHATSAPP_DEFAULT_MESSAGE", ""),
  catalogPageSize: positiveNumber("CATALOG_PAGE_SIZE", "12"),
  maxImagesPerVariant: positiveNumber("MAX_IMAGES_PER_VARIANT", "5"),
  apiRateLimitMax: positiveNumber("API_RATE_LIMIT_MAX", "240"),
  apiRateLimitWindowMinutes: positiveNumber("API_RATE_LIMIT_WINDOW_MINUTES", "15"),
};
