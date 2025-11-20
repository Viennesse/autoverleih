
import "react-big-calendar/lib/css/react-big-calendar.css";
import {useEffect, useMemo } from "react"
import { Calendar, momentLocalizer, Messages, View, SlotInfo, Event, Formats } from 'react-big-calendar'
import moment from "moment"
//import 'moment/locale/de';
import './reactCalendar.css'
import { useState, useCallback } from "react";
import 'moment-timezone'
import { Switch } from "@mui/material";
//import { useEventsFromContext } from "../context/CarAvailabilityContext";



const localizer = momentLocalizer(moment)
moment.tz.setDefault('Europe/Vienna')


const ReactCalendar = () => {

  const formats:Formats = useMemo(() => ({
    timeGutterFormat: (date:Date, culture:string | undefined, localizer:any):string =>
      localizer.format(date, 'HH:mm', culture),
    dateFormat: (date:Date, culture:string | undefined, localizer:any):string =>
      localizer.format(date, 'D', culture),
    dayFormat: (date:Date, culture:string | undefined, localizer:any):string =>
      localizer.format(date, 'D MMMM (dddd)', culture),
    dayHeaderFormat: (date:Date, culture:string | undefined, localizer:any):string =>
      localizer.format(date, 'D MMMM (dddd)', culture),
    eventTimeRangeFormat: ({ start, end }: {start:Date, end:Date}, culture:string | undefined, localizer:any):string =>
      localizer.format(start, 'HH:mm', culture) +
      ' - ' +
      localizer.format(end, 'HH:mm', culture),
    eventTimeRangeStartFormat: ({ start }: { start: Date; end: Date }, culture:string | undefined, localizer:any):string =>
        localizer.format(start, 'HH:mm', culture) + ' >> ',
    eventTimeRangeEndFormat: ({ end }: { start: Date; end: Date }, culture:string | undefined, localizer:any):string =>
      ' << ' + localizer.format(end, 'HH:mm', culture),
    selectRangeFormat: ({ start, end } : {start:Date, end:Date}, culture:string | undefined, localizer:any):string =>
      localizer.format(start, 'HH:mm', culture) +
      ' - ' +
      localizer.format(end, 'HH:mm', culture), 
    
  }), [])

  //const {dispatch, datesState} = useEventsFromContext()

  const [view, setView] = useState<View>("month")
  const [date, setDate] = useState<Date>(new Date())
  const [events, setEvents] = useState<MyEvent[]>([])
  const [checked, setChecked] = useState(false)

  type MyEvent = Event & {
    allday: boolean;    
  }

  const messages:Messages = {
    previous: '<',
    next: '>',
    month: view==="day"? "back" : "month",
    showMore: () => ""
  }

  /*
  const futureEvents = events.filter(ev => {
    return (ev.start >= new Date())
  })

  const sortedFutureEvents = futureEvents.sort((a,b) => {
    return (a.start.getTime() - b.start.getTime())
  })

 const pastEvents = events.filter(ev => {
  return ev.start < new Date()
 })

  const sortedPastEvents = pastEvents.sort((a,b) => {
    return a.start.getTime() - b.start.getTime()
 })

 */


  const onView = useCallback((newView:View) => setView(newView), [setView])

  const onNavigate = useCallback((newDate:Date) => {
    setDate(newDate)
  }, [setDate])

  
  // Get all events from localstorage
  useEffect(() => {
    const eventsFromLocalStorage = localStorage.getItem("allEvents");
    if (eventsFromLocalStorage) {
      try {
        const parsedEvents = JSON.parse(eventsFromLocalStorage) as {
          start: string;
          end: string;
          allday: boolean;
        }[];

        const mappedEvents: MyEvent[] = parsedEvents.map(el => ({
          ...el,
          start: new Date(el.start),
          end: new Date(el.end),
          
        }));
        
        setEvents(mappedEvents);
      } catch (error) {
        console.log(error)
        setEvents([]);
      }
    }

    return () => {
      //localStorage.removeItem("allEvents")
      //setEvents([]);
      console.log("Cleanup function called")
    }
  }, []);    




  console.log(events)
  



// Selecting events on day view and disable select and click actions on month view for 
//past dates and future dates (90days from today), on day view disable past time from now
// It is combined with dayPropGetter to gray out these dates
  const onSelectSlot = (slotInfo:SlotInfo) => {

    if((slotInfo.action==="click" || slotInfo.action ==="select") && view==="month") {

      const clickedDate = slotInfo.start;
      const tillToday = new Date();
      const maximumDate = new Date()
      maximumDate.setDate(tillToday.getDate() + 90)
      //const maximumDate = new Date().setDate(tillToday.getDate() + 90)
      tillToday.setHours(0, 0, 0, 0); 

      if (clickedDate < tillToday || clickedDate > maximumDate) {
      return;
    } 
  }
    //Day view - disable past time slots to be selected as new events on day view
    if((slotInfo.action==="click" || slotInfo.action ==="select") && view==="day") {
      setChecked(false)
      const clickedDate = slotInfo.start;
      const tillToday = new Date();

      if (clickedDate < tillToday ) {
      return;
    } 
  }
    // Disable selection events (one- or multiple days events) on month view 
    if(slotInfo.action === "select" && view==="month") {
      return 
    }

    // Do nothing, just show time view on click on a date on month calendar
    if(slotInfo.action==="click" && view==="month") {
      setDate(slotInfo.start)
      setView("day")  
    }

    // Adding events on day view, but before checking if the event overlaps with some event on this day
    if(slotInfo.action==="select" && view==="day") {
       
      const isOverlappedEvent = events.some((event) => {
      if (!event.start || !event.end) return //Typescript - undefined when no events

      return (
      (event.start <= slotInfo.start && event.end > slotInfo.start) ||
      (event.start >= slotInfo.start && event.end <= slotInfo.end) ||
      (event.start < slotInfo.end && event.end >= slotInfo.end) 
    )
    });

      if(!isOverlappedEvent) {
        const updatedEvents = [...events, {
          start: slotInfo.start,
          end: slotInfo.end,
          allday: (slotInfo.end.getTime() - slotInfo.start.getTime()) >= 86400000 ? true : false
          }
      ]
      //dispatch({type:"updatedEvents", payload: updatedEvents})
      setEvents(updatedEvents)
      localStorage.setItem("allEvents", JSON.stringify(updatedEvents))
      }        
    }
  } 

// Delete event when clicking on it on day view except alldayevent
// but first unable past events to be deleted
  const onSelectEvent = (event:MyEvent) => {
    if(view === "month") return 
    if (!event.start || !event.end) return //Typescript - undefined when no events
    if(!(event.start < new Date())  && event.allday !== true  ) {

     const res = events.filter(e => {
      return (e.start!== event.start && e.end!== event.end )
    })   

    //dispatch({type:"updatedEvents", payload: res})
    localStorage.setItem("allEvents", JSON.stringify(res))
    setEvents(res)   
    
    return 
  } }
  

  //Classname responsible for past month view and month view in the future in 90 days
  // Also returns a classname setting bg.Colour of a day with event(s) on month view
  const dayPropGetter = (date:Date): {className?: string, style?: React.CSSProperties} => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
  
    const maxDate =  new Date()
    maxDate.setDate(today.getDate() + 90)
  
    if (date < today || date > maxDate) {
      return {
        className: 'disabled-date-on-month'
      };
    } 
    return {}
  }

  // Returns a classname responsible for appearance of past time slots on day view
  const slotPropGetter = (timeSlot:Date): {className?:string, style?:React.CSSProperties} => {
    const now= new Date()
    if(timeSlot.getTime() <= now.getTime() ) {
      return {className:"disabled-time"}
    } 
    return {}
  }

  // Delete event button (allday + time event)
  const EventComponent = ({event}: {event:MyEvent}) => {
    const now = new Date()
    if (!event.start || !event.end) return //Typescript - undefined when no events

    if(view === "day" && !event.allday && event.start > now) {  
    return (
      <p className="del-ev">DELETE</p>
    );}
    if(view === "day" && !event.allday && event.start <= now) {
      return 
    }
  return
  };

  
  useEffect(()=> {

    const checkEventsForSwitchButton = events.some(ev => {
   
      return ev.allday === true && ev.start && ev.start.toLocaleDateString() === date.toLocaleDateString()
    })  //only if.event.start is also true otherwise typescript error (e.start is undefined)

    setChecked(checkEventsForSwitchButton)
  }, [events, date])


  // Custom component for TimeGutterHeader on time view with Switch button for all-day-event
  const allDayComponent = () => {
  const viewedDate = new Date(date)
  viewedDate.setHours(0,0,0,0)
  const now = new Date()
  if(viewedDate < now) return
   return (
        <div style={{display: "flex", flexDirection:"row",minWidth:"250px",
          userSelect:"none", zIndex:"100", position:"relative"
          }}>
            <Switch checked={checked} onChange={(e) => handleSwitchChange(e.target.checked)} />
            <p style={{margin: "5px", alignSelf:"center"}}>
            {checked ? "Delete all day" : "Switch to all day"}
            </p>
        </div>
      )     
   }


