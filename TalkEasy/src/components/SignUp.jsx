import { useState } from 'react';
import '../App.css';
import { useNavigate } from 'react-router-dom';

const SignUp = () => {
  const [username, setUsername] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [errors, setErrors] = useState({});

  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!username.trim()) errs.username = 'Username is required';
    if (!phoneNumber.trim()) {
      errs.phoneNumber = 'Phone number is required';
    } else if (!/^\d{10}$/.test(phoneNumber)) {
      errs.phoneNumber = 'Phone number must be 10 digits';
    }
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem("username", username);
    navigate("/chat");
  };

  return (
    <div className='signup'>
      <h2 className='heading'>Welcome to TalkEasy</h2>
      <form className = "signup-form" onSubmit={handleSubmit}>
          <input
            className='form-input'
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="create username"
          />
         
          <input
            className='form-input'
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="Enter phone number"
          />
        

        <button className = "submit-btn" type="submit">Next</button>
      </form>
    </div>
  );
};

export default SignUp;
