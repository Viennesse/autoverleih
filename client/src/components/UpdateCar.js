import Container from '@mui/material/Container';
import { useParams} from 'react-router-dom';
import './updateCar.css'
import axios from "axios";
import {useState, useMemo, useCallback, useEffect} from "react";
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel'
import { MuiIconButton } from "../muiComponents/MuiIconButton";
import { MuiColorButton } from "../muiComponents/MuiColorButton";
import Button from '@mui/material/Button';
import "./addcar.css"
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { ValidationTextField } from "../muiComponents/MuiTextField";
import ReactCalendar from "./ReactCalendar";
import { styled} from '@mui/material/styles';
import moment from "moment"
import CancelIcon from '@mui/icons-material/Cancel';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { CustomCheckbox } from "../muiComponents/MuiCheckbox";
import CloseIcon from '@mui/icons-material/Close';
import MuiTooltip from "../muiComponents/MuiTooltip";
import InputFileUpload from "../muiComponents/MuiFilesUploadButton";
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ReportGmailerrorredIcon from '@mui/icons-material/ReportGmailerrorred';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { Grid } from "@mui/material";
import { FourSquare } from "react-loading-indicators";
import { useNavigate } from "react-router";
import { useEventsFromContext } from "../context/CarAvailabilityContext";
import { useUserContext } from '../context/UserContext';


const DialogWindow = styled(Dialog) (({ theme }) => ({
  
  "& .MuiDialog-paper": {
      maxHeight: "430px",
      margin:"0px",

      "& .MuiDialogActions-root":{
        cursor:"pointer",
        justifyContent:"spaceBetween"
      },
      
      "& .MuiDialogContent-root" : {
        padding:"0px",
        [theme.breakpoints.down('sm')]: {
          flexDirection: "row",
          justifyContent: 'center',
          overflowY: "hidden"
        }, 
      }
    }
}))


const MyGrid = styled(Grid) (({ theme }) => ({
  [theme.breakpoints.down('md')]: {textAlign:"-webkit-center"}
}))




