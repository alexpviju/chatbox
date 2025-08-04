import React, { useRef, useState, useEffect } from 'react';
import { Button, Form, Dropdown } from 'react-bootstrap';

const ChatWindow = ({ user, onBack, onSendMessage }) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { type: 'received', text: 'Hello! How can I help you today?' },
    { type: 'sent', text: 'I just wanted to ask about...' },
  ]);
  const [showOptions, setShowOptions] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [selectedMessageIndex, setSelectedMessageIndex] = useState(null);
  const [showMessageOptions, setShowMessageOptions] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioChunks, setAudioChunks] = useState([]);

  const videoRef = useRef();
  const imageInputRef = useRef();
  const documentInputRef = useRef();
  const contactInputRef = useRef();
  const messageOptionRef = useRef();
  const attachmentRef = useRef();

  // Click outside to close message options or attachment options
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        showMessageOptions &&
        messageOptionRef.current &&
        !messageOptionRef.current.contains(e.target)
      ) {
        setShowMessageOptions(false);
      }

      if (
        showOptions &&
        attachmentRef.current &&
        !attachmentRef.current.contains(e.target)
      ) {
        setShowOptions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMessageOptions, showOptions]);

  const handleSend = () => {
    if (!message.trim()) return;
    const newMsg = { type: 'sent', text: message };
    setMessages((prev) => [...prev, newMsg]);
    setMessage('');
    setShowOptions(false);
    setShowMessageOptions(false);
    setSelectedMessageIndex(null);
    onSendMessage?.(user.id, message);
  };

  const handleFileSelected = (e, label) => {
    const file = e.target.files[0];
    if (file) {
      const fileMessage = `${label}: ${file.name}`;
      setMessages((prev) => [...prev, { type: 'sent', text: fileMessage }]);
      onSendMessage?.(user.id, fileMessage);
    }
    setShowOptions(false);
  };

  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoRef.current.srcObject = stream;
      videoRef.current.play();
      setShowCamera(true);
    } catch (err) {
      alert('Camera permission denied or not available.');
    }
  };

  const closeCamera = () => {
    const stream = videoRef.current?.srcObject;
    if (stream) stream.getTracks().forEach((track) => track.stop());
    setShowCamera(false);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: 'audio/mp3' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setMessages((prev) => [
          ...prev,
          { type: 'sent', text: <audio controls src={audioUrl} /> },
        ]);
      };

      recorder.start();
      setAudioChunks([]);
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch {
      alert('Microphone permission denied or unavailable.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const deleteMessage = (index) => {
    setMessages((prev) => prev.filter((_, i) => i !== index));
    setShowMessageOptions(false);
    setSelectedMessageIndex(null);
  };

  return (
    <div
      className="chat-window-container w-96 h-720 bg-white shadow rounded d-flex flex-column position-relative"
      style={{ width: '400px', height: '600px' }}
    >
      {/* Top Bar */}
      <div className="d-flex align-items-center justify-content-between p-3 border-bottom">
        <div className="d-flex align-items-center">
          <img src={user.profilePic} alt={user.name} className="rounded-circle me-2" width="40" height="40" />
          <div>
            <h6 className="mb-0">{user.name}</h6>
            <small className="text-muted">{user.status || 'Active now'}</small>
          </div>
        </div>
        <div className="d-flex align-items-center gap-2">
          <Dropdown>
            <Dropdown.Toggle as={Button} variant="light">
              <i className="bi bi-three-dots-vertical"></i>
            </Dropdown.Toggle>
            <Dropdown.Menu align="end">
              <Dropdown.Item onClick={() => setMessages([])}>Clear Chat</Dropdown.Item>
              <Dropdown.Item onClick={() => alert('Block contact logic here')}>Block Contact</Dropdown.Item>
              <Dropdown.Item onClick={() => alert('View profile logic here')}>View Profile</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
          <Button variant="light" onClick={onBack}>
            <i className="bi bi-x-lg"></i>
          </Button>
        </div>
      </div>

      {/* Attachment Popup */}
      {showOptions && (
        <div
          ref={attachmentRef}
          className="position-absolute bg-white border rounded shadow p-2"
          style={{ bottom: '70px', left: '10px', zIndex: 20, width: '240px' }}
        >
          <div className="d-flex flex-wrap gap-3 justify-content-between">
            <div className="text-center" style={{ cursor: 'pointer' }} onClick={() => imageInputRef.current.click()}>
              <i className="bi bi-image fs-4" style={{ color: '#FF0066' }}></i>
              <div className="small">Gallery</div>
            </div>
            <div className="text-center" style={{ cursor: 'pointer' }} onClick={() => documentInputRef.current.click()}>
              <i className="bi bi-file-earmark-bar-graph-fill fs-4" style={{ color: '#A200FF' }}></i>
              <div className="small">Document</div>
            </div>
            <div className="text-center" style={{ cursor: 'pointer' }} onClick={() => contactInputRef.current.click()}>
              <i className="bi bi-person fs-4" style={{ color: '#02E341' }}></i>
              <div className="small">Contact</div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden Inputs */}
      <input type="file" accept="image/*" ref={imageInputRef} style={{ display: 'none' }} onChange={(e) => handleFileSelected(e, 'Image')} />
      <input type="file" ref={documentInputRef} style={{ display: 'none' }} onChange={(e) => handleFileSelected(e, 'Document')} />
      <input type="file" accept=".vcf" ref={contactInputRef} style={{ display: 'none' }} onChange={(e) => handleFileSelected(e, 'Contact')} />

      {/* Chat Messages */}
      <div className="flex-grow-1 p-3 overflow-auto">
        {messages.map((msg, index) => (
          <div key={index} className={`mb-2 ${msg.type === 'sent' ? 'text-end' : 'text-start'}`}>
            <div
              className={`p-2 rounded w-75 ${msg.type === 'sent' ? 'bg-light ms-auto' : 'bg-primary text-white'}`}
              onClick={() => {
                setSelectedMessageIndex(index);
                setShowMessageOptions(true);
              }}
              style={{ position: 'relative', cursor: 'pointer' }}
            >
              {msg.text}
              {showMessageOptions && selectedMessageIndex === index && (
                <div
                  ref={messageOptionRef}
                  className="position-absolute bg-white border shadow rounded p-2"
                  style={{ top: '100%', right: 0, zIndex: 50 }}
                >
                  <div className="small" style={{ cursor: 'pointer' }} onClick={() => deleteMessage(index)}>
                    Delete for Me
                  </div>
                  <div className="small text-danger" style={{ cursor: 'pointer' }} onClick={() => deleteMessage(index)}>
                    Delete for Everyone
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Camera Preview */}
      {showCamera && (
        <div className="position-absolute bg-dark bg-opacity-75 w-100 h-100 d-flex justify-content-center align-items-center" style={{ zIndex: 30 }}>
          <div className="position-relative">
            <video ref={videoRef} width="300" height="200" className="border rounded" />
            <Button variant="danger" className="position-absolute top-0 end-0 m-2" onClick={closeCamera}>
              <i className="bi bi-x-lg"></i>
            </Button>
          </div>
        </div>
      )}

      {/* Message Input */}
      <div className="p-2 border-top">
        <Form className="d-flex align-items-center gap-2" onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}>
          <Button variant="light" onClick={() => setShowOptions(!showOptions)}>
            <i className="bi bi-plus-lg"></i>
          </Button>
          <Form.Control
            type="text"
            placeholder="Type a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <Button variant="light" onClick={openCamera}>
            <i className="bi bi-camera-fill"></i>
          </Button>
          <Button variant="light" onClick={isRecording ? stopRecording : startRecording}>
            <i className={`bi ${isRecording ? 'bi-stop-fill text-danger' : 'bi-mic-fill'}`}></i>
          </Button>
          <Button variant="light" onClick={handleSend} disabled={!message.trim()}>
            <i className="bi bi-send-fill text-primary"></i>
          </Button>
        </Form>
      </div>
    </div>
  );
};

export default ChatWindow;
