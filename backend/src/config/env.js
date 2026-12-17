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

function optional(name, fallback = "") {
  return process.env[name] ?? fallback;
}

export const env = {
  nodeEnv: optional("NODE_ENV", "development"),
  port: Number(optional("PORT", "4000")),
  frontendUrl: optional("FRONTEND_URL", "http://localhost:5173"),
  db: {
    host: required("DB_HOST", "localhost"),
    port: Number(optional("DB_PORT", "3306")),
    name: required("DB_NAME", "glowtogo"),
    user: required("DB_USER"),
    password: requiredAllowEmpty("DB_PASSWORD", ""),
    ssl: optional("DB_SSL", "false") === "true",
    sslCa: optional("DB_SSL_CA", ""),
    allowPublicKeyRetrieval: optional("DB_ALLOW_PUBLIC_KEY_RETRIEVAL", "false") === "true",
  },
  jwtSecret: required("JWT_SECRET"),
  jwtExpiresIn: optional("JWT_EXPIRES_IN", "1d"),
  adminCookieName: optional("ADMIN_COOKIE_NAME", "glowtogo_admin"),
  cookieSecure: optional("COOKIE_SECURE", "false") === "true",
  cookieSameSite: optional("COOKIE_SAMESITE", "lax"),
  loginMaxAttempts: Number(optional("LOGIN_MAX_ATTEMPTS", "5")),
  loginWindowMinutes: Number(optional("LOGIN_WINDOW_MINUTES", "15")),
  whatsappPhone: optional("WHATSAPP_PHONE", ""),
  whatsappDefaultMessage: optional("WHATSAPP_DEFAULT_MESSAGE", ""),
  catalogPageSize: Number(optional("CATALOG_PAGE_SIZE", "12")),
  maxImagesPerVariant: Number(optional("MAX_IMAGES_PER_VARIANT", "5")),
};
