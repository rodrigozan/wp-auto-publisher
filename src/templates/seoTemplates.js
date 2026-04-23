const { SUPPORTED_TEMPLATES } = require("../config/constants");
const { ValidationError } = require("../utils/errors");

function getTemplate(name = "weight-loss") {
  if (!SUPPORTED_TEMPLATES.includes(name)) {
    throw new ValidationError(`Unsupported template "${name}".`, {
      supportedTemplates: SUPPORTED_TEMPLATES
    });
  }

  const templates = {
    "weight-loss": {
      systemPrompt:
        "You are an expert SEO content strategist for the weight loss and nutrition niche. Write medically cautious, practical content without hype or unsupported claims.",
      buildUserPrompt({ topic, keywords, audience, category, tags }) {
        return `
Create a long-form SEO article for a WordPress site in the weight loss and nutrition niche.

Topic: ${topic}
Target audience: ${audience || "Adults seeking sustainable fat loss and better nutrition habits"}
Primary category: ${category || "Weight Loss"}
SEO keywords: ${keywords.length ? keywords.join(", ") : "Use the topic naturally"}
Suggested tags: ${tags.length ? tags.join(", ") : "weight loss, nutrition, healthy habits"}

Requirements:
- Focus on sustainable weight loss, healthy eating, and realistic behavior change.
- Include an engaging introduction, H2/H3 sections, bullet lists where useful, and a practical conclusion.
- Keep medical claims conservative and recommend professional guidance where appropriate.
- Optimize for search intent and readability.
- Use WordPress-ready HTML only inside the content field.
- Include one FAQ section near the end.

Return valid JSON with exactly these keys:
title, slug, excerpt, metaDescription, content, categories, tags

JSON rules:
- title: SEO-friendly and compelling
- slug: lowercase hyphenated slug
- excerpt: 1-2 sentences
- metaDescription: under 160 characters
- content: HTML string with headings, paragraphs, and lists
- categories: array of strings
- tags: array of strings
        `.trim();
      }
    },
    nutrition: {
      systemPrompt:
        "You are an SEO nutrition writer producing evidence-aligned content for a health blog. Use plain language, practical meal guidance, and avoid exaggerated health claims.",
      buildUserPrompt({ topic, keywords, audience, category, tags }) {
        return `
Write a detailed SEO blog article for a nutrition-focused WordPress website.

Topic: ${topic}
Target audience: ${audience || "Health-conscious readers who want practical nutrition advice"}
Primary category: ${category || "Nutrition"}
SEO keywords: ${keywords.length ? keywords.join(", ") : "Use the topic naturally"}
Suggested tags: ${tags.length ? tags.join(", ") : "nutrition, healthy eating, meal planning"}

Requirements:
- Prioritize actionable nutrition guidance and meal planning advice.
- Structure content for readability with descriptive subheadings.
- Include food examples, habit-building tips, and a short FAQ section.
- Use WordPress-ready HTML only inside the content field.

Return valid JSON with exactly these keys:
title, slug, excerpt, metaDescription, content, categories, tags
        `.trim();
      }
    }
  };

  return templates[name];
}

module.exports = {
  getTemplate
};