// Function passed to onChange prop to custom allDayComponent. It is for Switch function to set 
// all day event on day view. chck argument passed to the function when onChange in Switch in allDayComponent
// is the e.target.checked, which has either false or true value
const handleSwitchChange = (chck:boolean) => {
  setChecked(chck);

  if (view === "day" && chck) {
    setTimeout(() => {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);

      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 0);

      const dateToCheck = date.toLocaleDateString();
      const checkIfEventsHaveDate = events.filter(ev => {
        if (!ev.start) return false; // Typescript - undefined when no events
        return ev.start.toLocaleDateString() !== dateToCheck;
      });
      
    
      const uniqueDates = [...checkIfEventsHaveDate];
      uniqueDates.push({ start: startDate, end: endDate, allday: true });

      //dispatch({type:"updatedEvents", payload: uniqueDates})
      setEvents(uniqueDates);
      localStorage.setItem("allEvents", JSON.stringify(uniqueDates));
      
    }, 100);
  } else if (view === "day" && !chck) {
    const dateToCheck = date.toLocaleDateString();
    const eventsWithoutAllDayEvent = events.filter(ev => {
      if (!ev.start) return false; // Typescript - undefined when no events
      return ev.start.toLocaleDateString() !== dateToCheck;
    }
    );
      
    

    const newEvents = [...eventsWithoutAllDayEvent];
    //dispatch({type:"updatedEvents", payload: newEvents})
    setEvents(newEvents);
    localStorage.setItem("allEvents", JSON.stringify(newEvents));

    // Ensure the switch is set to "unswitched" when the all-day event is removed
    setChecked(false);
  }
};
  
