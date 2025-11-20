import SearchCar from '../components/SearchCar.js';
import Container from '@mui/material/Container';
import "../app.css"
import AllCars from '../components/AllCars.js';
import AddCar from '../components/AddCar.js';



const Home = () => {


  return (
    <Container id="main-container" disableGutters maxWidth="xl" style={{ 

     backgroundColor:"antiquewhite",
      display:"flex", flexDirection:"column"
    }}>
      <AddCar />
      <AllCars />
      <SearchCar />
      
    </Container>

  )
}

export default Home


