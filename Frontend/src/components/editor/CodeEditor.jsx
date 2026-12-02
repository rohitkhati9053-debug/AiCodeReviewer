import { useEffect } from 'react';
import Editor from 'react-simple-code-editor';
import prism from 'prismjs';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-csharp';
import 'prismjs/components/prism-go';
import 'prismjs/components/prism-sql';
import { Play, Square } from 'lucide-react';
import { detectLanguage, languageOptions } from '../../utils/language';
<<<<<<< HEAD
=======
import { LoadingSpinner } from '../ui/LoadingSpinner';
>>>>>>> secondcommit

const modeOptions = [
  ['general', 'General Review'],
  ['bug-finder', 'Bug Finder'],
  ['security', 'Security Audit'],
  ['performance', 'Performance Optimizer'],
  ['clean-code', 'Clean Code / Refactor'],
  ['docs', 'Add Comments/Docs']
];

export default function CodeEditor({ code, setCode, language, setLanguage, mode, setMode, onSubmit, loading, onCancel }) {
  useEffect(() => {
    try {
      const detected = detectLanguage(code);
      setLanguage((current) => (current === detected ? current : detected));
    } catch (error) {
      console.error(error);
    }
  }, [code, setLanguage]);

  const handleKeyDown = (event) => {
    try {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        onSubmit();
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <section className="panel editor-panel" aria-label="Code editor">
      <div className="panel-toolbar">
        <select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Language">
          {languageOptions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select value={mode} onChange={(event) => setMode(event.target.value)} aria-label="Review mode">
          {modeOptions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {loading ? (
          <button className="secondary-button" type="button" onClick={onCancel}>
<<<<<<< HEAD
            <Square size={16} /> Stop
=======
            <Square size={16} /> Stop review
>>>>>>> secondcommit
          </button>
        ) : (
          <button className="primary-button" type="button" onClick={onSubmit}>
            <Play size={16} /> Review
          </button>
        )}
      </div>
      <div className="editor-shell" onKeyDown={handleKeyDown}>
<<<<<<< HEAD
=======
        {loading ? <div className="editor-loading-overlay"><LoadingSpinner label="Reviewing your code" /></div> : null}
>>>>>>> secondcommit
        <Editor
          value={code}
          onValueChange={setCode}
          highlight={(value) => prism.highlight(value, prism.languages[language] || prism.languages.javascript, language)}
          padding={18}
          textareaId="code-editor"
<<<<<<< HEAD
          style={{ fontFamily: '"Fira Code", "SFMono-Regular", Consolas, monospace', fontSize: 14, minHeight: '100%' }}
=======
          style={{ fontFamily: '"SFMono-Regular", Consolas, "Liberation Mono", monospace', fontSize: 14, minHeight: '100%', lineHeight: 1.75 }}
>>>>>>> secondcommit
        />
      </div>
    </section>
  );
}
