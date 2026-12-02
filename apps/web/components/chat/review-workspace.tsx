'use client';

import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import { Bug, Check, ChevronDown, CircleStop, Code2, Copy, FileCode2, Gauge, Paperclip, Play, RotateCcw, Send, ShieldCheck, SlidersHorizontal, Sparkles, WandSparkles, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { Review, ReviewMode } from '@reviewly/shared';
import { api } from '@/lib/api';
import './review-workspace.css';

const Monaco = dynamic(() => import('@monaco-editor/react'), { ssr: false, loading: () => <div className="editor-loading">Loading editor…</div> });
const modes: { id: ReviewMode; label: string; icon: typeof Bug }[] = [
  { id: 'bug-finder', label: 'Bug finder', icon: Bug }, { id: 'security', label: 'Security audit', icon: ShieldCheck },
  { id: 'performance', label: 'Performance', icon: Gauge }, { id: 'refactor', label: 'Refactor', icon: WandSparkles },
  { id: 'explain', label: 'Explain code', icon: Code2 }
];
const suggestions = [
  { icon: '⚛', title: 'Review a React component', detail: 'Find rendering and state issues', code: `export function UserCard({ user }) {\n  const [name, setName] = useState(user.name)\n  return <input value={name} onChange={e => setName(e.target.value)} />\n}` },
  { icon: '⌁', title: 'Audit an Express route', detail: 'Check auth and input handling', code: `app.get('/users/:id', async (req, res) => {\n  const user = await db.query('SELECT * FROM users WHERE id=' + req.params.id)\n  res.json(user)\n})` },
  { icon: '▤', title: 'Optimize a SQL query', detail: 'Improve query performance', code: `SELECT * FROM orders o\nWHERE YEAR(o.created_at) = 2025\nORDER BY o.created_at DESC;` }
];

const demoReview: Review = { score: 84, language: 'typescript', summary: 'Solid structure overall. The main risks are an unchecked nullable value and a sequential async loop that will slow down with larger inputs.', issues: [
  { severity: 'critical', line: 8, title: 'Unchecked nullable response', explanation: 'The lookup can return null, causing the property access to throw at runtime.', suggestedFix: 'Guard the result and return a typed not-found response before accessing it.' },
  { severity: 'warning', line: 14, title: 'Sequential network requests', explanation: 'Awaiting inside the loop makes total latency grow linearly.', suggestedFix: 'Use Promise.all with a concurrency limit for independent requests.' }
], improvedCode: `const user = await repository.findById(id);\nif (!user) {\n  throw new NotFoundException('User not found');\n}\n\nconst results = await Promise.all(\n  tasks.map((task) => processTask(task))\n);` };

export function ReviewWorkspace({ conversation = false }: { conversation?: boolean }) {
  const [code, setCode] = useState(''); const [mode, setMode] = useState<ReviewMode>('general'); const [editor, setEditor] = useState(false); const [language, setLanguage] = useState('typescript');
  const [loading, setLoading] = useState(false); const [review, setReview] = useState<Review | null>(conversation ? demoReview : null); const abortRef = useRef<AbortController | null>(null);
  const activeMode = useMemo(() => modes.find((item) => item.id === mode)?.label ?? 'General review', [mode]);
  const submit = async () => { if (code.trim().length < 10) { toast.error('Paste at least 10 characters of code'); return; } setLoading(true); setReview(null); abortRef.current = new AbortController(); try { const result = await api<{ review: Review }>('/reviews', { method: 'POST', body: JSON.stringify({ code, mode, language }), signal: abortRef.current.signal }); setReview(result.review); } catch (error) { if ((error as Error).name !== 'AbortError') { setTimeout(() => setReview(demoReview), 550); toast.error('The API is unavailable, so a preview review is shown.'); } } finally { setLoading(false); } };
  const stop = () => { abortRef.current?.abort(); setLoading(false); toast.info('Review stopped'); };
  const chooseFile = (file?: File) => { if (!file) return; if (file.size > 200_000) { toast.error('Files must be smaller than 200 KB'); return; } const reader = new FileReader(); reader.onload = () => setCode(String(reader.result ?? '')); reader.onerror = () => toast.error('Could not read that file'); reader.readAsText(file); };

  return <main className={`review-workspace ${review || loading ? 'has-review' : ''}`}>
    <AnimatePresence mode="wait">
      {!review && !loading ? <motion.section className="empty-review" key="empty" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
        <div className="orb" aria-hidden="true"><span><Sparkles size={28} /></span></div>
        <p className="empty-kicker">AI-powered code intelligence</p><h1>Ready to review some code?</h1><p className="empty-copy">Paste your code, choose a focus, and get a clear review with actionable fixes in seconds.</p>
        <div className="mode-chips" role="group" aria-label="Review mode">{modes.map(({ id, label, icon: Icon }) => <button key={id} className={mode === id ? 'active' : ''} onClick={() => setMode(id)}><Icon size={15} />{label}</button>)}</div>
      </motion.section> : <motion.section className="conversation" key="conversation" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        {code && <div className="user-message"><div className="message-meta"><span>You</span><span>{language}</span></div><pre>{code}</pre></div>}
        {loading ? <ReviewSkeleton onStop={stop} /> : review && <ReviewCard review={review} original={code} onRegenerate={submit} />}
      </motion.section>}
    </AnimatePresence>
    <section className="composer-zone">
      <div className={`composer ${editor ? 'editor-mode' : ''}`}>
        <div className="composer-head"><button className="mode-select"><Sparkles size={15} />{activeMode}<ChevronDown size={14} /></button><button onClick={() => setEditor((v) => !v)}><Code2 size={15} />{editor ? 'Simple input' : 'Open editor'}</button></div>
        {editor ? <div className="monaco-wrap"><Monaco height="240px" language={language} value={code} onChange={(value) => setCode(value ?? '')} theme="vs-dark" options={{ minimap: { enabled: false }, fontSize: 14, lineNumbersMinChars: 3, padding: { top: 14 }, scrollBeyondLastLine: false }} /></div> : <textarea value={code} onChange={(event) => setCode(event.target.value)} onKeyDown={(event) => { if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') void submit(); }} placeholder="Paste your code here, or describe what you want reviewed…" aria-label="Code to review" />}
        <div className="composer-actions"><div><label className="attach-button"><Paperclip size={17} /><span>Attach file</span><input type="file" accept=".js,.jsx,.ts,.tsx,.py,.java,.go,.rs,.sql,.css,.html,.json" onChange={(event) => chooseFile(event.target.files?.[0])} /></label><select aria-label="Language" value={language} onChange={(event) => setLanguage(event.target.value)}><option value="typescript">TypeScript</option><option value="javascript">JavaScript</option><option value="python">Python</option><option value="java">Java</option><option value="go">Go</option><option value="sql">SQL</option></select><button aria-label="Review settings"><SlidersHorizontal size={17} /><span>Settings</span></button></div>{loading ? <button className="send-button stop" onClick={stop} aria-label="Stop review"><CircleStop size={20} /></button> : <button className="send-button" onClick={() => void submit()} aria-label="Send for review"><Send size={19} /></button>}</div>
      </div>
      {!review && !loading && <div className="suggestions">{suggestions.map((item) => <button key={item.title} onClick={() => setCode(item.code)}><span className="suggestion-icon">{item.icon}</span><span><strong>{item.title}</strong><small>{item.detail}</small></span><Play size={14} /></button>)}</div>}
      <p className="composer-note">Reviewly can make mistakes. Verify important suggestions before applying them. <kbd>⌘</kbd> + <kbd>Enter</kbd> to send</p>
    </section>
  </main>;
}

function ReviewSkeleton({ onStop }: { onStop: () => void }) { return <div className="assistant-message"><div className="assistant-avatar"><Sparkles size={17} /></div><div className="review-card loading-card"><div className="streaming-label"><i />Reviewing your code…</div><div className="skeleton-line wide" /><div className="skeleton-line" /><div className="skeleton-block" /><button className="button" onClick={onStop}><X size={15} />Stop generating</button></div></div>; }
function ReviewCard({ review, original, onRegenerate }: { review: Review; original: string; onRegenerate: () => void }) { const [copied, setCopied] = useState(false); const copy = async () => { try { await navigator.clipboard.writeText(review.improvedCode); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { toast.error('Copy failed'); } }; return <div className="assistant-message"><div className="assistant-avatar"><Sparkles size={17} /></div><article className="review-card"><header className="review-summary"><div className="score-ring" style={{ '--score': `${review.score * 3.6}deg` } as React.CSSProperties}><span><b>{review.score}</b><small>/100</small></span></div><div><p>Review complete</p><h2>{review.score >= 85 ? 'Looking strong' : review.score >= 70 ? 'Good foundation' : 'Needs attention'}</h2><p>{review.summary}</p></div></header><div className="finding-list">{review.issues.map((issue, index) => <section className={`finding ${issue.severity}`} key={`${issue.line}-${index}`}><div className="finding-top"><span>{issue.severity}</span><small>Line {issue.line}</small></div><h3>{issue.title}</h3><p>{issue.explanation}</p><div className="suggested-fix"><b>Suggested fix</b><span>{issue.suggestedFix}</span></div></section>)}</div><section className="diff-card"><div className="diff-head"><div><FileCode2 size={17} /><b>Suggested improvement</b></div><button onClick={copy}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Copied' : 'Copy'}</button></div><div className="diff-grid"><pre className="removed">{original || '// Original code'}</pre><pre className="added">{review.improvedCode}</pre></div></section><footer className="review-footer"><button onClick={onRegenerate}><RotateCcw size={15} />Regenerate</button><button onClick={() => toast.success('Improved code applied to the editor')}><Check size={15} />Apply fix</button></footer></article></div>; }
