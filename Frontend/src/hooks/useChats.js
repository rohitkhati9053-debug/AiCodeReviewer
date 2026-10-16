import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { chatApi } from '../services/chatApi';

const bucketFor = (dateValue) => {
  const date = new Date(dateValue);
  const today = new Date();
  const midnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diff = midnight - new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (diff === 0) return 'Today';
  if (diff === 86400000) return 'Yesterday';
  if (diff <= 7 * 86400000) return 'Previous 7 days';
  return 'Older';
};

export const useChats = () => {
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState({ totalReviews: 0, averageScore: 0, mostReviewedLanguage: 'None' });
  const [loading, setLoading] = useState(false);

  const loadChats = useCallback(async () => {
    try {
      setLoading(true);
      const data = await chatApi.list({ search });
      setChats(data.chats);
      setStats(data.stats);
      if (!activeChatId && data.chats[0]) {
        setActiveChatId(data.chats[0]._id);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }, [search, activeChatId]);

  const loadMessages = useCallback(async (chatId) => {
    try {
      if (!chatId) {
        setMessages([]);
        return;
      }
      const data = await chatApi.messages(chatId);
      setMessages(data);
    } catch (error) {
      toast.error(error.message);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadChats, 250);
    return () => clearTimeout(timer);
  }, [loadChats]);

  useEffect(() => {
    loadMessages(activeChatId);
  }, [activeChatId, loadMessages]);

  const createChat = useCallback(async () => {
    const temp = { _id: `temp-${Date.now()}`, title: 'New review chat', updatedAt: new Date().toISOString() };
    try {
      setChats((current) => [temp, ...current]);
      const chat = await chatApi.create('New review chat');
      setChats((current) => current.map((item) => (item._id === temp._id ? chat : item)));
      setActiveChatId(chat._id);
      setMessages([]);
      return chat;
    } catch (error) {
      setChats((current) => current.filter((item) => item._id !== temp._id));
      toast.error(error.message);
      return null;
    }
  }, []);

  const renameChat = useCallback(async (chatId, title) => {
    const snapshot = chats;
    try {
      setChats((current) => current.map((chat) => (chat._id === chatId ? { ...chat, title } : chat)));
      await chatApi.rename(chatId, title);
    } catch (error) {
      setChats(snapshot);
      toast.error(error.message);
    }
  }, [chats]);

  const deleteChat = useCallback(async (chatId) => {
    const snapshot = chats;
    try {
      setChats((current) => current.filter((chat) => chat._id !== chatId));
      if (activeChatId === chatId) {
        setActiveChatId(null);
        setMessages([]);
      }
      await chatApi.remove(chatId);
    } catch (error) {
      setChats(snapshot);
      toast.error(error.message);
    }
  }, [activeChatId, chats]);

  const groups = useMemo(() => {
    return chats.reduce((acc, chat) => {
      const bucket = bucketFor(chat.updatedAt);
      acc[bucket] = [...(acc[bucket] || []), chat];
      return acc;
    }, {});
  }, [chats]);

  return {
    chats,
    groups,
    messages,
    setMessages,
    activeChatId,
    setActiveChatId,
    search,
    setSearch,
    stats,
    loading,
    createChat,
    renameChat,
    deleteChat,
    loadChats,
    loadMessages
  };
};
