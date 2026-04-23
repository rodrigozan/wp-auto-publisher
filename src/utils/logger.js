const LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
};

function createLogger(level = "info") {
  const activeLevel = LEVELS[level] ?? LEVELS.info;

  function shouldLog(target) {
    return (LEVELS[target] ?? LEVELS.info) <= activeLevel;
  }

  function write(target, message, meta) {
    if (!shouldLog(target)) {
      return;
    }

    const timestamp = new Date().toISOString();
    const suffix = meta ? ` ${JSON.stringify(meta)}` : "";
    const line = `[${timestamp}] ${target.toUpperCase()} ${message}${suffix}`;

    if (target === "error") {
      console.error(line);
      return;
    }

    console.log(line);
  }

  return {
    error: (message, meta) => write("error", message, meta),
    warn: (message, meta) => write("warn", message, meta),
    info: (message, meta) => write("info", message, meta),
    debug: (message, meta) => write("debug", message, meta)
  };
}

module.exports = {
  createLogger
};