const UpdateCar = () => {

  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  let navigate = useNavigate()
  
  const {datesState, dispatch} = useEventsFromContext()
  const {userState, dispatchUser} = useUserContext()
  

  const sortedDates = useMemo(() => 
      datesState.sort((a, b) => a.start.getTime() - b.start.getTime())
    , [datesState]);  

  const futureEvents = useMemo(() => datesState.filter(ev => {
    return (ev.start > new Date())
  }),[datesState])

  const sortedFutureEvents = useMemo(() => futureEvents.sort((a,b) => {
    return (a.start.getTime() - b.start.getTime())
  }),[futureEvents])

  const pastEvents = useMemo( () =>  datesState.filter(ev => {
      return ev.start < new Date()
     }), [datesState])
    
  const sortedPastEvents = useMemo(() =>  pastEvents.sort((a,b) => {
        return a.start.getTime() - b.start.getTime()
     }),[pastEvents])

  
     
  const fuelTypes = ["diesel", "petrol", "electric"]
  const seatsNumber = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
  const type = ["car", "truck"]
  const city = ["Vienna", "Linz", "Krems", "Villach", "Graz", "Gerasdorf"]

  const [carName, setCarName] = useState("")
  const [carPrice, setCarPrice] = useState(70)
  const [carType, setCarType] = useState(type[0])
  const [carCity, setCarCity] = useState(city[0])
  const [fuelVal, setFuelVal] = useState(fuelTypes[0])
  const [seats, setSeats] = useState(seatsNumber[4])
  const [luxus, setLuxus] = useState(false);
  const [automatic, setAutomatic] = useState(false);
  const [files, setFiles] = useState([]);
  const [helperText, setHelperText] = useState({name:"", price:""})
  const [errors, setErrors] = useState({ name: false, price: false });
  const [errorBeforeSubmit, setErrorBeforeSubmit] = useState(false)
  const [errorAfterSubmit, setErrorAfterSubmit] = useState(false)
  const [errorAfterSubmitMessage, setErrorAfterSubmitMessage] = useState("")
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [carImages,setCarImages] = useState([])
  const [fetchCarErrorMessage, setFetchCarErrorMessage] = useState("")
  const [updateLoading, setUpdateLoading] = useState(false)
  const [data, setData] = useState("")
  const [loadingCar, setLoadingCar] = useState(false)
  const [edit, setEdit] = useState(true)
  
 

  const { id } = useParams();

  useEffect(() => {
    window.scrollTo(0,0)
    setLoadingCar(true)
    setFetchCarErrorMessage("")

    const fetchCar = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/cars/singleCar/${id}`)
      
        setData(res.data)
        setCarName(res?.data?.name)
        setCarType(res?.data?.type)
        setCarCity(res?.data?.city)
        setCarPrice(res?.data?.price)
        setFuelVal(res?.data?.fuel)
        setSeats(res?.data?.seats.toString())
        setLuxus(res?.data?.luxus)
        setAutomatic(res?.data?.automatic)
        setCarImages(res?.data?.images)
        const dates = res?.data?.unavailable.map(date => {
            date.start = new Date(date.start)
            date.end = new Date (date.end)
            date.allday = new Date(date.end) - new Date(date.start) >= 86399000? true : false
            return date
        })
        localStorage.setItem("allEvents", JSON.stringify(dates)) 
        dispatch({type:"updatedEvents", payload: dates})
      } catch (err) {
        setFetchCarErrorMessage(err.message)
      } finally {
        setLoadingCar(false)
      }
    }
    
    setTimeout(() => {
      fetchCar()
    }, 2000)  

    return () => {
      console.log("cleanup function")
    dispatch({type:"deleteAllEvents"})
    } 

  }, [id, dispatch])

  console.log(data)
  console.log(datesState)
  

  const handleLuxusOption = useCallback(() => {
    setLuxus(prev => !prev);
  }, []);

  const handleAutomaticOption = useCallback(() => {
    setAutomatic(prev => !prev);
  }, []);


  const handleNameInputError= useCallback( (e) => {
    const value = e.target.value
    const inputName = e.target.name
    const regex = /^(?=.*[a-zA-Z])[a-zA-Z\s\d]{3,}$/
   
    if(regex.test(value)) {
      setErrors((prev) => ({...prev, [inputName]: false}) )
      setHelperText(prev => ({ ...prev, [inputName]: "" }))
     } else {
      setErrors(prev => ({ ...prev, [inputName]: true }));
      const errorMessage = "Min 3 characters. Cannot contain only numbers, special characters."
      setHelperText(prev => ({ ...prev, [inputName]: errorMessage }))
    }
  },[setErrors, setHelperText] )




  const handlePriceInputError = useCallback((e) => {
    if (e.target.value < 70 || e.target.value > 400) {
      setErrors(prev => ({ ...prev, price: true }));
      setHelperText(prev => ({ ...prev, price: "Price range from 70 to 400." }));
    } else {
      setErrors(prev => ({ ...prev, price: false }));
      setHelperText(prev => ({ ...prev, price: "" }));
    }
  }, [setErrors, setHelperText]);


  const [openFirst, setOpenFirst] = useState(false);
  const [openSecond, setOpenSecond] = useState(false);

  const handleClickOpenFirst = useCallback(() => {
    setOpenFirst(true);
  }, [])

  const handleCloseFirst = useCallback(() => {
    setOpenFirst(false);
  }, [])

  const handleClickOpenSecond = useCallback(() => {
    setOpenSecond(true);
    setOpenFirst(false) 
  }, [])

  const handleCloseSecond = useCallback(() => {
    setOpenSecond(false);
    setOpenFirst(true)

  }, [])

  

  
  useEffect(() => {
    const regex = /^(?=.*[a-zA-Z])[a-zA-Z\s\d]{3,}$/

    if(carPrice >= 70 && carPrice <= 400 && regex.test(carName) 
      && carType !== null && carCity !== null && fuelVal !== null && seats !== null
    ) {
      setErrorBeforeSubmit(false)
    } else {
      setErrorBeforeSubmit(true)
    }
  }, [carPrice,carName,carType,carCity, seats, fuelVal])

 

  
  const onFormSubmit = async (e) => {
    e.preventDefault();

    window.scrollTo(0, 0)
    setUpdateLoading(true);
    setErrorAfterSubmit(false)
    setShowSuccessMessage(false)
    setErrorAfterSubmitMessage("")

    setTimeout(async () => {
     
      const formData = new FormData(); 

      if(carImages.length) { 
        carImages.forEach((image) => {
          formData.append('images', image); 
        });
      } else {
        for (let i = 0; i < files.length; i++) {
          formData.append('uploadedFile', files[i]);
        }
      }   

      const isoDates = datesState.map(date => ({
        start: date.start.toISOString(),
        end: date.end.toISOString(),
        allDay: date.allDay
      }));

      formData.append("name", carName);
      formData.append("type", carType);
      formData.append("city", carCity);
      formData.append("fuel", fuelVal);
      formData.append("seats", Number(seats));
      formData.append("price", carPrice);
      formData.append("unavailable", JSON.stringify(isoDates));
      formData.append("luxus", luxus);
      formData.append("automatic", automatic);
      //console.log(formData)
      
      try {
        const postData = await axios.patch(
          `${process.env.REACT_APP_BACKEND_URL}/api/cars/update-car/${id}`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data"
            },
            withCredentials: true 
          }
        );
       // dispatch({ type: "deleteAllEvents" });
      
        setFiles([]);
        setData(postData.data.updatedCar)
        setCarName(postData?.data?.updatedCar?.name)
        setCarType(postData?.data?.updatedCar?.type)
        setCarCity(postData?.data?.updatedCar?.city)
        setCarPrice(postData?.data?.updatedCar?.price)
        setFuelVal(postData?.data?.updatedCar?.fuel)
        setSeats(postData?.data?.updatedCar?.seats.toString())
        setLuxus(postData?.data?.updatedCar?.luxus)
        setAutomatic(postData?.data?.updatedCar?.automatic)
        setCarImages(postData?.data?.updatedCar?.images)
        const dates = postData?.data?.updatedCar?.unavailable.map(date => {
            date.start = new Date(date.start)
            date.end = new Date (date.end)
            date.allday = new Date(date.end) - new Date(date.start) >= 86399000? true : false
            return date
        })
        localStorage.setItem("allEvents", JSON.stringify(dates)) 
        dispatch({type:"updatedEvents", payload: dates})
        setErrorBeforeSubmit(false);
        setShowSuccessMessage(true)
        setUpdateLoading(false)  
        setEdit(true)
        setTimeout(() => {
          setShowSuccessMessage(false)
        }, 4000 );
      } catch (err) {
        console.log(err)
        setErrorAfterSubmit(true)
        if(err?.response?.data && err?.response?.status === 401){
          setErrorAfterSubmitMessage(err.response.data) // Authentication.js - token
          setTimeout(() => {
            dispatch({type:"logout"})
            localStorage.removeItem("user")

            //navigate("/signin")
          }, 3000)
        } else if(err?.response?.data && err?.response?.status === 403) {
            setErrorAfterSubmitMessage(err.response.data) //Authentication.js - token
            setTimeout(() => {
              dispatch({type:"logout"})
              localStorage.removeItem("user")
            }, 3000)
        } else {
          setErrorAfterSubmitMessage(err.message)
        }
        
        setEdit(true)
      } finally {
        setUpdateLoading(false);   
      }
    }, 4000); 

  };  

  if(fetchCarErrorMessage){
    return (
      <Container id="main-container" disableGutters maxWidth="xl" style={{ 
        backgroundColor:"antiquewhite",display:"flex", flexDirection:"column", minHeight:"600px"}}
      >
        <Box sx={{bgcolor:"white", borderRadius:"20px", padding:"25px", margin:"10px", display:"flex",
          justifyContent:"center"}}>
            <ReportGmailerrorredIcon fontSize="large" sx={{alignSelf:"center", color:"#b71c1c"}} />
            <p className="error-paragraph">
            {fetchCarErrorMessage}
            </p>
        </Box>
      </Container>
    )
  } 


  return (
    <Container id="main-container" disableGutters maxWidth="xl" style={{ 
      backgroundColor:"antiquewhite",display:"flex", flexDirection:"column", minHeight:"600px"}}
    >
    {loadingCar?
      (
      <Box sx={{bgcolor:"white", borderRadius:"20px", padding:"25px", display:"flex",
       justifyContent:"center", margin:"20px 30px 20px 30px"}}
      >
        <FourSquare color="#d81b60" size="medium" text="" textColor="" />
        <p style={{marginLeft:"10px", fontSize:"18px",fontWeight:"800", color:theme.palette.primary.main}}>
        Loading car...
        </p>
      </Box>
    ) : data?
     (
      <div className="update-car">
      {updateLoading? (
        <Box sx={{bgcolor:"white", width:"100%", borderRadius:"20px", padding:"25px", display:"flex",
         justifyContent:"center"
        }}>
          <FourSquare color="#d81b60" size="medium" text="" textColor="" />
          <p style={{marginLeft:"10px", fontSize:"18px", color:theme.palette.primary.main,
          fontWeight:"800"}}>
          Updating car...
          </p>
        </Box>
      ) : showSuccessMessage? (
        <Box sx={{bgcolor:"white", borderRadius:"20px", padding:"25px", display:"flex",
        width:"100%", justifyContent:"center"}}>
          <CheckCircleOutlineIcon fontSize="large" color="primary" sx={{alignSelf:"center"}} />
          <p style={{marginLeft:"10px", fontSize:"18px", color:theme.palette.primary.main }}>
          Car updated successfully
          </p>
        </Box>
      ) : errorAfterSubmit? (
        <Box sx={{bgcolor:"white", borderRadius:"20px", padding:"25px", display:"flex",
          width:"100%", justifyContent:"center"}}>
          <ReportGmailerrorredIcon fontSize="large" sx={{alignSelf:"center", color:"#b71c1c"}} />
          <p className="error-paragraph">
          {errorAfterSubmitMessage}
          </p>
        </Box>
      )
      : (
      <Box component="section" 
        sx={{bgcolor:"white", borderRadius:"20px", padding: {xs:"10px", sm:"16px", lg:"20px"},
        boxShadow: "0 10px 6px -6px #777" }}
        autoComplete="off"
        onSubmit={onFormSubmit}
      >
        <h5 className="comp-title">UPDATE CAR</h5>
        <div style={{display:"flex", flexDirection:"column", alignItems:"center",
          borderBottom:"2px solid pink"}}
        >
          {data?.images?.length? 
          (
            <div>
              <img alt=''
                //src={`http://localhost:3000/images/uploaded/${data.images[0]}`} //also works
                 src={`${process.env.REACT_APP_BACKEND_URL}/uploads/${data.images[0]}`}
                //src={process.env.PUBLIC_URL + `/images/uploaded/${data.images[0]}`}
                className='single-car-pic'
                style={{width:"100px", marginTop:"-20px"}}
              />
              <p style={{margin:"-3px 0 0 0", fontWeight:"700"}}>{data.name}</p>
            </div>
          ) : (<p style={{margin:"-3px 0 0 0", fontWeight:"700"}}>{data.name}</p>)
          }
        </div>
        {edit && <button className="edit-button" onClick={() => setEdit(false)}>Edit car</button>}
   
        <Grid  container component="form" rowSpacing={5} sx={{backgroundColor:"white", marginTop:"0px"}}>
          <MyGrid item xs={12} s={6} md={3} lg={3} xl={3} >
            <ValidationTextField 
                label="Car Name"
                name="name"
                required
                variant="outlined"
                placeholder="Some car"
                size="small"
                value={carName}
                error={errors.name}
                disabled={edit}
                onChange={(e)=> {
                setCarName(e.target.value)
                handleNameInputError(e)
                }}
                helperText={helperText.name}
            />        
          </MyGrid>

          <MyGrid item xs={12} s={6} md={3} lg={3} xl={3}>
            <Autocomplete
                size='small'
                disablePortal
                options={type}
                value={carType}
                disabled={edit}
                isOptionEqualToValue={(option, value) => option === value}
                onChange={(e, newValue) => {
                setCarType(newValue)
                }}
                renderInput={(params) => <TextField size='small' {...params} label="Car type" />}
                sx={{
                '&.MuiAutocomplete-root': {
                    width: "150px",
                },
                '& .MuiFormLabel-root.MuiInputLabel-root': {
                    color:"black"
                },
                '& .MuiFormLabel-root.MuiInputLabel-root.Mui-disabled': {
                    color:"rgba(0, 0, 0, 0.38)"
                },
                '& .MuiOutlinedInput-root': {
                    '& fieldset': { 
                    border: carType? '2px solid black' : '2px solid #b71c1c',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor:"black"
                    }
                },
                }}    
                />
                {carType === null? <span style={{color:"#b71c1c", fontSize:"15px"}}>required</span> 
                : ""}  
          </MyGrid>

          <MyGrid item xs={12} s={6} md={3} lg={3} xl={3}>
            <Autocomplete
                size='small'
                disablePortal
                options={city}
                value={carCity}
                disabled={edit}
                isOptionEqualToValue={(option, value) => option === value}
                onChange={(e, newValue) => {
                setCarCity(newValue)
                }}
                renderInput={(params) => <TextField size='small' {...params} label="City" />}
                sx={{
                '&.MuiAutocomplete-root': {
                    width: "150px",
                },
                '& .MuiFormLabel-root.MuiInputLabel-root': {
                    color:"black"
                },
                '& .MuiFormLabel-root.MuiInputLabel-root.Mui-disabled': {
                    color:"rgba(0, 0, 0, 0.38)"
                },
                '& .MuiOutlinedInput-root': {
                    '& fieldset': { 
                    border: carCity? '2px solid black' : '2px solid #b71c1c',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor:"black"
                    }
                },
                }}    
                />
                {carCity === null? <span style={{color:"#b71c1c", fontSize:"15px"}}>required</span> 
                : ""}
          </MyGrid>
          
          <MyGrid item xs={12} s={6} md={3} lg={3} xl={3}>
            <Autocomplete
              size='small'
              disablePortal
              options={fuelTypes}
              value={fuelVal}
              disabled={edit}
              isOptionEqualToValue={(option, value) => option === value}
              onChange={(e, newValue) => {
                setFuelVal(newValue)
              }}
              renderInput={(params) => <TextField size='small' {...params} label="Fuel type" />}
              sx={{
                '&.MuiAutocomplete-root': {
                  width: "150px",
                },
                '& .MuiFormLabel-root.MuiInputLabel-root': {
                  color:"black"
                },
                '& .MuiFormLabel-root.MuiInputLabel-root.Mui-disabled': {
                  color:"rgba(0, 0, 0, 0.26)"
                },
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { 
                  border: fuelVal? '2px solid black' : '2px solid #b71c1c',
                  },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor:"black"
                  }
                },
                }}    
            />
              {fuelVal === null? <span style={{color:"#b71c1c", fontSize:"15px"}}>required</span> 
              : ""}
          </MyGrid>

          <MyGrid item xs={12} s={6} md={3} lg={2} xl={2} >
            <Autocomplete
              size='small'
              disablePortal
              options={seatsNumber}
              value={seats}
              disabled={edit}
              onChange={(e, newValue) => {
                setSeats(newValue)
              }}
              renderInput={(params) => <TextField size='small' {...params} label="Seats" />}
              sx={{
                '&': {
                  width: "130px",
                  [theme.breakpoints.down('370')]:{ maxWidth:'120px'}
                },
                '& .MuiFormLabel-root.MuiInputLabel-root': {
                  color:"black"
                },
                '& .MuiFormLabel-root.MuiInputLabel-root.Mui-disabled': {
                  color:"rgba(0, 0, 0, 0.26)"
                },
                '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  border: seats? '2px solid black' : '2px solid #b71c1c',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor:"black"
                    }
                },
                }}    
            />
            {seats === null? <span style={{color:"#b71c1c", fontSize:"15px"}}>required</span> 
            : ""}
          </MyGrid>

          <MyGrid item xs={12} s={6} md={2} lg={2} xl={2}>
            <ValidationTextField 
              label="Price"
              name="price"
              InputProps={{ inputProps: { min: 70, max: 400} }}
              value={carPrice}
              required
              variant="outlined"
              type="number"
              size="small"
              error = {errors.price}
              disabled={edit}
              onChange={(e)=> {
                setCarPrice(e.target.value)
                handlePriceInputError(e)
              }}
              helperText={helperText.price}
              sx={{width:"100px"}}
            />
          </MyGrid>
          
          <MyGrid item xs={12} s={6} sm={4} md={3} lg={3} xl={3}>
            <MuiIconButton variant="outlined" size="small" disabled={edit} endIcon={<CalendarMonthIcon />}
            onClick={handleClickOpenFirst} disableRipple
            >
            Unavailable dates
            </MuiIconButton>
          </MyGrid>

          <>
            <DialogWindow
              fullScreen={fullScreen}
              open={openFirst}
              onClose={handleCloseFirst}
              aria-labelledby="responsive-dialog-title"
            >
              <DialogActions sx={{justifyContent:"space-between", paddingBottom:"0px"}}>
                { sortedDates.length? (
                  <MuiColorButton 
                    size="small"
                    variant="contained"
                    onClick={handleClickOpenSecond}>Show all events
                  </MuiColorButton>
                ) : 
                <p>All events: {sortedDates.length}</p>
                }
                <span onClick={handleCloseFirst} style={{cursor:"pointer"}}>
                  <CancelIcon/>
                </span>
              </DialogActions>
              <DialogContent sx={{display:"flex", flexDirection:"column" }}>
                <ReactCalendar />
              </DialogContent> 
            </DialogWindow>

            <DialogWindow
              fullScreen={fullScreen}
              open={openSecond}
              onClose={handleCloseSecond}
              aria-labelledby="responsive-dialog-title"
              sx={{
                '&.MuiDialog-root .MuiDialog-paper':{padding:"10px"}
              }}
            >
              <DialogActions>
                <span onClick={handleCloseSecond}>
                  <CancelIcon/>
                </span>
              </DialogActions>
              <DialogContent sx={{display:"flex", flexDirection:"row", flexWrap:"wrap",
               maxWidth:"400px",  [theme.breakpoints.down('sm')]:{overflowY:"auto"} }}>

                <h5 style={{margin:"10px"}}>Past unavailable dates:</h5>
                <ul style={{listStyleType:"none", margin:"0px", padding: "15px"}}>
                {sortedPastEvents.map((ev,i) => {
                  return (
                    <li key={i} style={{marginBottom:"7px"}}>
                    {moment(ev.start).format("D.MM.YYYY")} &nbsp;
                    Time: {moment(ev.start).format("HH:mm")} - {moment(ev.end).format("HH:mm")} 
                    </li>
                  )
                })}
                </ul>

                <h5 style={{margin:"10px"}}>Future unavailable dates:</h5>
                {sortedFutureEvents.length? (
                  <ul style={{listStyleType:"none", margin:"0px", padding: "15px"}}>
                  {sortedFutureEvents.map((ev, i) => {
                  return (
                  <li key={i} style={{marginBottom:"7px"}}>
                    <MuiTooltip title="Delete" placement="top-start" slotProps={
                      { popper: {modifiers: [{name: 'offset', options: {offset: [0, -8],},
                    },],},}
                    }>
                    <DeleteForeverIcon style={{verticalAlign:"bottom", cursor:"pointer"}} 
                      onClick={()=> dispatch({type:"deleteEvent", payload: {start:ev.start}})}
                    />
                    </MuiTooltip>
                    {moment(ev.start).format("D.MM.YYYY")} &nbsp;
                    Time: {moment(ev.start).format("HH:mm")} - {moment(ev.end).format("HH:mm")} 
                  </li>
                  )
                  })}
                  </ul>
                ) : (<p style={{width:"100%", marginLeft:"10px"}}>No dates</p>)}  

                {sortedFutureEvents.length?
                  <div>
                  <MuiColorButton
                    size="small"
                    variant="contained"
                    onClick = {() => {
                      dispatch({type: "deleteOnlyFutureEvents"})
                    }}
                  >
                    Remove all future events
                  </MuiColorButton>
                </div> : "" }

              </DialogContent>
            </DialogWindow> 
          </>

          <MyGrid item xs={6} s={3} sm={4} md={2} lg={2} xl={2}>
            <FormControlLabel 
              control={<CustomCheckbox disableRipple 
              onChange={handleLuxusOption} 
              checked={luxus}
              disabled={edit}
              />} 
              label="Luxus car"
              labelPlacement="bottom"
              sx={{
              '&': {
                margin:"0px"
              },
          	  '& .MuiTypography-root': {
              lineHeight: '1.1 !important', 
              fontSize:'15px'
              }
              }}
            />
          </MyGrid>

          <MyGrid item xs={6} s={3} sm={4} md={2} lg={2} xl={2}    >
            <FormControlLabel 
              control={<CustomCheckbox disableRipple 
              onChange={handleAutomaticOption} 
              checked={automatic}
              />} 
              disabled={edit}
              label="Automatic"
              labelPlacement="bottom"
              sx={{
                '&': {
                margin:"0px"
              },
              '& .MuiTypography-root': {
              lineHeight: '1.1 !important', 
              fontSize:'15px'
              }
              }}
            />
          </MyGrid>
          
          {carImages.length > 0 ? (
          <Grid item xs={12} s={6} sm={6} md={6} lg={4} xl={4}
          sx={{[theme.breakpoints.down('450')]: {textAlign:"center"}}}
          > 
            <h4 className= {edit===true? "title-disabled" : ""}>IMAGES</h4>

            <div style={{display:"inline-flex", width:"fit-content"}}>
              <ul style={{display:"flex", flexDirection:"row", padding:"0px", margin:"0px"}}>
              {carImages.map((el, i) => {
               
                return (
                  <li key={i} className={edit? "update-img disabled-img": "update-img"}>
                    <CloseIcon 
                      fontSize="small"
                      sx={{cursor:"pointer", width: "0.8em", height:"0.8em"}}
                      aria-label="Delete"
                      titleAccess="Delete"
                      onClick={() => {
                      setCarImages(carImages.filter(img => img !== el))
                      }} 
                    />
                    <img alt=''
                      //src={process.env.PUBLIC_URL + `/images/uploaded/${carImages[0]}`}
                       src={`${process.env.REACT_APP_BACKEND_URL}/uploads/${carImages[0]}`}
                      className='single-car-pic'
                      style={{width:"80px", height:"80px", objectFit:"contain"}}
                    />
                  </li>
                )
              })}
              </ul>
            </div> 
          </Grid>
           ) : (
          <MyGrid item xs={12} s={6} sm={6} md={6} lg={3} xl={4}
          className={edit? "update-img disabled-img": "update-img"}
          sx={{[theme.breakpoints.up('900')]: {textAlign:"left"}}}>
            <InputFileUpload setFiles = {setFiles}/>
          </MyGrid>
          )
          }

          {files.length > 0 && 
          <Grid item xs={12} s={6} sm={6} md={6} lg={4} xl={4}
            sx={{[theme.breakpoints.down('450')]: {textAlign:"center"}}}
          >
            <div style={{display:"inline-flex", width:"fit-content"}}>
              <ul style={{display:"flex", flexDirection:"row", padding:"0px", margin:"0px"}}>
              {files.map((el, i) => {
                const fileURL = URL.createObjectURL(el)
                return (
                  <li key={i} style={{backgroundColor:"#ffecef", listStyleType:"none",
                    display:"flex", flexDirection:"column", alignItems:"flex-end",
                    padding:"5px", borderRadius:"5px",
                    marginRight:"3px"
                  }}>
                    <CloseIcon 
                      fontSize="small"
                      sx={{cursor:"pointer", width: "0.8em", height:"0.8em"}}
                      aria-label="Delete"
                      titleAccess="Delete"
                      onClick={() => {
                      setFiles(files.filter(file => file.name !== el.name))
                      }} 
                    />
                    <img src= {fileURL} key={i} alt=" " style={{width:"40px", height:"40px",
                    boxSizing:"border-box", border: "1px solid white", borderRadius:"5px", marginRight:"3px"
                    }} />
                  </li>
                )
              })}
              </ul>
            </div> 
          </Grid>
          }
          
          <MyGrid item xs={12} sx={{marginBottom:"15px", paddingTop:"0px !important", textAlign:"center"}}>
            <Button 
              variant="contained" 
              disabled={errorBeforeSubmit || edit}
              type="submit">
              Update car
            </Button>
          </MyGrid>
      </Grid>
    </Box>
      )} </div>) : (
      <Box sx={{bgcolor:"white", borderRadius:"20px", padding: {xs:"10px", sm:"16px", lg:"20px"},
          boxShadow: "0 10px 6px -6px #777", display:"flex", component:"section", margin:"10px",
          justifyContent:"center"}}>
        <ReportGmailerrorredIcon fontSize="large" sx={{alignSelf:"center", color:"#b71c1c"}} />
          <p className="error-paragraph">
          No car available
          </p>
        </Box>
    )}
    </Container>
  )
}

export default UpdateCar


 

