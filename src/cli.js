#!/usr/bin/env node

const { env, validateBaseEnv, validatePublishEnv } = require("./config/env");
const { createLogger } = require("./utils/logger");
const { AppError } = require("./utils/errors");
const { parseCsv, ensureTopic } = require("./utils/validators");
const { GroqService } = require("./services/groqService");
const { ContentService } = require("./services/contentService");
const { WpRestService } = require("./services/wpRestService");

function printHelp() {
  console.log(`
WP Auto Publisher

Usage:
  node src/cli.js <command> [options]

Commands:
  generate             Generate article JSON only
  publish              Generate and publish to WordPress

Options:
  --topic <text>       Required article topic
  --keywords <csv>     Comma-separated SEO keywords
  --template <name>    Template name: weight-loss | nutrition
  --audience <text>    Target audience description
  --category <text>    WordPress category override
  --tags <csv>         Comma-separated tags override
  --status <text>      WordPress status override
  --author <id>        WordPress author ID override
  --dry-run            Skip publishing after generation
  --help               Show this help
  `);
}

function parseArgs(argv) {
  const args = argv.slice(2);
  const command = args[0];
  const options = {};

  for (let index = 1; index < args.length; index += 1) {
    const token = args[index];

    if (!token.startsWith("--")) {
      continue;
    }

    const key = token.slice(2);
    const next = args[index + 1];

    if (key === "dry-run" || key === "help") {
      options[key] = true;
      continue;
    }

    if (!next || next.startsWith("--")) {
      throw new Error(`Missing value for --${key}`);
    }

    options[key] = next;
    index += 1;
  }

  return { command, options };
}

function buildRequestOptions(rawOptions) {
  const keywords = parseCsv(rawOptions.keywords);
  const tags = parseCsv(rawOptions.tags || env.defaultTags);

  return {
    topic: ensureTopic(rawOptions.topic),
    keywords,
    template: rawOptions.template || env.defaultTemplate,
    audience: rawOptions.audience || "",
    category: rawOptions.category || env.defaultCategory,
    tags
  };
}

async function main() {
  const { command, options } = parseArgs(process.argv);
  const logger = createLogger(env.logLevel);

  if (!command || options.help || command === "--help" || command === "help") {
    printHelp();
    process.exit(0);
  }

  const normalizedCommand = options["dry-run"] && command === "publish" ? "publish" : command;

  if (!["generate", "publish"].includes(normalizedCommand)) {
    printHelp();
    process.exit(1);
  }

  if (normalizedCommand === "publish" && !options["dry-run"]) {
    validatePublishEnv();
  } else {
    validateBaseEnv();
  }

  const request = buildRequestOptions(options);

  const groqService = new GroqService({
    apiKey: env.groqApiKey,
    apiUrl: env.groqApiUrl,
    model: env.groqModel,
    logger
  });

  const contentService = new ContentService({
    groqService,
    logger
  });

  const article = await contentService.generate(request);

  if (normalizedCommand === "generate" || options["dry-run"]) {
    logger.info("Article generated successfully", {
      title: article.title,
      dryRun: Boolean(options["dry-run"])
    });
    console.log(JSON.stringify(article, null, 2));
    return;
  }

  const wpRestService = new WpRestService({
    baseUrl: env.wpBaseUrl,
    username: env.wpUsername,
    applicationPassword: env.wpApplicationPassword,
    logger
  });

  const result = await wpRestService.publishPost(article, {
    status: options.status || env.wpPostStatus,
    authorId: Number(options.author || env.wpAuthorId),
    category: options.category ? [options.category] : undefined,
    tags: options.tags ? parseCsv(options.tags) : undefined
  });

  logger.info("WordPress post published", {
    postId: result.postId,
    title: article.title
  });

  console.log(
    JSON.stringify(
      {
        postId: result.postId,
        title: article.title,
        slug: article.slug
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  const logger = createLogger(env.logLevel);

  if (error instanceof AppError) {
    logger.error(error.message, {
      code: error.code,
      details: error.details
    });
  } else {
    logger.error("Unexpected application error", {
      cause: error.message
    });
  }

  process.exit(1);
});
