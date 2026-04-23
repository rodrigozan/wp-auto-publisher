const { ValidationError } = require("./errors");

function parseCsv(input) {
  if (!input) {
    return [];
  }

  return input
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function ensureTopic(topic) {
  if (!topic || !topic.trim()) {
    throw new ValidationError("A topic is required. Pass --topic \"...\".");
  }

  return topic.trim();
}

function ensureArticleShape(article) {
  const requiredFields = [
    "title",
    "slug",
    "excerpt",
    "metaDescription",
    "content"
  ];

  for (const field of requiredFields) {
    if (!article[field] || typeof article[field] !== "string") {
      throw new ValidationError(`Generated article is missing "${field}".`, {
        field
      });
    }
  }

  return {
    ...article,
    categories: Array.isArray(article.categories) ? article.categories : [],
    tags: Array.isArray(article.tags) ? article.tags : []
  };
}

module.exports = {
  parseCsv,
  ensureTopic,
  ensureArticleShape
};
