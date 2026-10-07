import api, { getErrorMessage } from './client';

export const authApi = {
  async signup(payload) {
    try {
      const { data } = await api.post('/auth/signup', payload);
      return data.data.user;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },
  async login(payload) {
    try {
      const { data } = await api.post('/auth/login', payload);
      return data.data.user;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },
  async me() {
    try {
      const { data } = await api.get('/auth/me');
      return data.data.user;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },
  async logout() {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }
};
