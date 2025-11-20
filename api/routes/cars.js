import express from "express";
const router = express.Router()
import { upload } from "../middleware/multer.js";
import {createCar, updateCar, getSingleCar, getAllCars, searchCars, deleteCar } from "../controllers/car.js";
import { verifyUser } from "../middleware/Authorization.js";


//POST-> create car
router.post("/add-car", upload.array('uploadedFile', 6), createCar)

//PATCH-> update car
router.patch("/update-car/:id", /* verifyUser,*/ upload.array('uploadedFile', 6), updateCar)

//GET all cars
router.get("/allCars", getAllCars)

//GET -> search cars according to user
router.get("/search", searchCars)

// GET -> get single car
router.get("/singleCar/:id", getSingleCar )

router.delete("/delete-car/:id", deleteCar) 




export default router


