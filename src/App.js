import React, { useState } from 'react';
import ChatList from './components/ChatList';
import ChatWindow from './components/ChatWindow';

const initialChatData = [
  {
    id: 1,
    name: 'Alice',
    profilePic:
      'https://cdn.prod.website-files.com/6600e1eab90de089c2d9c9cd/662c092880a6d18c31995dfd_66236531e8288ee0657ae7a7_Business%2520Professional.webp',
    isActive: true,
    lastMessage: 'Hey, how are you?',
    time: '9:45 AM',
    unread: 2,
  },
  {
    id: 2,
    name: 'Bob',
    profilePic:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkbm0ZgdzNpZOWj67t0dZB2U3HoxPGwJQvUA&s',
    isActive: false,
    lastMessage: 'See you soon!',
    time: '8:15 AM',
    unread: 0,
  },
  {
    id: 3,
    name: 'Charlie',
    profilePic:
      'https://www.profilebakery.com/wp-content/uploads/2023/04/Profile-Image-AI.jpg',
    isActive: true,
    lastMessage: 'Let’s catch up later.',
    time: 'Yesterday',
    unread: 5,
  },
];

const App = () => {
  const [chatData, setChatData] = useState(initialChatData);
  const [showChatList, setShowChatList] = useState(false);
  const [selectedChat, setSelectedChat] = useState(null);

  const handleChatIconClick = () => {
    setShowChatList(!showChatList);
    setSelectedChat(null);
  };

  const handleChatSelect = (user) => {
    setSelectedChat(user);
  };

  const handleClose = () => {
    setShowChatList(false);
    setSelectedChat(null);
  };

  const updateLastMessage = (userId, message) => {
    setChatData((prev) =>
      prev.map((chat) =>
        chat.id === userId
          ? { ...chat, lastMessage: message, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
          : chat
      )
    );
  };

  return (
    <div className="container-fluid vh-100 bg-light position-relative">
      <button className="btn btn-light position-absolute top-0 end-0 m-3" onClick={handleChatIconClick} title="message">
        <i className="bi bi-chat-left-text-fill fs-4 text-primary"></i>
      </button>

      {showChatList && !selectedChat && (
        <div className="position-absolute end-0 top-0 mt-5 me-3" style={{ zIndex: 10 }}>
          <ChatList
            onSelect={handleChatSelect}
            onClose={handleClose}
            chatData={chatData}
          />
        </div>
      )}

      {selectedChat && (
        <div className="position-absolute end-0 top-0 mt-5 me-3" style={{ zIndex: 10 }}>
          <ChatWindow
            user={selectedChat}
            onBack={() => setSelectedChat(null)}
            onSendMessage={updateLastMessage}
          />
        </div>
      )}
    </div>
  );
};

export default App;
