import React, { useEffect, useState } from 'react'
import api from '../api';
import { FaArrowLeftLong } from "react-icons/fa6";

const NewGroup = ({navigateBack}) => {
    const [userInput, SetUserInput] = useState('');
    const [friends, setFriends] = useState([]);
   //  useEffect(() => {
   //     setTimeout(() => {
   //        api.get(`friend/search?number=${number}`, )
   //     }, 3000)
   //  }, [number])
  return (
  <div className='new-group-ctn'>
   <span className='cross-btn' onClick={() => navigateBack(false)}><FaArrowLeftLong/></span>
   <span className='new-group'>New Group</span>
   <div>
    <input className = "user-input" type="text" placeholder='search number or username'/>
    </div>
     {friends.map(friend => (
        <div>
            <span>{friend.name}</span>
            <span>{friend.caption}</span>
        </div>
     ))}
  </div>
  )  
}

export default NewGroup; 