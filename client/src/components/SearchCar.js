import Box from '@mui/system/Box';
import Grid from '@mui/material/Grid';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Button from '@mui/material/Button';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import axios from "axios";
import { useTheme } from '@mui/material/styles';
import { useEffect, useState } from 'react';
import "./searchCar.css"
import {CustomCheckbox} from "../muiComponents/MuiCheckbox.js"
import ReportGmailerrorredIcon from '@mui/icons-material/ReportGmailerrorred';
import CircularProgress from '@mui/material/CircularProgress';
import { TbAutomaticGearbox } from "react-icons/tb";
import { MdAirlineSeatReclineNormal } from "react-icons/md";
import { BsFuelPump } from "react-icons/bs";
import React from 'react';


   

const SearchCar = () => {

  const theme = useTheme();
  const allCities = ["Vienna", "Linz", "Krems", "Villach", "Graz", "Gerasdorf"]

  const [buttonAlignment, setButtonAlignment] = useState('Car');
  const [cityValue, setCityValue] = useState(allCities[0])
  const [automatic, setAutomatic] = useState(false)
  const [errorBeforeSubmit, setErrorBeforeSubmit] = useState(false)
  const [errorAfterSubmit, setErrorAfterSubmit] = useState('')
  const [data, setData] = useState("")
  const [loading, setLoading] = useState(false)

  const [startDate,setStartDate] = useState(dayjs().add(2,'hour').startOf('hour'))
  const [endDate, setEndDate] = useState(startDate.add(3,'hour').startOf('hour'))


  useEffect(()=> {
    if(cityValue === null  ) {
      setErrorBeforeSubmit(true)
    } else {
      setErrorBeforeSubmit(false)
    }
  },[cityValue])

  
  const handleButtonAlignment = (event,newAlignment) => {// without event arg it doesnt work
    if (newAlignment !== null) {
      setButtonAlignment(newAlignment);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault()
    const type = buttonAlignment.toLowerCase()
    const start = startDate.toISOString()
    const end = endDate.toISOString()

    setErrorAfterSubmit('')
    setErrorBeforeSubmit(false)
    setLoading(true)
    setData('')
    setTimeout(async ()=> {
      try {
        const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/cars/search`,{
          params: {
            type: type,
            city: cityValue,
            automatic: automatic,
            start: start,
            end: end
          }
        })
      setData(response.data)  
      setLoading(false)
      setButtonAlignment('Car')
      setCityValue(allCities[0])
      setAutomatic(false)
      setStartDate(dayjs().add(2,'hour').startOf('hour'))
      setEndDate(dayjs().add(5,'hour').startOf('hour'))
      } catch(err) {
        setErrorAfterSubmit(err.message)
      } finally {
        setLoading(false)
      }
    }, 4000)
  }



  return (
    <div className="search-car">
      <Box component="section" 
        sx={{bgcolor:"white", borderRadius:"20px", padding: {xs:"10px", sm:"16px", lg:"20px"},
        boxShadow: "0 10px 6px -6px #777", width:"100%", boxSizing:"border-box"}}
        noValidate
        autoComplete="off"
      >
        <h5 className='search-car-title'>SEARCH CAR</h5>
        <Grid component="form" container rowSpacing={3} columnSpacing={{xs:0, sm:1, md:2}}
          onSubmit ={handleSearch} 
          sx={{width:"100% !important", marginLeft:"0px !important" 
        }}>
          <Grid item xs={12} sx={{backgroundColor:"white", margin:"5px", padding:"10px",
            [theme.breakpoints.down('sm')]: {textAlign:"center"}
          }}>
            <ToggleButtonGroup
              value={buttonAlignment}
              exclusive
              onChange={handleButtonAlignment}
              aria-label="text alignment"
              >
              <ToggleButton value="Car" 
                aria-label="left aligned" 
                disableRipple 
                className={buttonAlignment !== 'Car' ? 'not-selected' : ''}
              >
                <p>Car</p>
                <DirectionsCarIcon fontSize='small' sx={{marginLeft:"3px", alignSelf:"end"}} />
              </ToggleButton>
              <ToggleButton 
                value="Truck" 
                aria-label="centered" 
                disableRipple 
                className={buttonAlignment !== 'Car' ?  '': 'not-selected'}>
                <p>Truck</p>
                <LocalShippingIcon fontSize='small' sx={{marginLeft:"3px", alignSelf:"end"}} />
              </ToggleButton>
            </ToggleButtonGroup>
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={3} xl={3} sx={{ [theme.breakpoints.down('sm')]: {
            textAlign:"-webkit-center"
          }}}>
            <Autocomplete
              size='small'
              disablePortal
              id="combo-box-demo"
              options={allCities}
              value={cityValue}
              onChange={(e, newValue) => {setCityValue(newValue)}}
              renderInput={(params) => <TextField size='small' {...params} label="Pick up city" />}
              sx={{
                '&.MuiAutocomplete-root': {
                  width: "190px",
                  [theme.breakpoints.down('sm')]: {
                    textAlign:"-webkit-center !important"
                  },
                },
                '& .MuiFormLabel-root.MuiInputLabel-root': {
                  color:"black"
                },
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { 
                  border: cityValue? '2px solid black' : '2px solid #b71c1c',
                  },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor:"black"
                  }
                },  
              }}   
            />
            <span style={{color:"#b71c1c", fontSize:"15px"}}>
            {cityValue === null? "required" : ""}
            </span>
          </Grid>

          <Grid item xs={12} sm={6} md={8} lg={3} xl={3} 
            sx={{textAlign:"center", [theme.breakpoints.between('600','900')]: {display:"flex"},
           display:"none"}}
          >
            <FormControlLabel control={<CustomCheckbox 
             checked={automatic} 
             disableRipple
             onChange={e => {setAutomatic(e.target.checked)}} />} label="Automatic?" 
            />
          </Grid>
          
          <Grid item xs={12} sm={12} md={8} lg={6} xl={6}
            sx={{      
              [theme.breakpoints.up('900')]: {
                paddingTop:"16px !important"
              }
            ,
            '& .MuiStack-root': {
              flexDirection:"row",
              [theme.breakpoints.down('600')]: {
              flexDirection: "column", 
              }
            },
            "& .MuiStack-root>:not(style)~:not(style)": {
              marginTop:"0px",
            },
            }}
          >
            <LocalizationProvider dateAdapter={AdapterDayjs} >
              <DemoContainer components={['DateTimePicker', 'DateTimePicker']}>
                <DateTimePicker
                  sx={{
                    '& .MuiOutlinedInput-input': {
                      padding:"9px 14px"
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      border:'2px solid black'
                    },
                    '& .MuiInputLabel-root': {
                      color:'black'
                    },
                    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor:"black"
                    },
                    [theme.breakpoints.up('600')]:{
                        marginRight:'15px !important'
                    },
                    [theme.breakpoints.down('600')]: {
                    marginBottom:'30px !important',
                    },
                    minWidth:"10px !important", width:"230px", alignSelf:"center"
                  }}
                  disablePast
                  minutesStep={30}
                  label="Start"
                  value={startDate}
                  format="DD.MM.YYYY   HH:mm"
                  minDateTime={dayjs().add(2, 'hour').startOf('hour')}
                  maxDateTime={dayjs().add(6, 'month')}
                  ampm={false}
                  onChange={(newVal)=> {
                  setStartDate(newVal)
                  setEndDate(dayjs(newVal).add(2,'hour').startOf('hour'))
                  }}
                />
                <DateTimePicker
                  sx={{
                    '& .MuiOutlinedInput-input': {
                      padding:"9px 14px"
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      border:'2px solid black'
                    },
                    '& .MuiInputLabel-root': {
                      color:'black'
                    },
                    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor:"black"
                    },
                    minWidth:"10px !important", width:"230px", alignSelf:"center"
                  }}
                  disablePast
                  minutesStep={30}
                  label="End"
                  ampm={false}
                  minDateTime={dayjs(startDate).add(2,'hour').startOf('hour')}
                  value={endDate}
                  format="DD.MM.YYYY HH:mm"
                  onChange={(newVal)=> {
                  setEndDate(newVal)
                  }}
                />
              </DemoContainer>
            </LocalizationProvider>  
          </Grid>

          <Grid item xs={12} sm={12} md={3} lg={3} xl={3} 
            sx={{textAlign:"center", [theme.breakpoints.between('600','900')]: {display:"none"},
            [theme.breakpoints.up('900')]: {marginTop:"10px"}}}
          >
            <FormControlLabel control={<CustomCheckbox 
             checked={automatic} 
             disableRipple
             onChange={e => {setAutomatic(e.target.checked)}} />} label="Automatic?" />
          </Grid>

          <Grid item xs={12}  sx={{textAlign:"center", marginBottom:"20px", marginTop:"20px",
            [theme.breakpoints.up('900')]:{marginTop:"0px"} }}
          >
            <Button 
              variant="contained" 
              disabled={errorBeforeSubmit}
              type="submit"
            >
            Search car
            </Button>
          </Grid>
        </Grid>
            { loading? (<div style={{display:"flex", marginLeft:"15px"}}>
              <CircularProgress size={30}/><p style={{marginLeft:"13px", marginTop:"5px",fontSize:"18px", 
              color:theme.palette.primary.main}}>Loading...</p>
              </div>) :
            errorAfterSubmit? (<div style={{display:"flex", marginLeft:"15px"}}>
            <ReportGmailerrorredIcon fontSize="large" sx={{alignSelf:"center", color:"#b71c1c"}} />
            <p className='error-paragraph'>{errorAfterSubmit}</p></div>) :

            (data && Array.isArray(data))?  
            (<Grid container rowSpacing={3} columnSpacing={{xs:0, sm:1, md:2, lg:0}}
            sx={{marginTop:'0px',textAlign:"-webkit-center",
            [theme.breakpoints.up('sm')]: {
              '& > .MuiGrid-item:nth-of-type(odd)': { paddingLeft:"0px"}
            },
            [theme.breakpoints.up('md')]: {
              '& > .MuiGrid-item:nth-of-type(3n+1)': { paddingLeft:"0px"}},
            [theme.breakpoints.up('sm')]:{width:"100%", marginLeft:"0px"}
          }} 
            >
          {data.map((car) => (
          <Grid item xs={12} sm={6} md={4} lg={4} xl={4} key={car._id}>
            <div className='car'>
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
                
              <img alt=''
                //src={`http://localhost:3000/images/uploaded/${data.images[0]}`} //also works
                src={process.env.PUBLIC_URL + `/images/uploaded/${car.images[0]}`}
                className='single-car-pic'
                style={{width:"-webkit-fill-available", height:"230px",objectFit:"contain"}}
              />
              <h3 style={{marginBottom:"0px", marginTop:"10px", fontSize:'25px'}}>
              {car.price}€ / Tag
              </h3>
              
            </div>
          </Grid>
          )) 
          }</Grid> )
        
            : (<div><p>{data}</p></div>)
            }
      </Box>
    </div>
  )

}

export default SearchCar


