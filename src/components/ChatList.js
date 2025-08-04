import React from 'react';

const ChatList = ({ onClose, onSelect, chatData }) => {
  return (
    <div
      className="chat-list-container p-5 bg-white shadow rounded"
      style={{ height: '600px', width: '400px' }}
    >
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <button className="btn btn-sm btn-outline-secondary" onClick={onClose}>
          <i className="bi bi-arrow-left"></i>
        </button>
        <h5 className="mb-0">Messages</h5>
        <span style={{ width: '30px' }} />
      </div>

      {/* Scrollable Chat List */}
      <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
        {chatData.map((chat) => (
          <div
            key={chat.id}
            className="d-flex align-items-center justify-content-between mb-4"
            style={{ cursor: 'pointer' }}
            onClick={() => onSelect(chat)}
          >
            <div className="d-flex align-items-center">
              <img
                src={chat.profilePic}
                alt={chat.name}
                className="rounded-circle me-2"
                width="40"
                height="40"
              />
              <div>
                <div className="fw-bold d-flex align-items-center">
                  {chat.name}
                  {chat.isActive && (
                    <span className="ms-2 badge bg-success">Online</span>
                  )}
                </div>
                <div className="text-muted small">{chat.lastMessage}</div>
              </div>
            </div>
            <div className="text-end">
              <div className="small text-muted">{chat.time}</div>
              {chat.unread > 0 && (
                <span className="badge bg-primary rounded-pill">
                  {chat.unread}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChatList;
