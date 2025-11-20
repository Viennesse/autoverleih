import { styled } from '@mui/material/styles';
import Button from '@mui/material/Button';





export const MuiIconButton = styled(Button)(({ theme }) => ({
    textTransform:"none",
    lineHeight:"1.3",
    fontSize:"15px",
    color:"black",
    border:"2px solid black",
    padding:"7px",
    '&:hover':{
      border:"2px solid black",
      backgroundColor:"white"
    }
  }));