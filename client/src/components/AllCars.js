import Box from '@mui/system/Box';
import Grid from '@mui/material/Grid';
import { useTheme } from '@mui/material/styles';
import './allCars.css'
import { useEffect } from 'react';
import { useState } from 'react';
import { TbAutomaticGearbox } from "react-icons/tb";
import { MdAirlineSeatReclineNormal } from "react-icons/md";
import { BsFuelPump } from "react-icons/bs";
import axios from "axios";
import ReportGmailerrorredIcon from '@mui/icons-material/ReportGmailerrorred';
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";



const socket = io(`${process.env.REACT_APP_BACKEND_URL}`)
socket.on("connect", () => {
  console.log("Connected: WebSocket server: ", socket.id);
});

socket.on("disconnect", () => {
  console.log("Disconnected:WebSocket server");
});

const AllCars = () => {

  const theme = useTheme();
  const navigate = useNavigate();

  const [data, setData] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
      const getAllCars = async () => {
          
          try {
            const res = await axios.get(
              `${process.env.REACT_APP_BACKEND_URL}/api/cars/allCars`,
              {
                withCredentials: true, // Include cookies with the request
              }
            )
          
            if(res && res.data) {
              setData(res.data)
            }
          } catch(err) {
            setError(err.message)
          }
        }

      getAllCars()

      //WebSocket event - new car added to AllCars
      socket.on("carAdded", (newCar) => {
        console.log("New car added to AllCars component via WebSocket:", newCar);
        setData((prevCars) => [...prevCars, newCar]); // Update the car list
      });

     
      return () => {
        socket.off("carAdded");
      }; 
  }, [])


  const localeDateFormat = (date) => {
    const localDate = new Date(date).toLocaleString(undefined, { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit', 
      hour12: false 
    })
    return localDate
  }



  return (
    <div className="all-cars">
      <Box component="section"
        sx={{ bgcolor:"white", borderRadius:"20px",width:"100%", boxSizing:"border-box",
        boxShadow: "0 10px 6px -6px #777", padding: {xs:"10px", sm:"16px", lg:"20px"}
        }} 
        noValidate
        autoComplete="off"
      >
        <h5 className='all-cars-title'>ALL CARS</h5>
        <Grid container rowSpacing={3} columnSpacing={{xs:0, sm:1, md:2, lg:0}}
          sx={{marginTop:'0px',textAlign:"-webkit-center",
            [theme.breakpoints.up('sm')]: {
              '& > .MuiGrid-item:nth-of-type(odd)': { paddingLeft:"0px"}
            },
            [theme.breakpoints.up('md')]: {
              '& > .MuiGrid-item:nth-of-type(3n+1)': { paddingLeft:"0px"}},
            [theme.breakpoints.up('sm')]:{width:"100%", marginLeft:"0px"}
          }} 
        >
          <>
          {data? (
          data?.map((car) => (
          <Grid item xs={12} sm={6} md={4} lg={4} xl={4} key={car._id}>
            <div className='car' onClick={()=> navigate(`/update/${car._id}`)}>
              <p style={{marginTop:"5px", fontSize:"20px", fontWeight:"700"}}>{car.name}</p>
              <div style={{display:"flex", flexDirection:"row", marginBottom:"15px"}}>

                <div style={{display:"flex", marginRight:"15px"}}>
                  <TbAutomaticGearbox size={30}/>
                  <span style={{alignSelf:"flex-end", textWrap:"nowrap"}}>
                  {car.automatic? "automatic" : "stick shift"}
                  </span>
                </div>

                <div style={{display:"flex", marginRight:"15px"}}>
                  <MdAirlineSeatReclineNormal size={30}/>
                  <span style={{alignSelf:"flex-end"}}>{car.seats}</span>
                </div>
              
                <div style={{display:"flex"}}>
                  <BsFuelPump style={{alignSelf:"center"}} size={25}/>
                  <span style={{alignSelf:"flex-end", marginLeft:"3px"}}>
                  {car.fuel}
                  </span>
                </div>

              </div>
              {car?.images?.length >= 1? (
                <img alt=''
                 src={`${process.env.REACT_APP_BACKEND_URL}/uploads/${car.images[0]}`}
                 //src={ `/images/uploaded/${car.images[0]}`} 
                className='single-car-pic'
                style={{width:"-webkit-fill-available", height:"230px",objectFit:"contain"}}
              />
              ): (<img alt=''
               style={{width:"-webkit-fill-available", height:"230px",objectFit:"contain"}} />
              )
              }
              
              <h3 style={{marginBottom:"0px", marginTop:"10px", fontSize:'25px'}}>
              {car.price}€ / Tag
              </h3>
              {car.unavailable.map((el,i) => (
                <div key={i}>
                  <p>{i+1}) Start DB: {new Date(el.start).toLocaleString()}</p>
                  <p>{i+1}) Start: {localeDateFormat(el.start)}</p>
                  <p>{i+1}) End DB: {new Date(el.end).toLocaleString()}</p>
                  <p>{i+1}) End: {localeDateFormat(el.end)}</p>
                </div>    
              )) }  
            </div>
          </Grid>
          ))) : (
          <div style={{display:"flex", marginLeft:"15px"}}>
            <ReportGmailerrorredIcon fontSize="large" sx={{alignSelf:"center", color:"#b71c1c"}} />
            <p className='error-paragraph'>{error}</p>
          </div>
          )
          }
          </>
        </Grid>    
      </Box>
    </div>
  ) 
}

export default AllCars
