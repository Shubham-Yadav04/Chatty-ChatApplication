import React, { useEffect } from 'react'
import './App.css'
import { Routes, Route, useNavigate } from 'react-router-dom';
import Home from './components/Home';
import Landing from './components/landingPage/Landing'
import { getUserFromUserId} from './utils/UserRedux/UserSlice'
import UserProfileDashboard from './components/dashbaord/UserProfileDashBoard';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux'
import InvitePage from './components/InvitePage'
function App() {
const dispatch= useDispatch();
const navigate = useNavigate()
const user = useSelector((state) => state.user.user)
 useEffect(()=>{
   dispatch(getUserFromUserId());
 },[dispatch])
 useEffect(() => {
   if (!user) return
   const savedReturnTo = window.localStorage.getItem('chatty.oauthReturnTo')
   if (!savedReturnTo) return
   window.localStorage.removeItem('chatty.oauthReturnTo')
   const safeReturnTo = savedReturnTo.startsWith('/') && !savedReturnTo.startsWith('//')
     ? savedReturnTo
     : '/home'
   if (safeReturnTo !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
     navigate(safeReturnTo, { replace: true })
   }
 }, [navigate, user])
  return (
      <Routes>
        <Route path="/" element={<Landing/>} />
        <Route path="/home" element={<Home/>} />
        <Route path="/profile" element={<UserProfileDashboard/>}/>
        <Route path="/invite/:token" element={<InvitePage/>}/>
      </Routes>
  );
}


export default App