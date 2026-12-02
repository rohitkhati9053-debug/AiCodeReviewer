import { useState } from 'react';
import CodeEditor from '../components/editor/CodeEditor';
import MessageTimeline from '../components/chat/MessageTimeline';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';
import ReviewOutput from '../components/review/ReviewOutput';
import { useChats } from '../hooks/useChats';
import { useReview } from '../hooks/useReview';

const starterCode = `function calculateTotal(items) {
  let total = 0
  for (let i = 0; i < items.length; i++) {
    total += items[i].price
  }
  return total
}`;

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [code, setCode] = useState(starterCode);
  const [language, setLanguage] = useState('javascript');
  const [mode, setMode] = useState('general');
  const chats = useChats();
  const reviewState = useReview(chats);

  const handleSubmit = async () => {
    const result = await reviewState.submitReview({ code, language, mode });
    if (result?.chat?._id && !chats.activeChatId) {
      chats.setActiveChatId(result.chat._id);
    }
  };

  const selectReview = (message) => {
    reviewState.setReview(message.content);
    reviewState.setReviewId(null);
  };

  return (
    <main className="app-shell">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        groups={chats.groups}
        activeChatId={chats.activeChatId}
        setActiveChatId={chats.setActiveChatId}
        search={chats.search}
        setSearch={chats.setSearch}
        createChat={chats.createChat}
        renameChat={chats.renameChat}
        deleteChat={chats.deleteChat}
<<<<<<< HEAD
      />
      <section className="workspace">
=======
        loading={chats.loading}
      />
      <section className="workspace">
        {chats.loading ? <div className="app-busy-bar" aria-label="Refreshing chats"><i /></div> : null}
>>>>>>> secondcommit
        <Topbar onMenu={() => setSidebarOpen(true)} stats={chats.stats} />
        <MessageTimeline messages={chats.messages} onSelectReview={selectReview} />
        <div className="work-grid">
          <CodeEditor
            code={code}
            setCode={setCode}
            language={language}
            setLanguage={setLanguage}
            mode={mode}
            setMode={setMode}
            onSubmit={handleSubmit}
            loading={reviewState.loading}
            onCancel={reviewState.cancelReview}
          />
          <ReviewOutput
            review={reviewState.review}
            currentReviewId={reviewState.reviewId}
            originalCode={code}
            cacheState={reviewState.cacheState}
          />
        </div>
      </section>
    </main>
  );
}
