import { reviewSchema } from '@reviewly/shared';

const validReview = {
  score: 88,
  summary: 'The implementation is sound with one defensive check needed.',
  language: 'typescript',
  issues: [{ severity: 'warning', line: 4, title: 'Nullable value', explanation: 'The lookup may return null.', suggestedFix: 'Guard the result before access.' }],
  improvedCode: 'if (!value) return;'
};

describe('review contract', () => {
  it('accepts a complete structured review', () => { expect(reviewSchema.parse(validReview)).toEqual(validReview); });
  it('rejects scores above 100', () => { expect(() => reviewSchema.parse({ ...validReview, score: 101 })).toThrow(); });
  it('rejects unsupported severities', () => { expect(() => reviewSchema.parse({ ...validReview, issues: [{ ...validReview.issues[0], severity: 'fatal' }] })).toThrow(); });
  it('requires positive source line numbers', () => { expect(() => reviewSchema.parse({ ...validReview, issues: [{ ...validReview.issues[0], line: 0 }] })).toThrow(); });
});
