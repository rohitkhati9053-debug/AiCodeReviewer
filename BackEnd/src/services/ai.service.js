<<<<<<< HEAD
const env = require('../config/env');
=======
>>>>>>> secondcommit
const { getGeminiModel } = require('../config/gemini');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const REVIEW_MODES = {
  general: 'General Review',
  'bug-finder': 'Bug Finder',
  security: 'Security Audit',
  performance: 'Performance Optimizer',
  'clean-code': 'Clean Code / Refactor',
  docs: 'Add Comments/Docs'
};

const fallbackReview = (code, language, message) => ({
  score: 50,
  summary: message,
  issues: [
    {
      severity: 'warning',
      line: 1,
      title: 'AI review unavailable',
      explanation: 'The AI provider could not return a structured review right now.',
      suggestedFix: 'Try again shortly or reduce the input size.'
    }
  ],
  improvedCode: code,
  language
});

const parseJson = (text) => {
  try {
    return JSON.parse(text);
  } catch (error) {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) {
      throw error;
    }
    return JSON.parse(match[0]);
  }
};

const normalizeReview = (value, originalCode, language) => {
  const issues = Array.isArray(value.issues)
    ? value.issues.map((issue) => ({
        severity: ['critical', 'warning', 'info'].includes(issue.severity) ? issue.severity : 'info',
        line: Number(issue.line) > 0 ? Number(issue.line) : 1,
        title: String(issue.title || 'Review note').slice(0, 140),
        explanation: String(issue.explanation || 'No explanation provided.'),
        suggestedFix: String(issue.suggestedFix || issue.suggested_fix || 'No fix provided.')
      }))
    : [];

  return {
    score: Math.max(0, Math.min(100, Number(value.score ?? value.qualityScore ?? 50))),
    summary: String(value.summary || 'Review completed.'),
    issues,
    improvedCode: String(value.improvedCode || value.correctedCode || value.corrected_full_code || originalCode),
    language: String(value.language || language)
  };
};

const buildPrompt = ({ code, language, mode }) => `
You are an expert production code reviewer. Review the following ${language} code using mode: ${REVIEW_MODES[mode]}.

Return JSON only with this exact shape:
{
  "score": number from 0 to 100,
  "summary": "short plain-English summary",
  "language": "${language}",
  "issues": [
    {
      "severity": "critical | warning | info",
      "line": number,
      "title": "short title",
      "explanation": "why this matters",
      "suggestedFix": "specific fix"
    }
  ],
  "improvedCode": "complete corrected code"
}

Code:
\`\`\`${language}
${code}
\`\`\`
`;

<<<<<<< HEAD
const withTimeout = (promise, ms) =>
  Promise.race([
    promise,
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        clearTimeout(timer);
        reject(new AppError('AI provider timed out', 504, 'AI_TIMEOUT'));
      }, ms);
    })
  ]);
=======
const withTimeout = (promise, ms) => {
  let timer;
  return Promise.race([
    promise,
    new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new AppError('AI provider timed out', 504, 'AI_TIMEOUT')), ms);
    })
  ]).finally(() => clearTimeout(timer));
};
>>>>>>> secondcommit

const generateReview = async ({ code, language, mode }) => {
  let lastError;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const model = getGeminiModel();
      const result = await withTimeout(model.generateContent(buildPrompt({ code, language, mode })), 30000);
      const text = result.response.text();
      return normalizeReview(parseJson(text), code, language);
    } catch (error) {
      lastError = error;
      logger.warn({ err: error, attempt }, 'Gemini review attempt failed');
      if (String(error.message || '').toLowerCase().includes('quota')) {
        throw new AppError('Gemini quota exceeded. Please try again later.', 429, 'AI_QUOTA_EXCEEDED');
      }
    }
  }

  logger.error({ err: lastError }, 'Gemini returned malformed or unavailable output');
  return fallbackReview(code, language, 'AI review is temporarily unavailable. Your code was saved so you can retry.');
};

module.exports = { generateReview, REVIEW_MODES, fallbackReview, normalizeReview };
