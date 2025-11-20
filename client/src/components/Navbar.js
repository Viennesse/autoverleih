
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
import MenuIcon from '@mui/icons-material/Menu';
import Container from '@mui/material/Container';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import logo from "../images/logo.png"
import { Link } from "react-router-dom";
import "./navbar.css"
import { useState } from 'react';
import { useUserContext } from '../context/UserContext';
import axios from 'axios';
import { signOut } from 'firebase/auth';
import { auth } from "../firebase/firebaseClient";

const pages = ['Products', 'Pricing', 'Blog'];
const settings = ['Profile', 'Account', 'Dashboard', 'Logout'];

function Navbar() {

  const {userState, dispatchUser} = useUserContext()

  const [anchorElNav, setAnchorElNav] = useState(null);
  const [anchorElUser, setAnchorElUser] = useState(null);

  const handleOpenNavMenu = (event) => {
    setAnchorElNav(event.currentTarget);
  };
  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleLogout = async () => {
    try {
        await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/users/logout`, {}, { withCredentials: true });
        await signOut(auth);
        localStorage.removeItem("user");
        setTimeout(() => {
          dispatchUser({ type: "logout" });
      }, 0);

    } catch (error) {
        console.error("Logout error:", error);
    }
};


//console.log(userState)
  return (
    <AppBar position="static" className="header" sx={{bgcolor:"primary.main"}}>
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          
          <Typography
            variant="h5"
            noWrap
            //component="a"
            href="#app-bar-with-responsive-menu"
            sx={{
              mr: 2,
              display: { xs: 'none', md: 'flex' },
              fontWeight: 900,
              letterSpacing: '.9rem',
              color: 'inherit',
              textDecoration: 'none',
            }}
          >
            
            <Link to='/'>
              <img src={logo} alt='logo' className='logo-img'/>
            </Link>
        
          </Typography>

          <Box sx={{ flexGrow: 1, display: { xs: 'flex', md: 'none' } }}  className="boxMen">
            <IconButton
              size="large"
              aria-label="account of current user"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleOpenNavMenu}
              color="inherit"
            >
              <MenuIcon />
            </IconButton>
            <Menu
              id="menu-appbar"
              anchorEl={anchorElNav}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left'
               
              }}
              keepMounted
              transformOrigin={{
                vertical: 'top',
                horizontal: 'left',
              }}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              sx={{
                display: { xs: 'block', md: 'none' },
              }}
            >
              {pages.map((page) => (
                <MenuItem key={page} onClick={handleCloseNavMenu}>
                  <Typography textAlign="center">{page}</Typography>
                </MenuItem>
              ))}
            </Menu>
          </Box>

          <Typography
            variant="h5"
            noWrap
            component="a"
            href="#app-bar-with-responsive-menu"
            sx={{
              mr: 2,
              display: { xs: 'flex', md: 'none' },
              flexGrow: 1,
              fontWeight: 900,
              letterSpacing: '.7rem',
              textDecoration: 'none',
              
            }}
          >
            <img src={logo} height={70} width={100} alt='img'/>
          </Typography>

          <Box sx={{ flexGrow: 1, justifyContent:"center", display: { xs: 'none', md: 'flex' } }}>
            {pages.map((page) => (
              <Button
                key={page}
                onClick={handleCloseNavMenu}
                sx={{ my: 2, color: 'white', display: 'block', fontSize:"16px",
                fontWeight: 500, letterSpacing: 0.7 }}
              >
                {page}
              </Button>
            ))}
           
          </Box>

          <Box sx={{ flexGrow: 0 }}>

            {userState? (
              <div>
                <p>{userState.email}</p>
                <p onClick={handleLogout}>Logout</p>
              </div>
            ) : (
            <div style={{display:"inline-flex", marginRight:"13px"}}>
              <Link to="/signup" style={{textDecoration:"none", fontWeight:"800", color:"black"}}>
                <span style={{marginRight:"15px"}}>SignUp</span>
              </Link>
              <Link to="/signin" style={{textDecoration:"none", fontWeight:"800", color:"black"}}>
                <span>Login</span>
              </Link>
            </div>)

            }
            <Tooltip title="Open menu">
              <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                <Avatar className='avatar' sx={{ bgcolor: "black" }} >
                </Avatar>
              </IconButton>
            </Tooltip>
            <Menu
              sx={{ mt: '45px' }}
              id="menu-appbar"
              anchorEl={anchorElUser}
              anchorOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              keepMounted
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              open={Boolean(anchorElUser)}
              onClose={handleCloseUserMenu}
            >
              {settings.map((setting) => (
                <MenuItem key={setting} onClick={handleCloseUserMenu}>
                  <Typography textAlign="center">{setting}</Typography>
                </MenuItem>
              ))}
            </Menu>
          </Box>
        </Toolbar>
      </Container>
      
    </AppBar>
    
  );
}
export default Navbar


