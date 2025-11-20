import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import OutlinedInput from '@mui/material/OutlinedInput';
import axios from 'axios';
import { useState } from 'react';

function ForgotPassword({ open, handleClose }) {

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = useState('');
  const [message, setMessage] = useState('');

  
  const validateEmail = (e) => {
    const emailValue = e.target.value
    setEmail(emailValue)
    if (!emailValue || !/\S+@\S+\.\S+/.test(emailValue)) {
        setEmailError(true);
        setEmailErrorMessage('Please enter a valid email address.');
      } else {
        setEmailError(false);
        setEmailErrorMessage('')
      }
  }

const submitResetPassword = async (e) => {
  e.preventDefault()
  e.stopPropagation()
  setMessage("")
    try{
      const response = await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/users/forgot-password`, {email})
      console.log(response)
      setEmail("")
      setMessage(response?.data?.message)
    } catch (error) {
      console.log(error)
      if(error?.response?.data) {
        setMessage(error.response.data.message)
      } else {
        setMessage(error?.message)
      }
    }
}

  return (
    <div>
    <Dialog
      open={open}
      onClose={()=> {
        handleClose()
        setEmail("")
        setMessage("")
        }}
      PaperProps={{
        component: 'form',
       /* onSubmit: (event) => {
          event.preventDefault();
          handleClose();
        }*/
        onSubmit: submitResetPassword,
        sx: { backgroundImage: 'none', overflowX:'hidden', padding:'15px', alignItems:'center' },
      }}
    >
      <DialogTitle>Reset password</DialogTitle>
      <DialogContent
        sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}
      >
        <DialogContentText>
          Enter your account&apos;s email address, and we&apos;ll send you a link to
          reset your password.
        </DialogContentText>
        <OutlinedInput
          //autoFocus
          required
          margin="dense"
          id="email"
          name="email"
          label="Email address"
          placeholder="Email address"
          type="email"
          fullWidth
          value={email}
          error={emailError}
          onChange={(e) => validateEmail(e)}
        />
        <>
        {emailErrorMessage && (<p style={{color:"#c51515", marginTop:"-10px", marginBottom:"0px"}}>
        {emailErrorMessage}
        </p>)}
        </>
      </DialogContent>
      <DialogActions sx={{ pb: 3, px: 3 }}>
        <Button onClick={()=> {
          handleClose()
          setEmail("")
          }}>Cancel</Button>
        <Button variant="contained" disabled={emailError} type="submit">
          Continue
        </Button>
      </DialogActions>
      <DialogContentText>
      <>
        {message && (
          <p style={{background:"#ffe6eb", margin:"0px", padding:"5px", borderRadius:"4px", color:"black"}}>
        {message}
        </p>
        )}  
      </> 
      </DialogContentText>
    </Dialog>
    </div>
  );
}


export default ForgotPassword;