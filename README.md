# WP Auto Publisher

Aplicação Node.js para geração automática de artigos SEO otimizados usando a API Groq e publicação no WordPress via REST API.

## 🎯 Funcionalidades

- ✨ **Geração de conteúdo com IA** via Groq API (Llama 3.3 70B)
- 📝 **Templates SEO otimizados** para nichos de emagrecimento e nutrição
- 🚀 **Publicação automática** no WordPress via REST API
- 🔍 **Meta descriptions** compatíveis com Yoast SEO
- 🏷️ **Categorias e tags** automáticas
- 📊 **Logs detalhados** de operações
- 🔒 **Validação de dados** e tratamento de erros

## 📋 Requisitos

- Node.js 18+
- WordPress com REST API ativa (endpoint `/wp-json/wp/v2`)
- Usuário WordPress com senha de aplicação
- Chave de API Groq (gratuita em https://console.groq.com)

## 🚀 Instalação

### 1. Clonar ou acessar o projeto

```bash
cd ~/projects/wp-auto-publisher
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```bash
# Groq API
GROQ_API_KEY=gsk_sua_chave_aqui
GROQ_MODEL=llama-3.3-70b-versatile
GROQ_API_URL=https://api.groq.com/openai/v1/chat/completions

# WordPress/REST API
WP_BASE_URL=https://seu-site.com
WP_USERNAME=seu_usuario
WP_APPLICATION_PASSWORD=xxxx xxxx xxxx xxxx xxxx xxxx
WP_POST_STATUS=publish
WP_AUTHOR_ID=1

# Configurações padrão
DEFAULT_TEMPLATE=weight-loss
DEFAULT_CATEGORY=Emagrecimento
DEFAULT_TAGS=emagrecimento,reeducação alimentar,saúde

# Logs (error, warn, info, debug)
LOG_LEVEL=info
```

### 4. Verificar WordPress REST API

Verifique se a REST API está acessível:

```bash
curl https://seu-site.com/wp-json/wp/v2
```

## 📝 Modo de Uso

### Comandos disponíveis

```bash
# Mostrar ajuda
npm run help

# Gerar artigo (apenas exibir, não publica)
npm run generate -- --topic "Título do artigo"

# Gerar e publicar no WordPress
npm run publish -- --topic "Título do artigo"
```

### Opções de linha de comando

| Opção | Descrição | Exemplo |
|-------|-----------|---------|
| `--topic` | **(Obrigatório)** Título/tema do artigo | `"Como emagrecer sem passar fome"` |
| `--keywords` | Palavras-chave SEO (separadas por vírgula) | `"emagrecer,dieta,saúde"` |
| `--template` | Template de geração (`weight-loss` ou `nutrition`) | `weight-loss` |
| `--audience` | Descrição do público-alvo | `"Mulheres 30-50 anos"` |
| `--category` | Categoria do WordPress | `"Receitas"` |
| `--tags` | Tags do WordPress (separadas por vírgula) | `"low carb,emagrecimento"` |
| `--status` | Status do post (`publish`, `draft`, `pending`) | `draft` |
| `--author` | ID do autor no WordPress | `1` |
| `--dry-run` | Gera artigo mas não publica | (flag) |

### Exemplos práticos

#### Exemplo 1: Gerar artigo simples

```bash
npm run generate -- \
  --topic "7 Dicas para Emagrecer sem Passar Fome"
```

#### Exemplo 2: Gerar com palavras-chave

```bash
npm run generate -- \
  --topic "Cardápio Semanal para Perder Barriga" \
  --keywords "cardápio,perder barriga,low carb,reeducação alimentar"
```

#### Exemplo 3: Publicar no WordPress

```bash
npm run publish -- \
  --topic "Como Montar Marmitas Fit para a Semana" \
  --keywords "marmitas fit,meal prep,emagrecimento" \
  --category "Receitas" \
  --tags "marmitas,preparação,emagrecimento"
```

#### Exemplo 4: Publicar como rascunho

```bash
npm run publish -- \
  --topic "Review: Emagrecer Definitivo Funciona?" \
  --status draft
```

#### Exemplo 5: Usar template de nutrição

```bash
npm run publish -- \
  --topic "Alimentos que Aceleram o Metabolismo" \
  --template nutrition \
  --category "Nutrição"
```

## 🔧 API Interna

### Módulos principais

#### `GroqService`

Serviço para integração com API Groq.

```javascript
const { GroqService } = require('./src/services/groqService');

const groq = new GroqService({
  apiKey: 'sua-chave',
  apiUrl: 'https://api.groq.com/openai/v1/chat/completions',
  model: 'llama-3.3-70b-versatile',
  logger
});

const article = await groq.generateArticle({
  systemPrompt: '...',
  userPrompt: '...'
});
```

**Métodos:**

| Método | Parâmetros | Retorno |
|--------|------------|---------|
| `generateArticle()` | `{ systemPrompt, userPrompt }` | `Promise<Object>` - Artigo em JSON |
| `normalizeJson()` | `content: string` | `string` - JSON limpo |

#### `WpRestService`

Serviço para publicação via WordPress REST API.

```javascript
const { WpRestService } = require('./src/services/wpRestService');

const wp = new WpRestService({
  baseUrl: 'https://seu-site.com',
  username: 'seu_usuario',
  applicationPassword: 'xxxx xxxx xxxx xxxx xxxx xxxx',
  logger
});

const result = await wp.publishPost(article, {
  status: 'publish',
  authorId: 1,
  category: ['Emagrecimento'],
  tags: ['saúde', 'dieta']
});
```

**Métodos:**

| Método | Parâmetros | Retorno |
|--------|------------|---------|
| `publishPost()` | `article, options` | `Promise<{ postId }>` |
| `ensureTermIds()` | `taxonomy, terms` | `Promise<number[]>` |
| `updateMetaDescription()` | `postId, metaDescription` | `Promise<void>` |

#### `ContentService`

Orquestra a geração de conteúdo.

```javascript
const { ContentService } = require('./src/services/contentService');

const content = new ContentService({ groqService, logger });

const article = await content.generate({
  topic: 'Título',
  keywords: ['palavra1', 'palavra2'],
  template: 'weight-loss',
  audience: 'Público-alvo',
  category: 'Categoria',
  tags: ['tag1', 'tag2']
});
```

#### Templates (`seoTemplates.js`)

```javascript
const { getTemplate } = require('./src/templates/seoTemplates');

const template = getTemplate('weight-loss'); // ou 'nutrition'

// Propriedades disponíveis:
// template.systemPrompt - Instruções do sistema
// template.buildUserPrompt(options) - Gera prompt do usuário
```

**Templates disponíveis:**

| Nome | Descrição |
|------|-----------|
| `weight-loss` | Conteúdo focado em emagrecimento saudável |
| `nutrition` | Conteúdo focado em nutrição e alimentação |

#### Utilitários

##### `createLogger(level)`

```javascript
const { createLogger } = require('./src/utils/logger');
const logger = createLogger('info'); // error, warn, info, debug

logger.info('Mensagem', { meta: 'dados' });
logger.error('Erro', { code: 'ERR_CODE' });
```

##### `parseCsv(input)`

```javascript
const { parseCsv } = require('./src/utils/validators');
const tags = parseCsv('tag1, tag2, tag3'); // ['tag1', 'tag2', 'tag3']
```

##### `ensureArticleShape(article)`

```javascript
const { ensureArticleShape } = require('./src/utils/validators');
const validated = ensureArticleShape(article); // Valida campos obrigatórios
```

### Estrutura do Artigo Gerado

```json
{
  "title": "Título SEO otimizado",
  "slug": "url-amigavel",
  "excerpt": "Resumo de 1-2 frases",
  "metaDescription": "Descrição meta até 160 caracteres",
  "content": "<h2>Introdução</h2><p>Conteúdo HTML...</p>",
  "categories": ["Categoria Principal"],
  "tags": ["tag1", "tag2", "tag3"]
}
```

## 📁 Estrutura de Diretórios

```
wp-auto-publisher/
├── src/
│   ├── cli.js                    # Interface de linha de comando
│   ├── config/
│   │   ├── constants.js          # Constantes do app
│   │   └── env.js                # Configuração de ambiente
│   ├── services/
│   │   ├── contentService.js     # Orquestração de conteúdo
│   │   ├── groqService.js        # Integração Groq API
│   │   └── wpRestService.js      # Integração WordPress REST API
│   ├── templates/
│   │   └── seoTemplates.js       # Templates de prompts
│   └── utils/
│       ├── errors.js             # Classes de erro
│       ├── logger.js             # Sistema de logs
│       └── validators.js         # Validações
├── .env                          # Variáveis de ambiente (não versionar)
├── .env.example                  # Exemplo de configuração
├── .gitignore                    # Arquivos ignorados pelo Git
├── package.json                  # Dependências e scripts
└── README.md                     # Documentação
```

## 🔍 Solução de Problemas

### Erro: "GROQ_API_KEY is required"

**Causa:** Chave da API Groq não configurada.

**Solução:**
```bash
cp .env.example .env
# Edite .env e adicione: GROQ_API_KEY=sua_chave
```

### Erro: "WP_BASE_URL is required for publishing"

**Causa:** URL do WordPress não configurada.

**Solução:**
```bash
# Configure no .env:
WP_BASE_URL=https://seu-site.com
WP_USERNAME=seu_usuario
WP_APPLICATION_PASSWORD=xxxx xxxx xxxx xxxx xxxx xxxx
```

### Erro: "Groq API request failed"

**Causa:** Problema na API Groq ou chave inválida.

**Solução:**
- Verifique sua chave em https://console.groq.com
- Verifique conectividade: `curl https://api.groq.com/openai/v1/models`

### Erro: "WordPress REST API request failed"

**Causa:** Credenciais inválidas, URL incorreta ou falta de permissão.

**Solução:**
```bash
# Teste endpoint da API
curl https://seu-site.com/wp-json/wp/v2

# Valide usuário e senha de aplicação
# WordPress: Usuários > Perfil > Senhas de aplicação
```

### Artigo gerado com conteúdo estranho

**Causa:** Resposta da IA não está no formato esperado.

**Solução:** Use `--dry-run` para ver o JSON gerado e ajuste o tópico/palavras-chave.

## 📝 Dicas de SEO

1. **Títulos:** Use entre 50-60 caracteres
2. **Meta descriptions:** Máximo 160 caracteres
3. **Slug:** Curto, descritivo, separado por hífens
4. **Keywords:** 3-5 palavras-chave relevantes
5. **Categorias:** Use categorias amplas (Ex: "Emagrecimento")
6. **Tags:** Use tags específicas (Ex: "low carb", "marmitas fit")

## 🔐 Segurança

- **Nunca comite o arquivo `.env`** - contém chaves secretas
- **Restrinja permissões:** `chmod 600 .env`
- **Use chaves de API dedicadas** - não use chaves pessoais
- **Monitore logs** - verifique uso indevido

## 📊 Limites da API Groq

Consulte https://console.groq.com/limits para limites atualizados.

Plano gratuito geralmente inclui:
- 20 requisições/minuto
- 1.000.000 tokens/mês

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

MIT License - veja LICENSE para detalhes.

## 🆘 Suporte

Em caso de dúvidas ou problemas:

1. Verifique esta documentação
2. Consulte os logs: `npm run publish -- ...` (modo debug: `LOG_LEVEL=debug`)
3. Abra uma issue no repositório

---

**Desenvolvido por AIlya para Rod | 2026**
