import { Copy, Download, FileText, Link as LinkIcon, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import { reviewApi } from '../../services/reviewApi';
import { downloadMarkdown, downloadPdf } from '../../utils/exportReview';
<<<<<<< HEAD
=======
import { LoadingSpinner } from '../ui/LoadingSpinner';
>>>>>>> secondcommit

const severityClass = {
  critical: 'critical',
  warning: 'warning',
  info: 'info'
};

export default function ReviewOutput({ review, currentReviewId, originalCode, cacheState }) {
  const copyFixedCode = async () => {
    try {
      await navigator.clipboard.writeText(review?.improvedCode || '');
      toast.success('Fixed code copied');
    } catch (error) {
      toast.error('Copy failed');
    }
  };

  const share = async () => {
    try {
      if (!currentReviewId) {
        toast.error('Save a review before sharing');
        return;
      }
      const shareId = await reviewApi.share(currentReviewId);
      const url = `${window.location.origin}/share/${shareId}`;
      await navigator.clipboard.writeText(url);
      toast.success('Public link copied');
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (!review) {
    return (
      <section className="panel review-panel empty-state">
        <ShieldAlert size={32} />
        <h2>Ready for a review</h2>
        <p>Paste code, choose a mode, and run the reviewer.</p>
      </section>
    );
  }

  if (review.pending) {
    return (
      <section className="panel review-panel">
<<<<<<< HEAD
=======
        <div className="review-loading-copy"><LoadingSpinner size={20} label={review.summary || 'Analysing code'} /></div>
>>>>>>> secondcommit
        <div className="skeleton large" />
        <div className="skeleton" />
        <div className="skeleton short" />
      </section>
    );
  }

  return (
    <section className="panel review-panel" aria-label="Review output">
      <div className="review-header">
        <div>
          <p className="eyebrow">{cacheState ? `Cache ${cacheState}` : 'Structured review'}</p>
          <h2>{review.score}/100</h2>
        </div>
        <div className="review-actions">
          <button className="icon-button" type="button" onClick={copyFixedCode} aria-label="Copy fixed code">
            <Copy size={18} />
          </button>
          <button className="icon-button" type="button" onClick={() => downloadMarkdown(review, originalCode)} aria-label="Export Markdown">
            <FileText size={18} />
          </button>
          <button className="icon-button" type="button" onClick={() => downloadPdf(review, originalCode)} aria-label="Export PDF">
            <Download size={18} />
          </button>
          <button className="icon-button" type="button" onClick={share} aria-label="Share review">
            <LinkIcon size={18} />
          </button>
        </div>
      </div>
      <p className="summary">{review.summary}</p>
      <div className="issues">
        {(review.issues || []).map((issue, index) => (
          <article className={`issue ${severityClass[issue.severity]}`} key={`${issue.title}-${index}`}>
            <span>{issue.severity}</span>
            <strong>Line {issue.line}: {issue.title}</strong>
            <p>{issue.explanation}</p>
            <small>{issue.suggestedFix}</small>
          </article>
        ))}
      </div>
      <div className="diff-grid">
        <div>
          <h3>Original</h3>
          <pre>{originalCode}</pre>
        </div>
        <div>
          <h3>Improved</h3>
          <pre>{review.improvedCode}</pre>
        </div>
      </div>
    </section>
  );
}
