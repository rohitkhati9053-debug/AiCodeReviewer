import api, { getErrorMessage } from './client';

export const chatApi = {
  async list({ search = '', page = 1 } = {}) {
    try {
      const { data } = await api.get('/chats', { params: { search, page, limit: 30 } });
      return data.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },
  async create(title) {
    try {
      const { data } = await api.post('/chats', { title });
      return data.data.chat;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },
  async rename(chatId, title) {
    try {
      const { data } = await api.patch(`/chats/${chatId}`, { title });
      return data.data.chat;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },
  async remove(chatId) {
    try {
      await api.delete(`/chats/${chatId}`);
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },
  async messages(chatId, page = 1) {
    try {
      const { data } = await api.get(`/chats/${chatId}/messages`, { params: { page, limit: 50 } });
      return data.data.messages;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }
};
