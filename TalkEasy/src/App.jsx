import "./App.css"
import Chat from './components/Chat.jsx'
import SignUp from "./components/SignUp.jsx";
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {

  return (
    <div className='App'>
      <BrowserRouter>
        <Routes>
          <Route path="/" element = {<SignUp/>} />
          <Route path="/chat" element = {<Chat/>} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App;
