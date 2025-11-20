import { createContext, useContext, useEffect, useReducer } from "react"


export const UnavContext = createContext()


const datesReducer = (state, action) => {
    switch(action.type) {
        case 'updatedEvents': {
            return [...action.payload]
        }
        case 'deleteEvent': {

            const newState = state.filter(el => el.start !== action.payload.start);
            localStorage.setItem('allEvents', JSON.stringify(newState)); // Update local storage
            return newState;
         
        }

        case 'deleteAllEvents': {
            localStorage.removeItem("allEvents")
            return []
        }

        case 'deleteOnlyFutureEvents': {
           const newState = state.filter(el => el.start < new Date())
           localStorage.setItem('allEvents', JSON.stringify(newState))
           return newState
        }

     
        default:  return state
    }
}

export const AvailabilityContextProvider = ({children}) => {

    const initialDates = []
    const [datesState, dispatch] = useReducer(datesReducer, initialDates);

    
    useEffect(()=> {
        const eventsFromLocalStorage = localStorage.getItem("allEvents")
        
        if(eventsFromLocalStorage !== undefined) {
            const dates = JSON.parse(eventsFromLocalStorage);
            const events = dates?.map(date => {
                return {start: new Date(date.start), end: new Date(date.end), allDay: date.allDay}
                
            })
            if(dates) dispatch({type: "updatedEvents", payload: events})
        }
        
    } , [])   


  return (
    <UnavContext.Provider value={{datesState, dispatch}}>
        {children}
    </UnavContext.Provider>
  )
}


export const useEventsFromContext = () => {
    const dates = useContext(UnavContext)
    return dates
}




