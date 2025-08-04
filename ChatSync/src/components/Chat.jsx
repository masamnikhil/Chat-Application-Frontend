import React, { useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import AddFriend from './AddFriend.jsx';
import { GrSend } from "react-icons/gr";
import { SiImessage } from "react-icons/si";
import '../App.css'
import { useNavigate } from 'react-router-dom';


const Chat = () => {
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [senderId, setSenderId] = useState('');
  const [isReady, setIsReady] = useState(false);
  const [selectedSender, setSelectedSender] = useState(null);
  const inputRef = useRef(null);
  const stompClientRef = useRef(null);
  const [newUser, setNewuser] = useState(false);
  const [manualReceivers, setManualReceivers] = useState([]);
  
  const navigate = useNavigate();

  const connect = () => {
    const socket = new SockJS(`http://localhost:8080/ws-chatsync?userId=${senderId}`);
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
     // debug: str => console.log(str),
      onConnect: () => {
        //console.log('Connected');
        setConnected(true);
        client.subscribe('/user/queue/messages', (message) => {
          const msg = JSON.parse(message.body);
          setMessages(prev => [...prev, msg]);
        });
      },
      onStompError: (frame) => {
         alert("Chat server down")
      },
    });

    client.activate();
    stompClientRef.current = client;
  };

  const sendMessage = () => {
    if (!selectedSender || !input) return;

    const message = {
      senderId,
      receiverId: selectedSender,
      content: input,
    };

    if (stompClientRef.current && connected) {
      stompClientRef.current.publish({
        destination: '/app/send',
        body: JSON.stringify(message),
      });

      setMessages(prev => [...prev, message]);
      setInput('');
      inputRef.current?.focus();
    } else {
      console.error('STOMP client is not connected');
    }
  };

  useEffect(() => {
    setSenderId(localStorage.getItem("username"))
    setIsReady(true);
  }, [])

  useEffect(() => {
    if (isReady) connect();

    return () => {
      if (stompClientRef.current?.connected) {
        stompClientRef.current.deactivate();
      }
    };
  }, [isReady]);

  

  const renderMessage = (msg, i) => {
    const isSender = msg.senderId === senderId;
    const time = new Date(msg.timestamp || Date.now()).toLocaleTimeString();

    return (
      <div key={i} className={`message-row ${isSender ? 'sender' : 'receiver'}`}>
        <div className="message-bubble">
          <strong>{isSender ? 'You' : msg.senderId}</strong>: {msg.content}
          <div className="timestamp">{time}</div>
        </div>
      </div>
    );
  };

  const messageSenders = messages.map(msg => msg.senderId).filter(id => id !== senderId);
  const uniqueManualReceivers = manualReceivers.filter(id => !messageSenders.includes(id));
  const senderList = Array.from(new Set([...messageSenders, ...uniqueManualReceivers]));

  const filteredMessages = messages.filter(
    msg =>
      (msg.senderId === selectedSender && msg.receiverId === senderId) ||
      (msg.senderId === senderId && msg.receiverId === selectedSender)
  );

  const handleFriendsList = (newReceiver) => {
    if (!manualReceivers.includes(newReceiver) && newReceiver !== senderId) {
      setManualReceivers(prev => [...prev, newReceiver]);
    }
  }

  const handleAddFriend = () => {
    setNewuser(prev => !prev);
  }

  return (
    <div className="chat-container">
      <div className={`sidebar ${newUser ? 'no-scroll' : ''}`}>
        <div className="sidebar-header">
          <h3>TalkEasy</h3>
          <button onClick={handleAddFriend}>{!newUser ? "Add Friend" : "Back"}</button>
        </div>
        {newUser ? (
          <AddFriend onAdd={handleFriendsList} setUser = {setNewuser}/>
        ) : (
          <>
            <h4 className="chat-heading">Chats</h4>
            {senderList.length === 0 ? (
              <p className='no-user'>No chats yet. Add a friend and say hello!</p>
            ) : (
              senderList.map(id => (
                <div
                  key={id}
                  className={`chat-user ${selectedSender === id ? 'active' : ''}`}
                  onClick={() => setSelectedSender(id)}
                >
                  {id}
                </div>
              ))
            )}
          </>
        )}
      </div>

      {selectedSender === null ? (
        <div className="no-chat">
          <SiImessage className='logo'/> <br/>
          Your messages will appear here, <br/> once you select a chat.
        </div>
      ) : (
        <div className="chat-panel">
          <div className="messages-section">
            <h4>Chat with: <span>{selectedSender}</span></h4>
            {filteredMessages.map(renderMessage)}
          </div>
          <div className="message-input">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Type your message..."
              disabled={!selectedSender}
            />
            <button onClick={sendMessage} disabled={!selectedSender}>
              <GrSend />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;

