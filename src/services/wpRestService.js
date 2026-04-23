const { DEFAULT_TIMEOUT_MS, WP_META_DESCRIPTION_KEY } = require("../config/constants");
const { PublishError } = require("../utils/errors");

class WpRestService {
  constructor({ baseUrl, username, applicationPassword, logger }) {
    this.baseUrl = String(baseUrl || "").replace(/\/+$/, "");
    this.username = username;
    this.applicationPassword = applicationPassword;
    this.logger = logger;
  }

  async publishPost(article, options = {}) {
    const categoryIds = await this.ensureTermIds("categories", options.category || article.categories);
    const tagIds = await this.ensureTermIds("tags", options.tags || article.tags);

    const payload = {
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: article.content,
      status: options.status,
      categories: categoryIds,
      tags: tagIds
    };

    if (Number.isFinite(options.authorId)) {
      payload.author = options.authorId;
    }

    this.logger.info("Publishing post via WordPress REST API", {
      title: article.title,
      status: options.status
    });

    const createdPost = await this.request("/wp-json/wp/v2/posts", {
      method: "POST",
      body: payload
    }).catch((error) => {
      if (error instanceof PublishError) {
        throw error;
      }

      throw new PublishError("Failed to publish WordPress post.", {
        cause: error.message
      });
    });

    const postId = createdPost?.id;
    if (!postId) {
      throw new PublishError("WordPress REST API did not return a post ID.", {
        response: createdPost
      });
    }

    await this.updateMetaDescription(postId, article.metaDescription);

    return { postId: String(postId) };
  }

  async ensureTermIds(taxonomy, terms) {
    const normalizedTerms = Array.isArray(terms)
      ? terms.filter(Boolean)
      : typeof terms === "string"
        ? [terms]
        : [];

    if (!normalizedTerms.length) {
      return [];
    }

    const ids = [];

    for (const termName of normalizedTerms) {
      const foundTerms = await this.request(
        `/wp-json/wp/v2/${taxonomy}?search=${encodeURIComponent(termName)}&per_page=100`,
        { method: "GET" }
      );

      const exactMatch = Array.isArray(foundTerms)
        ? foundTerms.find(
            (term) => term?.name?.trim().toLowerCase() === termName.trim().toLowerCase()
          )
        : null;

      if (exactMatch?.id) {
        ids.push(exactMatch.id);
        continue;
      }

      const created = await this.request(`/wp-json/wp/v2/${taxonomy}`, {
        method: "POST",
        body: { name: termName }
      });

      if (!created?.id) {
        throw new PublishError(`Failed to create WordPress ${taxonomy} term.`, {
          taxonomy,
          termName,
          response: created
        });
      }

      ids.push(created.id);
    }

    return ids;
  }

  async updateMetaDescription(postId, metaDescription) {
    if (!metaDescription) {
      return;
    }

    await this.request(`/wp-json/wp/v2/posts/${postId}`, {
      method: "POST",
      body: {
        meta: {
          [WP_META_DESCRIPTION_KEY]: metaDescription
        }
      }
    }).catch((error) => {
      this.logger.warn("Failed to update post meta description", {
        postId,
        key: WP_META_DESCRIPTION_KEY,
        cause: error.message
      });
    });
  }

  async request(pathname, { method, body }) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
    const authToken = Buffer.from(`${this.username}:${this.applicationPassword}`).toString("base64");

    try {
      const response = await fetch(`${this.baseUrl}${pathname}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${authToken}`
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new PublishError("WordPress REST API request failed.", {
          method,
          pathname,
          status: response.status,
          payload
        });
      }

      return payload;
    } catch (error) {
      if (error.name === "AbortError") {
        throw new PublishError("WordPress REST API request timed out.", {
          method,
          pathname
        });
      }

      if (error instanceof PublishError) {
        throw error;
      }

      throw new PublishError("Unexpected WordPress REST API error.", {
        method,
        pathname,
        cause: error.message
      });
    } finally {
      clearTimeout(timeout);
    }
  }
}

module.exports = {
  WpRestService
};
