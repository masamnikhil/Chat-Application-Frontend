import { useEffect, useRef, useState } from "react";
import '../App.css'
import api from "../api.js";
import { FaArrowLeftLong } from "react-icons/fa6";
import { LuUserRoundSearch } from "react-icons/lu";

const NewChat = ({ setUser, friends, setFriends, setSelectedReceiver }) => {
  const [friendUsername, SetfriendUsername] = useState('');
  const inputRef = useRef();
  const[message, setMessage] = useState('');
  const[users, setUsers] = useState([]);

  useEffect(() => {
        if (!friendUsername) return;
        const handler = setTimeout(() => {
            api.get(`/auth/searchuser?query=${friendUsername}`)
            .then(res => {setUsers(res.data)
            })
            .catch(e => console.log(e))
        }, 600)

         return () => clearTimeout(handler);
      }, [friendUsername])
  
      const userKey = localStorage.getItem("userKey");

  const handleAdd = (user) => {
    const exists = friends.some(friend => friend.id === user.id);
    if(exists){
        setSelectedReceiver(user.id);
        setUser(prev => !prev)
        return;
    }
    setFriends(prev => [user, ...prev]);
    setSelectedReceiver(user.id);
    setUser(prev => !prev)
  }

  useEffect(() => inputRef.current.focus(),[])
  let filterUsers = [];
  if(users.length > 0){
     filterUsers = users.filter(user => user.id !== userKey);
  }

  return (
    <div className="friend-ctn">
      <div className="addfriend-header">
        <span className="back-btn" onClick={() => setUser(prev => !prev)}><FaArrowLeftLong /></span>
        <span className="newchat">New Chat</span>
      </div>
      <div className="addfriend-ctn">
        <span className="search-logo"><LuUserRoundSearch /></span>
      <input
      ref={inputRef}
        type="text"
        placeholder="Enter mobile number or username"
        className="friend-input"
        value={friendUsername}
        onChange={(e) => SetfriendUsername(e.target.value)}
        style={{ marginBottom: 5 }}
        required/>
      <div>{message}</div>
      </div>
      <div>
        {filterUsers.length === 0 ? (<div>no users found</div>) : filterUsers.map((user, index) => (
          <div key={index} className="user-ctn" onClick={() => handleAdd(user)}>
            <div>{user.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NewChat;
