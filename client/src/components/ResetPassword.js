import React, { useState } from 'react';
import axios from "axios";
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import MuiCard from '@mui/material/Card';
import { styled } from '@mui/material/styles';
import { useSearchParams } from 'react-router-dom';


const CustomTextField = styled(TextField)(({ theme }) => ({
    '& .MuiOutlinedInput-root': {
     '.MuiOutlinedInput-notchedOutline': {
       border: "2px solid #d81b60",
       borderRadius:"20px"
     },
     '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
       border: "4px solid #d81b60",
     },
   },
   '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: "#d81b60"
   } 
   }));

  const Card = styled(MuiCard)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'center',
  width: '100%',
  padding: theme.spacing(3),
  gap: theme.spacing(2),
  margin: 'auto',
  boxShadow:
    'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',
  [theme.breakpoints.up('sm')]: {
    width: '450px',
  },
}));

const ResetPasswordContainer = styled(Stack)(({ theme }) => ({
  padding: theme.spacing(2),
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4),
  },
}));



export default function ResetPassword() {

    const [searchParams] = useSearchParams();

    const [password, setPassword] = useState("")
    const [passwordError, setPasswordError] = useState(false);
    const [passwordErrorMessage, setPasswordErrorMessage] = useState('');
    const [confirmPassword, setConfirmPassword] = useState("")
    const [confirmPasswordError, setConfirmPasswordError] = useState(false)
    const [confirmPassErrorMessage, setConfirmPassErrorMessage] = useState("")
    const [successMsgAfterSubmit, setSuccessMsgAfterSubmit] = useState("")
    const [errorMsgAfterSubmit, setErrorMsgAfterSubmit] = useState("")
  
 
  //const {userState, dispatchUser} = useUserContext()

  const validatePassword = (e) => {
    const passwordValue = e.target.value
    setPassword(passwordValue)
    const regex = /^(?=.*[\W])(?=.*[\w]).{6,}$/;

    if (!passwordValue.length || !regex.test(passwordValue) ) {
      setPasswordError(true);
      setPasswordErrorMessage(`Password must be at least 6 characters long and contain at least
        one special character.`);
    } else {
      setPasswordError(false);
      setPasswordErrorMessage('');
    }
  }

  const validateConfirmedPassword = (e) => {
    const confirmPasswordValue = e.target.value
    const regex = /^(?=.*[\W])(?=.*[\w]).{6,}$/;
    setConfirmPassword(confirmPasswordValue)
    if(!regex.test(confirmPasswordValue)) {
      setConfirmPasswordError(true)
      setConfirmPassErrorMessage(`Password must be at least 6 characters long and contain at least
          one special character.`)
  }else if(confirmPasswordValue !== password) {
        setConfirmPasswordError(true)
        setConfirmPassErrorMessage("Passwords are not the same.")
    } else {
        setConfirmPasswordError(false)
        setConfirmPassErrorMessage("")
    }
  }

  const handleSubmitResetPassword = async (event) => {
    event.preventDefault();

    setErrorMsgAfterSubmit("")
    setSuccessMsgAfterSubmit("")

    const token = searchParams.get('token');
   
    try{
        const data = await axios.patch(`${process.env.REACT_APP_BACKEND_URL}/api/users/reset-password`, {token, password})
        console.log(data)
        setSuccessMsgAfterSubmit(data?.data?.message)  
        setPassword("")
        setConfirmPassword("")
    } catch(err) {
        //console.log(err)
        if(err?.response?.data) {
          setErrorMsgAfterSubmit(err.response.data.message)
        } else {
          setErrorMsgAfterSubmit(err?.message)
        }
        
  };
}


  return (
      <div>
      <ResetPasswordContainer direction="column" justifyContent="space-between">
        <Card variant="outlined"> 
          <Typography
            component="h1"
            variant="h4"
            sx={{ width: '100%', textAlign:"center", fontSize: "clamp(1rem, 2.0vw, 2rem)" }}
          >
            Reset password
          </Typography>
          <Box
            component="form"
            onSubmit={handleSubmitResetPassword}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
          >
             <FormControl>
              <FormLabel htmlFor="password" sx={{marginLeft:"10px"}}>Password</FormLabel>
              <CustomTextField
                require
                size='small'
                name="password"
                placeholder="••••••"
                id="password"
                variant="outlined"
                error={passwordError}
                helperText={passwordErrorMessage}
                value={password}
                onChange={(e)=> validatePassword(e)}
              />
            </FormControl>
            <FormControl>
              <FormLabel htmlFor="confirm-password" sx={{marginLeft:"10px"}}>Confirm password</FormLabel>
              <CustomTextField
                require
                size='small'
                name="password-repeat"
                placeholder="••••••"
                id="confirm-password"
                variant="outlined"
                error={confirmPasswordError}
                helperText={confirmPassErrorMessage}
                value={confirmPassword}
                onChange={(e)=> validateConfirmedPassword(e)}
             
              />
            </FormControl>
            
            <Button
              type="submit"
              disabled={passwordError || confirmPasswordError || !password.length || !confirmPassword.length }
              fullWidth
              variant="contained"
              sx={{borderRadius:"20px", marginTop:"15px"}}
            >
              Reset password
            </Button>
          </Box>
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {successMsgAfterSubmit && (<p style={{background:"#ffe6eb", margin:"0px", padding:"5px",
             borderRadius:"4px", color:"black", fontWeight:"700"}}>{successMsgAfterSubmit}</p>)}
            {errorMsgAfterSubmit && (<p style={{background:"#ffe6eb", color:"#c51515", marginTop:"0px", 
            marginBottom:"0px", fontWeight:"600", padding:"5px"}}>
            {errorMsgAfterSubmit}
            </p>)}
            
          </Box>
        </Card>
        
      </ResetPasswordContainer>
      </div>
   
  );
}
