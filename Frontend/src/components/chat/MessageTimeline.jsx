export default function MessageTimeline({ messages, onSelectReview }) {
  if (!messages.length) {
    return null;
  }

  return (
    <section className="timeline" aria-label="Chat messages">
      {messages.map((message) => (
        <button
          key={message._id}
          className={`timeline-item ${message.role}`}
          type="button"
          onClick={() => message.role === 'assistant' && onSelectReview(message)}
        >
          <span>{message.role === 'user' ? 'Submission' : 'AI review'}</span>
          <p>
            {message.role === 'user'
              ? `${message.content.language} / ${message.content.mode}`
              : `${message.content.score}/100 - ${message.content.summary}`}
          </p>
        </button>
      ))}
    </section>
  );
}
