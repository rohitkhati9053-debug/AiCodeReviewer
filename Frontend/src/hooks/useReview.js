import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { reviewApi } from '../services/reviewApi';

export const useReview = ({ activeChatId, loadChats, loadMessages }) => {
  const [review, setReview] = useState(null);
  const [reviewId, setReviewId] = useState(null);
  const [cacheState, setCacheState] = useState(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(null);

  const submitReview = async ({ code, language, mode }) => {
    try {
      if (!code.trim()) {
        toast.error('Paste code before requesting a review');
        return null;
      }
      setLoading(true);
      setReview(null);
      setCacheState(null);
      abortRef.current = new AbortController();

      let completed = null;
      await reviewApi.streamReview(
        { chatId: activeChatId, code, language, mode },
        (event, payload) => {
          if (event === 'status') {
            setReview({ pending: true, summary: payload.message, issues: [] });
          }
          if (event === 'complete') {
            completed = payload;
            setReview(payload.result);
            setReviewId(payload.review?._id || null);
            setCacheState(payload.cache);
          }
          if (event === 'error') {
            throw new Error(payload.message);
          }
        },
        abortRef.current.signal
      );

      await loadChats();
      if (completed?.chat?._id) {
        await loadMessages(completed.chat._id);
      }
      return completed;
    } catch (error) {
      toast.error(error.message);
      return null;
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const cancelReview = () => {
    try {
      abortRef.current?.abort();
    } catch (error) {
      toast.error('Could not cancel the review');
    }
  };

  return { review, setReview, reviewId, setReviewId, cacheState, loading, submitReview, cancelReview };
};
