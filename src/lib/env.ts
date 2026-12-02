import "server-only";

/**
 * Which deployment this is, from the APP_ENV flag set on the host: "prod", "qa", or unset for local development.
 * Same code everywhere; only this flag (plus API_BASE_URL when overriding) differs between deployments.
 */
export type AppEnv = "prod" | "qa" | "local";

export const APP_ENV: AppEnv = process.env.APP_ENV === "prod" ? "prod" : process.env.APP_ENV === "qa" ? "qa" : "local";

/** Backend for each deployment. API_BASE_URL, if set, overrides it (e.g. a custom domain later). */
const BACKEND_BY_ENV: Record<AppEnv, string> = {
  prod: "https://fair-app-8ixz.onrender.com",
  qa: "https://fair-app-qa.onrender.com",
  local: "http://localhost:8080",
};

export const API_BASE_URL = process.env.API_BASE_URL || BACKEND_BY_ENV[APP_ENV];
