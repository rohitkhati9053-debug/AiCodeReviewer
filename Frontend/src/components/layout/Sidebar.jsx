import { MessageSquare, Pencil, Plus, Search, Trash2, X } from 'lucide-react';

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
  deleteChat
}) {
  const askRename = async (chat) => {
    try {
      const title = window.prompt('Rename chat', chat.title);
      if (title?.trim()) {
        await renameChat(chat._id, title.trim());
      }
    } catch (error) {
      console.error(error);
    }
  };

  const askDelete = async (chat) => {
    try {
      if (window.confirm(`Delete "${chat.title}"?`)) {
        await deleteChat(chat._id);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`} aria-label="Chat history">
      <div className="sidebar-header">
        <strong>AI Code Reviewer</strong>
        <button className="icon-button mobile-only" type="button" onClick={onClose} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>
      <button className="primary-button" type="button" onClick={createChat}>
        <Plus size={18} /> New Chat
      </button>
      <label className="search-box">
        <Search size={16} />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search chats" />
      </label>
      <div className="chat-groups">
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
                    <Pencil size={14} />
                  </button>
                  <button className="icon-button danger" type="button" onClick={() => askDelete(chat)} aria-label="Delete chat">
                    <Trash2 size={14} />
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
