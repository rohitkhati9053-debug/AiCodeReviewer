import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/client';
import ReviewOutput from '../components/review/ReviewOutput';

export default function SharedReview() {
  const { shareId } = useParams();
  const [review, setReview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/public/reviews/${shareId}`);
        const saved = data.data.review;
        setReview({
          score: saved.score,
          summary: saved.summary,
          issues: saved.issues,
          improvedCode: saved.improvedCode
        });
      } catch (loadError) {
        setError(loadError.response?.data?.message || 'Shared review not found');
      }
    };
    load();
  }, [shareId]);

  if (error) {
    return <main className="center-screen">{error}</main>;
  }

  return (
    <main className="shared-shell">
      <ReviewOutput review={review} originalCode="" currentReviewId={null} cacheState={null} />
    </main>
  );
}