// _event, _start, end, _isSelected are not used in the function but are required by the eventPropGetter
const eventPropGetter = (_event:MyEvent, _start:Date, end:Date, _isSelected:boolean)://(event:MyEvent, start:Date, end:Date, isSelected:boolean)
    { style?: React.CSSProperties; className?:string } => {
  const now = new Date();

  if (end < now) {
    return {
      style: {
        backgroundColor: 'grey', // Color for past events
        color: 'white',          
        pointerEvents:"none"
      },
    };
  } 
  return {}
 }

 


    return(
     <div className="second-cal-wrapper">
        <Calendar 
          key={date.getTime()}   // without this the date is not changing propperly when month arrow navigation
          className="second-calendar"
          formats={formats}
          localizer={localizer}
          startAccessor="start"
          endAccessor="end"
          views={["month", "day"]}
          view={view}
          onView={onView}
          date={date}
          onNavigate={onNavigate}
          selectable
          messages={messages}
          events={events}
          eventPropGetter={eventPropGetter}
          onSelectSlot={onSelectSlot}
          onSelectEvent={onSelectEvent}
          dayPropGetter={dayPropGetter}
          slotPropGetter={slotPropGetter}
          scrollToTime={new Date()}
          components={{timeGutterHeader: allDayComponent, event: EventComponent }}
        /> 
     </div>   
    )
}

export default ReactCalendar



     