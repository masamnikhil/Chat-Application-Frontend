import { useState } from 'react';
import '../App.css';
import { useNavigate } from 'react-router-dom';
import api from '../api.js'

const SignUp = () => {
  const[form, setForm] = useState({
    username : '',
    password : '',
    email : '',
    firstName: '',
    mobileNumber: '',
  });
  const[confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
  if (!form?.username?.trim()) errs.username = 'Username is required';
  if (!form?.firstName?.trim()) errs.firstName = 'Name is required';
  if (!form?.email?.trim()) errs.email = 'Email is required';
  if (!form?.password?.trim()) errs.password = 'Password is required';
  if (form?.password !== confirmPassword) errs.confirmpassword = 'Passwords do not match';
  if (!/^\d{10}$/.test(form?.mobileNumber || '')) errs.mobileNumber = 'Mobile number must be 10 digits';
  return errs;
  };

   const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
     e.preventDefault();
     const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      console.log(errors);
      return;
    }
    console.log(form);
    api.post("/auth/signup",JSON.stringify(form), { withCredentials: true })
    .then(res => {
        if(res.status === 201){
          localStorage.setItem("token", res.data.accessToken)
          localStorage.setItem('username', form.username);
          localStorage.setItem("userKey", res.data.userKey)
          navigate('/chat');
        }
    })
    .catch((e) => console.log(e))
    
  };

  return (
    <div className='signup'>
      <h2 className='heading'>Welcome to TalkEasy</h2>
      <form className = "signup-form" onSubmit={handleSubmit}>
          <input
            className='form-input'
            name='username'
            type="text"
            value={form.username}
            onChange={handleChange}
            placeholder="create username"
          />
          <span>{errors.username}</span>
          <input
            className='form-input'
            name='firstName'
            type='text'
            value={form.firstName}
            onChange={handleChange}
            placeholder="Enter your name"
          />
          <span>{errors.firstName}</span>
          <input
            className='form-input'
            name='email'
            type="text"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your mail"
          />
          <span>{errors.email}</span>
          <input
            className='form-input'
            name='password'
            type='password'
            value={form.password}
            onChange={handleChange}
            placeholder="create password"
          />
          <span>{errors.password}</span>
          <input
            className='form-input'
            name='confirmpassword'
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="confirm password"
          />
          <span>{errors.confirmpassword}</span>
          <input
            className='form-input'
            type="tel"
            name='mobileNumber'
            value={form.mobileNumber}
            onChange={handleChange}
            placeholder="Enter mobile number"
          />
          <span>{errors.mobileNumber}</span>
        <button className = "submit-btn" type="submit">Next</button>
      </form>
    </div>
  );
};

export default SignUp;
