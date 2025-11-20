import TextField from '@mui/material/TextField';
import { styled } from '@mui/material/styles';
import { borderColor } from '@mui/system';


export const ValidationTextField = styled(TextField)(({ theme }) => ({
  maxWidth: "200px", 

  '& .MuiFormHelperText-root': {
    margin: "2px 0px 0px 0px",
    lineHeight: "1.3",
    maxWidth: "200px",
    [theme.breakpoints.down('xs')]: {
      maxWidth: "150px"},
  },
  
  '& .MuiInputLabel-outlined': {
    color: "black"
  },

  '& .MuiInputLabel-outlined.Mui-disabled': {
    color: "rgba(0, 0, 0, 0.26)"
  },
  '& .MuiInputLabel-root .MuiInputLabel-asterisk': {
    color: "black"
  },

  // When hover over a textfield - border remains black and 2px
  '& .MuiInputBase-root.MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
    border: "2px solid black"
  },

  '& .MuiInputBase-root.MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline': {
    border: "2px solid #b71c1c",
  },
  
  '& .MuiFormLabel-root.MuiInputLabel-root.Mui-error': {
    color: "#b71c1c !important"
  },
  
  '& .MuiFormLabel-asterisk.Mui-error': {
    color: "#b71c1c"
  },
  
  // Form label when focus on textfield
  '& .MuiFormLabel-root.MuiInputLabel-root.Mui-focused': {
    color: "black"
  },
  '& .MuiFormLabel-root.MuiInputLabel-root.Mui-disabled .MuiFormLabel-asterisk ': {
    color: "rgba(0, 0, 0, 0.26)"
  },
  // Border styling
  '& .MuiOutlinedInput-root': {
    '.MuiOutlinedInput-notchedOutline': {
      border: "2px solid black"
    },
     '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
      borderColor:"rgba(0, 0, 0, 0.26)"
     },
     '&.Mui-disabled:hover .MuiOutlinedInput-notchedOutline' : {
      borderColor:"rgba(0, 0, 0, 0.26)"
     },
    // When focus on textfield
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      border: "2px solid black",
      borderLeftWidth: "4px" // Keep border black when focused
    },
    // When focus on textfield and hover over it
    '&.Mui-focused:hover .MuiOutlinedInput-notchedOutline': {
      border: "2px solid black",
      borderLeftWidth: "4px"
    },
    // Border when error and focused
    '&.Mui-focused.Mui-error .MuiOutlinedInput-notchedOutline': {
      border: "2px solid #b71c1c"
    },
    '& input:valid + fieldset': {
      border: "2px solid black"
    },
  },
}));






