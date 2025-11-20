import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import {ThemeProvider } from '@mui/material/styles';
import { AvailabilityContextProvider } from "./context/CarAvailabilityContext";
import { UserContextProvider } from "./context/UserContext";
import theme from "./utils/theme";
import "./app.css"
import Home from "./pages/Home";
import UpdateCar from "./components/UpdateCar";
import SignUp from "./components/SignUp";
import Login from "./components/Login";
import ConfirmEmail from "./components/ConfirmEmail";
import ResetPassword from "./components/ResetPassword";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import useRefreshFirebaseSession from "./firebase/useRefreshFirebaseSession";

const queryClient = new QueryClient();

function App() {

useRefreshFirebaseSession()


  return (
    <QueryClientProvider client={queryClient}>
      <UserContextProvider>
        <AvailabilityContextProvider>
          <ThemeProvider theme={theme}>
            <div className="App">
              <BrowserRouter>
                <Navbar />
                <Routes>
                  <Route path="/" element={<Home />} />
              
                  <Route path="/update/:id" element={<UpdateCar/>} />

                  <Route path="/signup" element={<SignUp />} />
                  <Route path="/signin" element={<Login />} />

                  <Route path="/confirm-email" element={<ConfirmEmail />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  
                  
                </Routes>
              </BrowserRouter> 
            </div>
          </ThemeProvider>
        </AvailabilityContextProvider>
      </UserContextProvider>
    </QueryClientProvider>
  );
}

export default App;






