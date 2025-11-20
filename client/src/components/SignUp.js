import React, { useEffect, useState } from 'react';
import axios from "axios";
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import MuiCard from '@mui/material/Card';
import { styled } from '@mui/material/styles';
import { GoogleIcon, FacebookIcon} from './CustomIcons';



const CustomTextField = styled(TextField)(({ theme }) => ({
    '& .MuiOutlinedInput-root': {
     '.MuiOutlinedInput-notchedOutline': {
       border: "2px solid #d81b60",
       borderRadius:"20px"
     },
     // When focus on textfield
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

const SignUpContainer = styled(Stack)(({ theme }) => ({
  padding: theme.spacing(2),
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4),
  },
}));



export default function SignUp(props) {

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [emailError, setEmailError] = useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [passwordErrorMessage, setPasswordErrorMessage] = useState('');
  const [errorAfterSubmit, setErrorAfterSubmit] = useState("")
  const [confirmationMessage, setConfirmationMessage] = useState("")
  const [disabledButton, setDisabledButton] = useState(true)
  


 

  const validateEmail = (e) => {
    const emailValue = e.target.value
    setEmail(emailValue)
    if (!emailValue.length || !/\S+@\S+\.\S+/.test(emailValue)) {
        setEmailError(true);
        setEmailErrorMessage('Please enter a valid email address.');
      } else {
        setEmailError(false);
        setEmailErrorMessage('')
      }
  }


  const validatePassword = (e) => {
    const passwordValue = e.target.value
    setPassword(passwordValue)
    const regex = /^(?=.*[\W])(?=.*[\w]).{6,}$/;

    if (!passwordValue || !regex.test(passwordValue) ) {
      setPasswordError(true);
      setPasswordErrorMessage(`Password must be at least 6 characters long and contain at least
        one special character.`);
    } else {
      setPasswordError(false);
      setPasswordErrorMessage('');
    }
  }

  useEffect(() => {
    if(email.length > 6 && password.length >= 6 && !emailError && !passwordError) {
      setDisabledButton(false)
    } else setDisabledButton(true)
  }, [email,password, emailError,passwordError])

  const handleSubmit = async (event) => {
    event.preventDefault();

    if ( emailError || passwordError) {
      event.preventDefault();
      return;
    }

    setErrorAfterSubmit("")
    setConfirmationMessage("")
   
    const formData = new FormData(event.currentTarget); // pick all the fields in form with name attr
    try{
        const data = await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/users/signup`,  formData,
            {
              headers: {
                "Content-Type": "application/json"
              },
            
            })
        //console.log(data)
        setConfirmationMessage(data.data)
        setEmail("")
        setPassword("")
    } catch(err) {
      //console.log(err)
        setErrorAfterSubmit(err.message)
        setConfirmationMessage("")
    }
  };


  return (
      <SignUpContainer direction="column" justifyContent="space-between">
        <Card variant="outlined"> 
          <Typography
            component="h1"
            variant="h4"
            sx={{ width: '100%', textAlign:"center", fontSize: "clamp(1rem, 2.0vw, 2rem)" }}
          >
            Sign up
          </Typography>
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
          >
            <FormControl>
              <FormLabel htmlFor="email" sx={{marginLeft:"10px"}}>Email</FormLabel>
              <CustomTextField
                required
                size='small'
                id="email"
                placeholder="your@email.com"
                name="email"
                autoComplete="email"
                variant="outlined"
                error={emailError}
                helperText={emailErrorMessage}
                value={email}
                onChange={(e)=>validateEmail(e)}
              />
            </FormControl>
            <FormControl>
              <FormLabel htmlFor="password" sx={{marginLeft:"10px"}}>Password</FormLabel>
              <CustomTextField
                required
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
            {
              confirmationMessage? (
                <p style={{background:"#ffeaee", fontSize:"17px", fontWeight:"700", 
                padding:"5px"}}>{confirmationMessage}</p>
              ) :
              errorAfterSubmit? (
              <p style={{background:"#ffeaee",color:"#b71c1c", margin:"0px",
              padding:"5px"}}>{errorAfterSubmit}</p>

              ) : ("")
            }
            <Button
              type="submit"
              disabled={disabledButton}
              fullWidth
              variant="contained"
              sx={{borderRadius:"20px", marginTop:"15px"}}
            >
              Sign up
            </Button>
          </Box>
          <Divider>
            <Typography sx={{ color: 'text.secondary' }}>or</Typography>
          </Divider>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => alert('Sign up with Google')}
              startIcon={<GoogleIcon />}
            >
              Sign up with Google
            </Button>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => alert('Sign up with Facebook')}
              startIcon={<FacebookIcon />}
            >
              Sign up with Facebook
            </Button>
            <Typography sx={{ textAlign: 'center' }}>
              Already have an account?{' '}
              <Link
                href="/material-ui/getting-started/templates/sign-in/"
                variant="body2"
                sx={{ alignSelf: 'center' }}
              >
                Sign in
              </Link>
            </Typography>
          </Box>
        </Card>
        
      </SignUpContainer>
   
  );
}
