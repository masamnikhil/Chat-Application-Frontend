import React from 'react'
import '../App.css'
import { CgProfile } from "react-icons/cg";

const Profile = ({ profile, openProfile }) => {

    if (!profile) {
    return <div className="profile">Loading...</div>;
  }

  return (
    <div className={`profile ${openProfile ? "open" : ""}`}>
        <div><CgProfile/></div>
        <div>{profile.name}</div>
        <div>{profile.username}</div>
        <div>{profile.mobileNumber}</div>
    </div>
  )
}

export default Profile;
