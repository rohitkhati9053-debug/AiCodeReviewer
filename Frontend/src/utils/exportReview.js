import { jsPDF } from 'jspdf';

export const reviewToMarkdown = (review, originalCode) => {
  try {
    const issues = (review?.issues || [])
      .map(
        (issue) =>
          `- **${issue.severity.toUpperCase()}** line ${issue.line}: ${issue.title}\n  - ${issue.explanation}\n  - Fix: ${issue.suggestedFix}`
      )
      .join('\n');

    return `# AI Code Review

Score: ${review?.score ?? 0}/100

${review?.summary || ''}

## Issues
${issues || 'No issues found.'}

## Original Code
\`\`\`
${originalCode || ''}
\`\`\`

## Improved Code
\`\`\`
${review?.improvedCode || ''}
\`\`\`
`;
  } catch (error) {
    return '# AI Code Review\n\nExport failed.';
  }
};

export const downloadMarkdown = (review, originalCode) => {
  try {
    const blob = new Blob([reviewToMarkdown(review, originalCode)], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'ai-code-review.md';
    anchor.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    throw new Error('Markdown export failed');
  }
};

export const downloadPdf = (review, originalCode) => {
  try {
    const doc = new jsPDF();
    const text = reviewToMarkdown(review, originalCode);
    const lines = doc.splitTextToSize(text, 180);
    doc.text(lines, 15, 15);
    doc.save('ai-code-review.pdf');
  } catch (error) {
    throw new Error('PDF export failed');
  }
};
