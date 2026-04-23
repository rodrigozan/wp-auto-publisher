class AppError extends Error {
  constructor(message, code = "APP_ERROR", details = {}) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.details = details;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

class ConfigurationError extends AppError {
  constructor(message, details = {}) {
    super(message, "CONFIGURATION_ERROR", details);
  }
}

class ApiError extends AppError {
  constructor(message, details = {}) {
    super(message, "API_ERROR", details);
  }
}

class ValidationError extends AppError {
  constructor(message, details = {}) {
    super(message, "VALIDATION_ERROR", details);
  }
}

class PublishError extends AppError {
  constructor(message, details = {}) {
    super(message, "PUBLISH_ERROR", details);
  }
}

module.exports = {
  AppError,
  ConfigurationError,
  ApiError,
  ValidationError,
  PublishError
};
