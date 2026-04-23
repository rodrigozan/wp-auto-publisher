const path = require("path");
const dotenv = require("dotenv");
const { ConfigurationError } = require("../utils/errors");

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

function parseNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const env = {
  groqApiKey: process.env.GROQ_API_KEY || "",
  groqModel: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
  groqApiUrl:
    process.env.GROQ_API_URL || "https://api.groq.com/openai/v1/chat/completions",
  wpBaseUrl: process.env.WP_BASE_URL || "",
  wpUsername: process.env.WP_USERNAME || "",
  wpApplicationPassword: process.env.WP_APPLICATION_PASSWORD || "",
  wpPostStatus: process.env.WP_POST_STATUS || "publish",
  wpAuthorId: parseNumber(process.env.WP_AUTHOR_ID, 1),
  defaultTemplate: process.env.DEFAULT_TEMPLATE || "weight-loss",
  defaultCategory: process.env.DEFAULT_CATEGORY || "Weight Loss",
  defaultTags: process.env.DEFAULT_TAGS || "",
  logLevel: process.env.LOG_LEVEL || "info"
};

function validateBaseEnv() {
  if (!env.groqApiKey) {
    throw new ConfigurationError("GROQ_API_KEY is required.");
  }
}

function validatePublishEnv() {
  validateBaseEnv();

  if (!env.wpBaseUrl) {
    throw new ConfigurationError("WP_BASE_URL is required for publishing.");
  }

  if (!env.wpUsername) {
    throw new ConfigurationError("WP_USERNAME is required for publishing.");
  }

  if (!env.wpApplicationPassword) {
    throw new ConfigurationError("WP_APPLICATION_PASSWORD is required for publishing.");
  }
}

module.exports = {
  env,
  validateBaseEnv,
  validatePublishEnv
};
