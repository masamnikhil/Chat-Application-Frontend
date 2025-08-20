import "./App.css"
import Chat from './components/Chat.jsx'
import { Login } from "./components/Login.jsx";
import SignUp from "./components/SignUp.jsx";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from 'react-toastify';

function App() {

  return (
    <div className='App'>
      <BrowserRouter>
        <Routes>
          <Route path="/signup" element = {<SignUp/>} />
          <Route path="/chat" element = {<Chat/>} />
          <Route path="/" element = {<Login/>} />
        </Routes>
      </BrowserRouter>
       <ToastContainer position="top-right" autoClose={3000} />
    </div>
  )
}

export default App;
