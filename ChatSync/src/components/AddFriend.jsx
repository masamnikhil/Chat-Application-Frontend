import { useEffect, useRef, useState } from "react";
import '../App.css'
import api from "../api.js";
import { toast } from "react-toastify";

const AddFriend = ({onAdd, setUser }) => {
  const [friendUsername, SetfriendUsername] = useState('');
  const inputRef = useRef();
  const[message, setMessage] = useState('');

  const handleAdd = () => {
      const username = localStorage.getItem("username");
      const formData = new FormData();
      formData.append("username", username);
      formData.append("friendUsername", friendUsername);
      const response = api.post("/friend/addfriend", formData, { headers : {
        "Content-Type": "multipart/form-data",
      },
    }
    )
                           .then(res => {
                            if(res.status === 201){
                                 setMessage(res.data);
                                 setTimeout(() => setUser(prev => !prev, 2000));
                                 onAdd();
                                 toast.success("Friend added Successfully");
                            }
                           })
                           .catch(err => {
                            
                           });
      
    }

  useEffect(() => inputRef.current.focus(),[])

  return (
    <div className="friend-ctn">
      <div className="addfriend-ctn">
      <input
      ref={inputRef}
        type="text"
        placeholder="Enter friend username"
        className="friend-input"
        value={friendUsername}
        onChange={(e) => SetfriendUsername(e.target.value)}
        style={{ marginBottom: 5 }}
        required/>
      <button className="add-friend" onClick={handleAdd}>
        Add 
      </button>
      <div>{message}</div>
      </div>
    </div>
  );
};

export default AddFriend;
