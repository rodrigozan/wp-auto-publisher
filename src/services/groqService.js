const { DEFAULT_TIMEOUT_MS } = require("../config/constants");
const { ApiError } = require("../utils/errors");

class GroqService {
  constructor({ apiKey, apiUrl, model, logger }) {
    this.apiKey = apiKey;
    this.apiUrl = apiUrl;
    this.model = model;
    this.logger = logger;
  }

  async generateArticle({ systemPrompt, userPrompt }) {
    this.logger.info("Requesting article from Groq", { model: this.model });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

    try {
      const response = await fetch(this.apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          temperature: 0.7,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ]
        }),
        signal: controller.signal
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new ApiError("Groq API request failed.", {
          status: response.status,
          payload
        });
      }

      const content = payload?.choices?.[0]?.message?.content;
      if (!content) {
        throw new ApiError("Groq API returned no message content.", { payload });
      }

      try {
        return JSON.parse(this.normalizeJson(content));
      } catch (error) {
        throw new ApiError("Failed to parse Groq JSON response.", {
          rawContent: content,
          cause: error.message
        });
      }
    } catch (error) {
      if (error.name === "AbortError") {
        throw new ApiError("Groq API request timed out.");
      }

      if (error instanceof ApiError) {
        throw error;
      }

      throw new ApiError("Unexpected Groq API error.", { cause: error.message });
    } finally {
      clearTimeout(timeout);
    }
  }

  normalizeJson(content) {
    return content
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "");
  }
}

module.exports = {
  GroqService
};
