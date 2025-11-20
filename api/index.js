import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { Server } from 'socket.io';
import { createServer } from 'http';
//import authRoute from "./routes/auth.js";
import usersRoute from "./routes/users.js";
import carsRoute from "./routes/cars.js";
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000', // Frontend origin
    methods: ['GET', 'POST', 'DELETE', 'PATCH','PUT'],
  },
});

// MongoDB
const connect = async () => {
  try {
    await mongoose.connect(process.env.MONGO);
    console.log("Connected to mongoDB.");
  } catch (error) {
    console.error(error);
    throw error;
  }
};


  
mongoose.connection.on("disconnected", () => {
  console.log("mongoDB disconnected!");
});




const allowedOrigins = ["http://localhost:3000", "http://localhost:5173"];



app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));


// we join the path to get to client-> public->images->uploaded under localhost:1000/uploads/imagename
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

//uses /uploads route to serve static files from the uploads folder on backend on frontend:
//  http://localhost:1000/uploads/${img}
app.use('/uploads', express.static(path.join(__dirname, './uploaded/carImages')));



app.use(express.json());
app.use(cookieParser());
express.urlencoded({ extended: true })

// Attach the Socket.IO instance
app.use((req, res, next) => {
  req.io = io; 
  next();
});

//app.use("/api/auth", authRoute);
app.use("/api/users", usersRoute);
app.use("/api/cars", carsRoute); 

// Obsługa błędów
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || "Something went wrong";
  res.status(status).json({
    success: false,
    status,
    message,
    stack: err.stack,
  });
});


io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});


server.listen(1000, () => {
  connect();
  console.log("Server running :)");
});




