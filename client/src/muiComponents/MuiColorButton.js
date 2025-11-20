import { styled } from '@mui/material/styles';
import Button from '@mui/material/Button';





export const MuiColorButton = styled(Button)(({ theme }) => ({
    color: "white",
    textTransform:"none",
    lineHeight:"1.3",
    fontSize:"15px",
    backgroundColor: theme.palette.primary.light,
    marginLeft: "10px",
    marginBottom:"10px",
    boxShadow:"none",
    '&:hover': {
    backgroundColor: theme.palette.primary.light,
    boxShadow:"none"
  }, 
  }));