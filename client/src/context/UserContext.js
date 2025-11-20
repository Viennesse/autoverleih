import { createContext, useContext, useEffect, useReducer } from "react"
import { auth, provider } from "../firebase/firebaseClient";

export const UserContext = createContext()


const userReducer = (state, action) => {
    switch(action.type) {
        case 'login': {
            return {...action.payload}
        }
        case 'deleteUser': {

        }
        case 'logout': {
            return null
        }

     
        default:  return state
    }
}

export const UserContextProvider = ({children}) => {

    const user = null
    const [userState, dispatchUser] = useReducer(userReducer, user);

    //console.log(userState)
    useEffect(()=> {
        const user = JSON.parse(localStorage.getItem("user"))
       
        if(user) dispatchUser({type: "login", payload: user})
        
        //const firebaseUser = auth.currentUser
        //console.log(firebaseUser)
        }
    , [])   

   

  return (
    <UserContext.Provider value={{userState, dispatchUser}}>
        {children}
    </UserContext.Provider>
  )
}


export const useUserContext = () => {
    const user = useContext(UserContext)
    return user
}




