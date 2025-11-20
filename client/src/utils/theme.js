import { createTheme } from '@mui/material/styles';
import {cyan, lightBlue, pink , red} from '@mui/material/colors';




const theme = createTheme({
  palette: {
    primary: {
      main: pink[600], 
      light: pink["A100"],
    },
    secondary: {
      main: cyan[400],  
      light: cyan[300], 
    },
    warning: {
      main:red[500]
    },
    error: {
      main: red[900]
    },
    info: {
      main: lightBlue[600]
    },
    success: {
      main: pink["A200"]
    }
  },

  typography: {
    fontFamily: [
      'Nunito Sans',
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Segoe UI Symbol"',
    ].join(','),

    fontSize:15,
    h1: {
      fontSize: 20,
      '@media (min-width:600px)': {
        fontSize: '20px'
    }, 
    '@media screen and (max-width:599px) and (min-width:1px)': {
      fontSize: '17px'
    }
    },
    h2: {
      fontSize: 18,
      '@media (min-width:600px)': {
        fontSize: '18px'
    }, 
    '@media screen and (max-width:599px) and (min-width:1px)': {
      fontSize: '15px'
    }
    },
    h3: {
      fontSize: 17
    },
    h4: {
      fontSize: 16
    },
    h5: {
      fontSize: 15,
      fontWeight: 900
    },
    h6: {
      fontSize: 14
    },
    p: {
      fontSize: 15
    },
  },
  
  breakpoints: {
    values: {
      xs: 0,      
      s: 450,   // Custom breakpoint
      sm: 600,    
      md: 900,    
      lg: 1200,   
      xl: 1536,   
    },
  },

  components: {
    MuiToggleButtonGroup:{
      styleOverrides: {
        grouped: {
          '&:not(:last-of-type)':{
            marginRight: "30px",
            borderRadius: "50vmin",
            fontSize: "14px",
            height: "2.5rem",
            border: "none"
          },
          '&:not(:first-of-type)' :{
            borderRadius: "50vmin",
            border: "none",
            fontSize: "14px",
            height:"2.5rem"
          }
        },
      }
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          '&.not-selected': {
            color: 'black',
            backgroundColor: '#dcdcdc',
            '&:hover': {
              backgroundColor:'#e8e8e8'
            }
          },
            '&.Mui-selected': {
              color: 'white',
              backgroundColor: 'black',
              '&:hover': {
                backgroundColor: 'black'
              }
            },
            
          },
        },
      },
  },

});

export default theme


