import { useState } from 'react';
import { LoaderCircle, MessageSquare, Pencil, Plus, Search, Sparkles, Trash2, X } from 'lucide-react';

export default function Sidebar({
  open,
  onClose,
  groups,
  activeChatId,
  setActiveChatId,
  search,
  setSearch,
  createChat,
  renameChat,
  deleteChat,
  loading
}) {
  const [busyAction, setBusyAction] = useState(null);

  const runBusy = async (key, action) => {
    try {
      setBusyAction(key);
      await action();
    } finally {
      setBusyAction(null);
    }
  };

  const askRename = async (chat) => {
    try {
      const title = window.prompt('Rename chat', chat.title);
      if (title?.trim()) {
        await runBusy(`rename-${chat._id}`, () => renameChat(chat._id, title.trim()));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const askDelete = async (chat) => {
    try {
      if (window.confirm(`Delete "${chat.title}"?`)) {
        await runBusy(`delete-${chat._id}`, () => deleteChat(chat._id));
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`} aria-label="Chat history">
      <div className="sidebar-header">
        <strong><span className="brand-icon"><Sparkles size={17} /></span><span>AI Code Reviewer</span></strong>
        <button className="icon-button mobile-only" type="button" onClick={onClose} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>
      <button className="primary-button" type="button" disabled={busyAction === 'create'} onClick={() => runBusy('create', createChat)}>
        {busyAction === 'create' ? <><LoaderCircle className="spin" size={18} /> Creating</> : <><Plus size={18} /> New Chat</>}
      </button>
      <label className="search-box">
        <Search size={16} />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search chats" />
      </label>
      <div className="chat-groups">
        {loading && !Object.values(groups).some((items) => items?.length) ? <div className="chat-list-loading"><LoaderCircle className="spin" size={18} /> Loading conversations</div> : null}
        {['Today', 'Yesterday', 'Previous 7 days', 'Older'].map((group) =>
          groups[group]?.length ? (
            <section key={group}>
              <p className="group-label">{group}</p>
              {groups[group].map((chat) => (
                <div className={`chat-row ${activeChatId === chat._id ? 'active' : ''}`} key={chat._id}>
                  <button type="button" onClick={() => setActiveChatId(chat._id)}>
                    <MessageSquare size={16} />
                    <span>{chat.title}</span>
                  </button>
                  <button className="icon-button" type="button" onClick={() => askRename(chat)} aria-label="Rename chat">
                    {busyAction === `rename-${chat._id}` ? <LoaderCircle className="spin" size={14} /> : <Pencil size={14} />}
                  </button>
                  <button className="icon-button danger" type="button" onClick={() => askDelete(chat)} aria-label="Delete chat">
                    {busyAction === `delete-${chat._id}` ? <LoaderCircle className="spin" size={14} /> : <Trash2 size={14} />}
                  </button>
                </div>
              ))}
            </section>
          ) : null
        )}
      </div>
    </aside>
  );
}
