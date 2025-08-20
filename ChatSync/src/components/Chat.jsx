import React, { useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import AddFriend from './AddFriend.jsx';
import { GrSend } from "react-icons/gr";
import { SiImessage } from "react-icons/si";
import '../App.css'
import { useNavigate } from 'react-router-dom';
import api from '../api.js';
import {toast} from 'react-toastify'
import { MdPersonAddAlt1 } from "react-icons/md";
import { TiGroup } from "react-icons/ti";


const Chat = () => {
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [senderId, setSenderId] = useState('');
  const [isReady, setIsReady] = useState(false);
  const [selectedReceiver, setSelectedReceiver] = useState(null);
  const inputRef = useRef(null);
  const stompClientRef = useRef(null);
  const [newUser, setNewuser] = useState(false);
  const [friends, setFriends] = useState([]);
  

  const connect = () => {
    const socket = new SockJS("http://localhost:8080/ws-chatsync");
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
     // debug: str => console.log(str),
     connectHeaders: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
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
    if (!selectedReceiver || !input) return;

    const message = {
      senderId,
      receiverId: selectedReceiver,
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

  const getUserChat = (receiver) => {

    api.get(`chat/getuserchat?sender=${localStorage.getItem("username")}&receiver=${receiver}`, 
      {validateStatus: status => (status >= 200 && status < 300) || status === 404}
    ).then(res => {
      if(res.status === 200){
        setMessages(prev => [...prev, res.data]);
      }
      if(res.status === 404){
        toast.info(res.data);
      }
    }).catch(e => console.log(e));
  }

  const getFriends = () => {
    api.get(`friend/getfriends?username=${localStorage.getItem("username")}`, 
    {validateStatus: status => (status >= 200 && status < 300) || status === 404}
    )
    .then(res => 
    {
      if(res.status === 200){
        setFriends(res.data);
        toast.success("Friends fetched successfully!");
      }
      if(res.status === 204){
        toast.info("No Friends, Add a Friend");
      }
    }
    ). catch(e => {
        toast.error("something went wrong")
      }
    )
  }

  useEffect(() => {
    setSenderId(localStorage.getItem("username"))
    getFriends();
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


  const filteredMessages = messages.filter(
    msg =>
      (msg.senderId === selectedReceiver && msg.receiverId === senderId) ||
      (msg.senderId === senderId && msg.receiverId === selectedReceiver)
  );


  const handleAddFriend = () => {
    setNewuser(prev => !prev);
  }

  return (
    <div className="chat-container">
      <div className={`sidebar ${newUser ? 'no-scroll' : ''}`}>
        <div className="sidebar-header">
          <h3>ChatEasy</h3>
          <button style={{
            fontSize: "1.5em",
            padding: "2px"
          }}
          onClick={handleAddFriend}>{!newUser ? <MdPersonAddAlt1/> : "Back"}</button>
          <button style={{
            fontSize: "1.5em",
            padding: "2px"
          }}><TiGroup/></button>
        </div>
        {newUser ? (
          <AddFriend onAdd={getFriends} setUser = {setNewuser}/>
        ) : (
          <>
            <h4 className="chat-heading">Chats</h4>
            {friends.length === 0 ? (
              <p className='no-user'>No Friends, add a friend to chat</p>
            ) : (
              friends.map(id => (
                <div
                  key={id.username}
                  className={`chat-user ${selectedReceiver === id.username ? 'active' : ''}`}
                  onClick={() => {setSelectedReceiver(id.username)
                    getUserChat(id.username);
                  }}
                >
                  {id.name}
                </div>
              ))
            )}
          </>
        )}
      </div>

      {selectedReceiver === null ? (
        <div className="no-chat">
          <SiImessage className='logo'/> <br/>
          Your messages will appear here, <br/> once you select a chat.
        </div>
      ) : (
        <div className="chat-panel">
          <div className="messages-section">
            <h4>Chat with: <span>{selectedReceiver}</span></h4>
            {filteredMessages.map(renderMessage)}
          </div>
          <div className="message-input">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Type your message..."
              disabled={!selectedReceiver}
            />
            <button onClick={sendMessage} disabled={!selectedReceiver}>
              <GrSend />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;

