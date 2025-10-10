import React, { useState, useEffect } from 'react'
import '../App.css'
import { FaLock } from "react-icons/fa";
import { FaUnlock } from "react-icons/fa";
import { SiImessage } from "react-icons/si";
import { Link, useNavigate } from 'react-router-dom';
import api from '../api.js';


export const Login = () => {

    const[user, setUser] = useState({
        username: '',
        password: '',
    });
    const[showPassword, setShowPassword] = useState(false);
    const[error, setError] = useState();

    const navigate = useNavigate();

    const handleSubmit = (e) => {
          e.preventDefault();
        api.post("/auth/login", JSON.stringify(user), { withCredentials: true })
        .then( res => {
            if(res.status === 200){
              if(res.data.status === "404"){
                setError(res.data.message);
                return;
              }
                localStorage.setItem("token", res.data.accessToken);
                localStorage.setItem("userKey", res.data.userId);
                localStorage.setItem("username", user.username);
                navigate("/chat", {replace: true});
            }
            setUser({username: '', password: ''})
        }
        )
        .catch(err => {
            console.log(err);
        })
    }
    const handleChange = (e) => {
        const{name, value} = e.target;
        setUser(prev => ({
            ...prev, [name] : value
        }))
      }

    useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate('/chat');
    }
  }, []);
  return (
    <div className='login'>
      {error && <span className='error-status'>{error}</span>}
      <div className='heading'><SiImessage/></div>
      <form className = "login-form" onSubmit={handleSubmit}>
          <input
            className='form-input'
            name='username'
            type="text"
            value={user.username}
            onChange={handleChange}
            placeholder="Enter Your username"
            autoComplete="username"
          />
          <div className='input-password'>
          <input
            className='form-input'
            name='password'
            type={`${showPassword ? "text" : "password"}`}
            value={user.password}
            onChange={handleChange}
            placeholder="Enter your password"
            onKeyDown={(e) => {
              if(e.key === "Enter")
                handleSubmit(e);
            }}
          />
          <button  type="button" onClick={() => setShowPassword(prev => !prev)} className='password-btn'>{showPassword ? <FaUnlock className='handle-password'/> : <FaLock className='handle-password'/>}</button>
          </div>
        <button className = "submit-btn" type="submit">Login</button>
        <Link className='forgot-password'>Forgot Password?</Link>
        <Link className='account-btn' to="/signup">create new Account</Link>
      </form>
    </div>
  )
}
