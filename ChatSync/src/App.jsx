import "./App.css"
import Chat from './components/Chat.jsx'
import { Login } from "./components/Login.jsx";
import SignUp from "./components/SignUp.jsx";
import { BrowserRouter, Routes, Route } from "react-router-dom";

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
    </div>
  )
}

export default App;
