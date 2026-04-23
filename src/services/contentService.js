const { getTemplate } = require("../templates/seoTemplates");
const { ensureArticleShape } = require("../utils/validators");

class ContentService {
  constructor({ groqService, logger }) {
    this.groqService = groqService;
    this.logger = logger;
  }

  async generate(options) {
    const template = getTemplate(options.template);
    const systemPrompt = template.systemPrompt;
    const userPrompt = template.buildUserPrompt(options);

    this.logger.debug("Built generation prompt", {
      template: options.template,
      topic: options.topic
    });

    const article = await this.groqService.generateArticle({
      systemPrompt,
      userPrompt
    });

    return ensureArticleShape(article);
  }
}

module.exports = {
  ContentService
};
