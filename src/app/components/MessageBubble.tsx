import { Message } from "../types/message"


interface Props {
  message: Message;
  isMine: boolean;
}

export default function MessageBubble({ message, isMine }: Props) {

  const time = message.createdAt?.toDate?.().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <div className={`message-row ${isMine ? "user" : "ai"}`}>

      {!isMine && (
        <div className="avatar">💜</div>
      )}

      <div className={`bubble ${isMine ? "user" : "ai"}`}>
        {message.text}

        <div className="meta">
          <span>{time}</span>
          {isMine && (
            <span className={`check ${message.read ? "read" : ""}`}>
              ✔✔
            </span>
          )}
        </div>
      </div>

      {isMine && (
        <div className="avatar">🙂</div>
      )}

    </div>
  );
}
