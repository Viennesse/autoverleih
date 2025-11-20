import { useEffect } from 'react'
import axios from "axios";
import { auth } from "./firebaseClient";
import { onAuthStateChanged } from 'firebase/auth';


// This hook is used in App.js component
const useRefreshFirebaseSession = () => {

useEffect(() => {
  const refresh = async ()=> {
    
   onAuthStateChanged(auth, async(user) => {
    if(user) {
   try{
    console.log(user)
    const freshToken = await user.getIdToken(true)//always fresh token
     const res = await axios.post("http://localhost:1000/api/users/refresh-firebase-session", {freshToken}, {
       withCredentials: true }
     )
     console.log(res.data.message);
    } catch(err) {
     console.log(err)
    } } else return
    
   })
  }
  refresh()

  const interval = setInterval(refresh, 12 * 60 * 60 * 1000);// every 12h
 
  return () => clearInterval(interval);

}, [])


}


export default useRefreshFirebaseSession