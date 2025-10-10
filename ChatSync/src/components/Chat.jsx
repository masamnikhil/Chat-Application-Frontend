import { useState, useEffect, useRef, useLayoutEffect, useCallback } from 'react';
import { GrSend } from "react-icons/gr";
import { SiImessage } from "react-icons/si";
import { format, isToday, isYesterday } from 'date-fns'
import { v4 as uuidv4 } from "uuid";
import '../App.css'
import api from '../api.js';
import { MdPersonAddAlt1 } from "react-icons/md";
import { TiGroup } from "react-icons/ti";
import { formatDate } from '../Utils.js';
import Profile from './Profile.jsx';
import NewGroup from './NewGroup.jsx';
import NewChat from './NewChat.jsx';
import { Logout } from '../api.js';
import { useStomp } from './useStomp.jsx';
import { MessageStatusIcon } from './StatusIcon.jsx';

const Chat = () => {

  let lastDate = null;
  
  const [messagesCache, setMessagesCache] = useState({}); 
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [senderId, setSenderId] = useState('');
  const inputRef = useRef(null);
  const[selectedReceiver, setSelectedReceiver] = useState(null);
  const [newUser, setNewuser] = useState(false);
  const [friends, setFriends] = useState([]);
  const messagesEndRef = useRef(null);
  const isLoadingChat = useRef(false);
  const messagesContainerRef = useRef(null);
  const[chats, setChats] = useState(false)
  const[groupChats, setGroupChats] = useState([]);
  const[profile, setProfile] = useState(null);
  const[friendProfile, setFriendProfile] = useState(null);
  const[openProfile, setOpenProfile] = useState(false);
  const[createGroup, setCreateGroup] = useState(false);
  const[isGroupDropdownOpen, setIsGroupDropdownOpen] = useState(false);
  const selectedReceiverRef = useRef(null);
  
  
 const onMessage = useCallback(async ({ user, messages, status, deliveredAt, readAt }) => {
  // Ensure messages is always an array
  const msgs = Array.isArray(messages) ? messages : [messages];

  //Update messagesCache with duplicate check
  setMessagesCache(prev => {
    const all = { ...prev };
    const userMsgs = all[user] || [];

    // Filter out duplicates
    const newMsgs = msgs.filter(msg =>
      !userMsgs.some(existing => existing.id === msg.id || existing.tempId === msg.tempId)
    );

    all[user] = [
      ...userMsgs,
      ...newMsgs.map(msg => ({
        ...msg,
        status,
        deliveredAt: deliveredAt ?? msg.deliveredAt,
        readAt: readAt ?? msg.readAt
      }))
    ];
    return all;
  });

  // 2️⃣ Update friends list
  let name;
  const exists = friends.some(friend => friend.id === user);
  if (!exists) {
    await api.get(`/auth/${user}`)
      .then(res => {
        if (res.status === 200) name = res.data;
      })
      .catch(e => console.log(e));
  }

  setFriends(prev => {
    const existingIndex = prev.findIndex(chat => chat.id === user);
    if (existingIndex === -1) {
      // New chat
      return [
        {
          id: user,
          name,
          content: msgs[msgs.length - 1].content,
          timestamp: msgs[msgs.length - 1].timestamp,
          status
        },
        ...prev
      ];
    } else {
      // Update existing chat
      const updatedChat = {
        ...prev[existingIndex],
        content: msgs[msgs.length - 1].content,
        timestamp: msgs[msgs.length - 1].timestamp,
        status
      };
      const newList = prev.filter(chat => chat.id !== user);
      return [updatedChat, ...newList];
    }
  });

  // 3️⃣ Update messages state if currently viewing this conversation with duplicate check
  if (user === selectedReceiverRef.current) {
    setMessages(prev => {
      const newMsgs = msgs.filter(msg =>
        !prev.some(existing => existing.id === msg.id || existing.tempId === msg.tempId)
      );
      return [
        ...prev,
        ...newMsgs.map(msg => ({
          ...msg,
          status,
          deliveredAt: deliveredAt ?? msg.deliveredAt,
          readAt: readAt ?? msg.readAt
        }))
      ];
    });
  }
}, [setMessagesCache, friends, selectedReceiverRef]);




// useEffect(() => {
//     if (!selectedReceiver) return;

//     // Load messages from cache for the selected receiver
//     const cachedMessages = messagesCache[selectedReceiver] || [];
//     setMessages(cachedMessages);

//     // Send READ receipt for this conversation
//     const unreadMessages = cachedMessages.filter(
//       msg => msg.status === "DELIVERED" && msg.senderId === selectedReceiver
//     );

//     if (unreadMessages.length > 0) {
//       const messageIds = unreadMessages.map(msg => msg.id);
//       stompClient.send(
//         `/app/read`,
//         {},
//         JSON.stringify({ sender: selectedReceiver, readerId: senderId, messageIds })
//       );
//     }
//   }, [selectedReceiver]);


 const handleStatusUpdate = (ack) => {
  console.log("Status ACK received:", ack);

  const updateMessagesArray = (messages) =>
    messages.map((m) => {
      let isMatch = false;

      if (ack.status === "SENT" && ack.tempId) {
        // Match using tempId for SENT
        isMatch = m.tempId === ack.tempId;
      } else if (ack.messageId) {
        // Match single message by messageId
        isMatch = m.id === ack.messageId; // double equals to handle number/string
      } else if (ack.messageIds?.includes(m.id)) {
        // Match batch messages by messageIds
        isMatch = true;
      }

      if (isMatch) {
        return {
          ...m,
          id : ack.messageId || m.id,
          status: ack.status,
          deliveredAt: ack.deliveredAt ?? m.deliveredAt,
          readAt: ack.readAt ?? m.readAt,
        };
      }

      return m;
    });

  // Update messages cache
  setMessagesCache((prev) => {
    const all = { ...prev };
    const userMsgs = all[ack.receiverId] || [];
    all[ack.receiverId] = updateMessagesArray(userMsgs);
    return all;
  });

  // Update current chat if open
  if (ack.receiverId === selectedReceiverRef.current) {
    setMessages((prev) => updateMessagesArray(prev));
  }
};




  const { connected, sendMessage  } = useStomp(onMessage, setMessagesCache, handleStatusUpdate, selectedReceiverRef);

  useEffect(() => {
  selectedReceiverRef.current = selectedReceiver;
}, [selectedReceiver]);

  const handleSend = (receiver) => {
  if (!input.trim()) return;
  const tempId = uuidv4();
  const newMessage = { tempId, senderId, content: input.trim(), receiverId : receiver, timestamp : Date.now(), status : 'PENDING' };
    setMessagesCache(prev => ({
    ...prev,
    [receiver]: [...(prev[receiver] || []), newMessage],
  }));

  if (receiver === selectedReceiverRef.current) {
    setMessages(prev => [...prev, newMessage]);
  }

  try {
    sendMessage("/app/send", newMessage, tempId);

  } catch (err) {
    console.error("Message queued for retry:", err);
  }

  setInput("");
};

  const getUserChat = (receiverId) => {

      if (messagesCache[receiverId]) {
        setMessages(messagesCache[receiverId]);
        return;
      }

      api.get(`chat/userchat?senderId=${senderId}&receiverId=${receiverId}`, 
      ).then(res => {
        if(res.status === 200){
          const chatMessages = res.data;
          setMessagesCache(prev => ({ ...prev, [receiverId]: chatMessages }));
          setMessages(chatMessages);
        }
      }).catch(e => console.log(e));
    }

    //console.log(messagesCache);

  const getUserGroups = () =>  {

          if(groupChats.length > 0)
            return;

      api.get(`/group/getgroups?username=${senderId}`)
      .then(res => {
        if(res.status === 200){
          setGroupChats(res.data);
        }
      }).catch(err => console.log(err))
  }

  const getFriends = (userId) => {
    api.get(`chat/conversations?senderId=${userId}`, 

    )
    .then(res => 
    {
      if(res.status === 200){
        setFriends(res.data || []);
      }
    }
    ). catch(e => {
        console.log(e);
      }
    )
  }

  useEffect(() => {
  if (selectedReceiver !== null) {
    isLoadingChat.current = true; 
    getUserChat(selectedReceiver);
  }
}, [selectedReceiver]);

// console.log(messagesCache);
// console.log(messages);

  useLayoutEffect(() => {
  if (!messagesContainerRef.current || messages.length === 0) return;
  const container = messagesContainerRef.current;

  if (isLoadingChat.current) {
    
    container.style.scrollBehavior = "auto";
    container.scrollTop = container.scrollHeight;
    isLoadingChat.current = false;


    requestAnimationFrame(() => {
      container.style.scrollBehavior = "smooth";
    });
  } else {
    
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }
}, [messages]);


  useEffect(() => {
    setSenderId(localStorage.getItem("userKey"))
    getFriends(localStorage.getItem("userKey"));
  }, [])

  const getUserProfile = (senderId) => {
     
        api.get(`/auth/profile?username=${senderId}`)
        .then(res => {
          if(res.status === 200)
          setFriendProfile(res.data)
        console.log(res.data)
        })
        .catch(e => console.log(err))
  }
  
  //console.log(messages)
  const renderMessage = (msg, i) => {
    const isSender = msg.senderId === senderId;
    const msgDate = new Date(msg.timestamp);
    const msgDateStr = format(msgDate, "yyyy-MM-dd");

    let dateLabel = null;
    if(lastDate !== msgDateStr){
      if(isToday(msgDate))
        dateLabel = "Today";
      else if(isYesterday(msgDate))
        dateLabel = "Yesterday";
      else
        dateLabel = format(msgDate, "dd MMM yyyy")
      lastDate = msgDateStr;
    }


    return (
      <div key={i}>
        {dateLabel && (
          <div style={{
            textAlign: "center",
            margin: "8px"
          }}>
            <span style={{
              background: "#fafafa",
              padding: '4px',
              borderRadius: '6px',
              color: "#1a1a1a"
            }}>{dateLabel}</span>
          </div>
        )}
          <div className={`message-row ${isSender ? 'sender' : 'receiver'}`}>
          <div className="message-bubble"
           title={
                isSender
                  ? `Delivered: ${
                      msg.deliveredAt ? format(new Date(msg.deliveredAt), "PPpp") : "—"
                    }\nRead: ${
                      msg.readAt ? format(new Date(msg.readAt), "PPpp") : "—"
                    }`
                  : ""}>
            <span>{msg.content}</span>
            <div className="time-status">
              <span className="timestamp">{format(msgDate, "hh:mm a")}</span>
              {isSender && <MessageStatusIcon status={msg.status}/>}
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  const getUserName = (userId) => {
    const user = friends.find(friend => friend.id === userId);
    return user ? user.name : userId; // fallback to id if not found
  };


  const handleAddFriend = () => {
    setNewuser(prev => !prev);
  }

  return (
    <div className="chat-container">
      <div className='options'>
        <span style={{color: 'white'}}>{localStorage.getItem("username")}</span>
        <button onClick={Logout}>Logout</button>
      </div>
      { createGroup ? <NewGroup navigateBack = {setCreateGroup}/> : newUser ? <NewChat  setUser = {setNewuser} setFriends = {setFriends} friends={friends} setSelectedReceiver = {setSelectedReceiver} /> : <div className={`sidebar ${newUser ? 'no-scroll' : ''}`}>
        <div className="sidebar-header">
          <h3>ChatSync</h3>
          <button style={{
            fontSize: "1.5em",
            padding: "2px"
          }}
          onClick={handleAddFriend}>{!newUser ? <MdPersonAddAlt1/> : "Back"}</button>
          <button style={{
            fontSize: "1.5em",
            padding: "2px" 
          }} 
          onClick={() => setIsGroupDropdownOpen(true)}
          ><TiGroup/></button>
              {isGroupDropdownOpen && (
                  <div className="group-dropdown">
                    <button onClick={() => {
                      setCreateGroup(true); 
                      setIsGroupDropdownOpen(false)}}>Create Group</button>
                    <button>Join Group</button>
                  </div>
              )}
        </div>
          <div className='sections'>
            <span className="chat-heading" onClick={() => setChats(false)}>Chats</span>
            <span className='chat-heading' onClick={() => {
              setChats(true) 
              getUserGroups();
            }}>Groups</span>
          </div>
            {!chats ? (friends.length === 0 ? (
              <p className='no-user'>No Friends, add a friend to chat</p>
            ) : (
              friends.map(friend => (
                <div
                  key={friend.id}
                  className={`chat-user ${selectedReceiver === friend.id ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedReceiver(friend.id);
                    getUserChat(friend.id);
                  }}
                >
                  <span className='friend-name'>{friend.name}</span>
                  <span className='message-date'>{friend.timestamp ? format(friend.timestamp, "dd-MMM-yyyy") : ""}</span>
                  <p className="last-message">
                    {friend.content ? friend.content : "No messages yet"}
                  </p>
                  </div> ))
              )) : groupChats.length === 0 ? (
    <p className="no-user">No Groups, create or join one</p>
  ) : (
    groupChats.map(group => (
      <div
        key={group.id}
        className={`chat-user ${selectedReceiver === group.id ? 'active' : ''}`}
        onClick={() => {
          setSelectedReceiver(group.id);
          //getGroupChat(group.id);
        }}
      >
        <span className="friend-name">{group.name}</span>
        <span className="message-date">
          {group.timestamp ? format(group.timestamp, "dd-MMM-yyyy") : ""}
        </span>
        <p className="last-message">
          {group.lastMessage ? group.lastMessage : "No messages yet"}
        </p>
      </div>
    ))
  )}
    </div>
    }
      
      {selectedReceiver === null ? (
        <div className="no-chat">
          <SiImessage className='logo'/> <br/>
          Your messages will appear here, <br/> once you select a chat.
        </div>
      ) : (
        <div className="chat-panel">
          {openProfile && <Profile profile = {friendProfile} openProfile = {openProfile}/>}
          <h4 className='chat-header' onClick={() => { 
            getUserProfile(selectedReceiver)
            setOpenProfile(prev => !prev)
            }}>Chat with: <span>{getUserName(selectedReceiver)}</span></h4>
          <div className="messages-section" 
          ref={messagesContainerRef}
           onClick={() => setOpenProfile(false)}
          >
            {messages.length > 0 && messages.map(renderMessage)}
            <div ref={messagesEndRef} />
          </div>
          <div className="message-input">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Type your message..."
              disabled={!selectedReceiver}
              onKeyDown = {(e) => {
              if(e.key === 'Enter')
                handleSend(selectedReceiver);
            }}
            />
            <button onClick={() => handleSend(selectedReceiver)}  disabled={!selectedReceiver}>
              <GrSend />
            </button>
          </div>
          </div>
      )}
    </div>
  );
};

export default Chat;

