import api, { getErrorMessage } from './client';

export const reviewApi = {
  async review(payload) {
    try {
      const { data, headers } = await api.post('/reviews', payload, { timeout: 60000 });
      return { ...data.data, cache: headers['x-cache'] || 'MISS' };
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },
  async streamReview(payload, onEvent, signal) {
    try {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';
      const response = await fetch(`${baseUrl}/reviews/stream`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal
      });

      if (!response.ok || !response.body) {
        throw new Error('Streaming review failed');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';
        events.forEach((eventBlock) => {
          const event = eventBlock.match(/^event: (.+)$/m)?.[1] || 'message';
          const data = eventBlock.match(/^data: (.+)$/m)?.[1];
          if (data) {
            onEvent(event, JSON.parse(data));
          }
        });
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Review cancelled');
      }
      throw new Error(getErrorMessage(error));
    }
  },
  async share(reviewId) {
    try {
      const { data } = await api.post(`/reviews/${reviewId}/share`);
      return data.data.shareId;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },
  async revoke(reviewId) {
    try {
      await api.delete(`/reviews/${reviewId}/share`);
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }
};
