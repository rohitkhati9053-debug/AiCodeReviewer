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
      const url = `${baseUrl.replace(/\/+$/, '')}/reviews/stream`;
      const request = () =>
        fetch(url, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal
        });

      let response = await request();
      if (response.status === 401) {
        try {
          await api.post('/auth/refresh');
          response = await request();
        } catch (error) {
          if (error.response?.status === 401) {
            throw new Error('Your session expired. Please log in again before requesting a review.');
          }
          throw new Error(getErrorMessage(error));
        }
      }

      if (!response.ok) {
        const body = await response.text();
        let apiError;
        try {
          apiError = JSON.parse(body);
        } catch {
          apiError = null;
        }
        const status = `${response.status}${response.statusText ? ` ${response.statusText}` : ''}`;
        const code = apiError?.code ? `, ${apiError.code}` : '';
        throw new Error(apiError?.message || `Review request failed (${status}${code}).`);
      }

      if (!response.body) {
        throw new Error('The review API returned an empty response. Check the backend logs and try again.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      const dispatchEvents = (text) => {
        const events = text.split(/\r?\n\r?\n/);
        buffer = events.pop() || '';
        events.forEach((eventBlock) => {
          const event = eventBlock.match(/^event: (.+)$/m)?.[1] || 'message';
          const data = eventBlock.match(/^data: (.+)$/m)?.[1];
          if (data) {
            onEvent(event, JSON.parse(data));
          }
        });
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          buffer += decoder.decode();
          if (buffer.trim()) {
            dispatchEvents(`${buffer}\n\n`);
          }
          break;
        }
        buffer += decoder.decode(value, { stream: true });
        dispatchEvents(buffer);
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Review cancelled');
      }
      if (error instanceof TypeError) {
        throw new Error(
          'Cannot reach the review API. Check that the backend is running and allows requests from this frontend origin.'
        );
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
