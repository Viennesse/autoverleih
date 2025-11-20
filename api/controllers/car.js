import { Car } from "../models/CarModel.js";
import { createError } from "../middleware/createError.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// POST -> add new car
export const createCar = async (req, res, next) => {
  const files = req.files;
  console.log(files)
  const fileNames = files.map((file) => file.filename);

  let unavailable;
  if (req.body.unavailable) {
    unavailable = JSON.parse(req.body.unavailable);
  }

  try {
    const car = await Car.create({
      images: [...fileNames],
      ...req.body,
      unavailable,
    });
    if (!car) return next(createError(401, "No car created"));
   
    //Websocket
      req.io.emit('carAdded', car);
      return res.status(200).json(car); 

  } catch (error) {
    next(error);
  }
};


//PATCH -> update car
export const updateCar = async (req,res,next) => {

  const { id } = req.params;
  const files = req.files
  const fileNames = files.map(file => {
    return file.filename
  })
  console.log("FILENAMES: ", fileNames, typeof fileNames)
  console.log("IMAGES: ", req.body.images, typeof req.body.images)

  let unavailable
  if(req.body.unavailable) {
    unavailable = JSON.parse(req.body.unavailable)
  }

 
  const updatedImages = [
    ...(Array.isArray(req.body.images) ? req.body.images : req.body.images ? [req.body.images] : []),
    ...fileNames, // Handle uploaded files separately
  ];

  console.log("UPDATED IMAGES: ", updatedImages)
  //console.log(`REQ images: ${req.body.images}`)
  //console.log(Array.isArray(req.body.images))

  try {

    const existingCar = await Car.findById(id);
    if (!existingCar) return next(createError(404, "Car not found"));
     const existingImages = existingCar.images || [];

    // 🔥 Usuń zdjęcia, które były wcześniej, ale ich już nie ma w updatedImages
    const removedImages = existingImages.filter(
      (img) => !updatedImages.includes(img)
    );

    removedImages.forEach((img) => {
      const filePath = path.join(__dirname, "../uploaded/carImages", img);
      fs.unlink(filePath, (err) => {
        if (err) {
          console.error(`❌ Błąd przy usuwaniu pliku ${img}:`, err.message);
        } else {
          console.log(`🗑️ Usunięto plik: ${img}`);
        }
      });
    });



    const updatedCar = await Car.findByIdAndUpdate(id,
      {...req.body,images: updatedImages, unavailable},
      {new:true}
    )
    if(!updatedCar) return next(createError(400, "Failed to update car"))
   
   res.status(200).json({updatedCar})

  } catch(error) {
    return res.status(500).json({error: error.message})
  }
}


// GET -> show all cars
export const getAllCars = async(req,res, next) => {

  try {
    const cars = await Car.find({})
    if(!cars.length) return next(createError(400, "No cars found"))
    res.status(200).json(cars)
  } catch(error) {
    next(error)
  }

}

//GET SINGLE CAR
export const getSingleCar = async (req, res, next) => {
  try{
    const car = await Car.findById(req.params.id)
    if(!car) return next(createError(400, "Car didn't found"))
    res.status(200).json(car)
  } catch(err) {
    next(err)
  }
}


// GET -> search cars according to user 
export const searchCars = async (req,res,next) => {
  
  const city = req.query.city
  const type = req.query.type
  const automatic = JSON.parse(req.query.automatic)

  const start = req.query.start
  const end = req.query.end
  
  try {
    const cars = await Car.find({
      type, city, automatic: automatic,
      unavailable: {
        $not: {
          $elemMatch: {
            start: { $lt: new Date(end) },
            end: { $gt: new Date(start) } 
          }
        }} 
    })
    if(!cars.length) {
      return res.status(200).json("No cars found matching your criteria")
    }
    return res.status(200).json(cars) 
  } catch(err) {
    next(err)
  }
}



//Delete Car
export const deleteCar = async (req, res, next) => {
  const { id } = req.params;

  try {
    const car = await Car.findByIdAndDelete(id);
    if (!car) return next(createError(404, "Car not found"));

    // Remove images from the filesystem
    car.images.forEach((img) => {
      const filePath = path.join(__dirname, "../uploaded/carImages", img);
      fs.unlink(filePath, (err) => {
        if (err) {
          console.error(`❌ Error deleting file ${img}:`, err.message);
        } else {
          console.log(`🗑️ Deleted file: ${img}`);
        }
      });
    });

    //Websocket
    //req.io.emit('carDeleted', id);
    
    res.status(200).json({ message: "Car deleted successfully" });
  } catch (error) {
    next(error);
  }
};


