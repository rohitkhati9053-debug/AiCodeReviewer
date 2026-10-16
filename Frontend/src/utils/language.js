const signatures = [
  ['javascript', /\b(function|const|let|=>|console\.log)\b/],
  ['typescript', /\b(interface|type\s+\w+\s*=|:\s*(string|number|boolean))\b/],
  ['python', /\b(def|import|from|print\(|self)\b/],
  ['java', /\b(public\s+class|private\s+|System\.out)\b/],
  ['csharp', /\b(namespace|using System|public class|Console\.WriteLine)\b/],
  ['go', /\b(package main|func\s+\w+|fmt\.)\b/],
  ['sql', /\b(SELECT|INSERT|UPDATE|DELETE|FROM|WHERE)\b/i]
];

export const detectLanguage = (code) => {
  try {
    return signatures.find(([, pattern]) => pattern.test(code))?.[0] || 'javascript';
  } catch (error) {
    return 'javascript';
  }
};

export const languageOptions = ['javascript', 'typescript', 'python', 'java', 'csharp', 'go', 'sql', 'html', 'css'];
