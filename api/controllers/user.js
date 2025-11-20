import { User } from "../models/User.js";
//import { createError } from "../middleware/createError.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"
import { sendConfirmationEmail } from "../middleware/emailService.js";
import { sendPasswordResetEmail } from "../middleware/emailService.js";
import admin from 'firebase-admin';
import { cert } from 'firebase-admin/app';
import serviceAccount from '../config/car-app-4d9c7-firebase-adminsdk-fbsvc-4275939855.json' assert {type:'json'}


admin.initializeApp({
    credential: cert(serviceAccount),
  });


//POST: register (signup) new user
export const registerUser = async (req,res,next) => {
    const email = req.body.email
    try {
        const existingUser = await User.findOne({ email });

         // If the user already exists and email is confirmed
         if (existingUser && existingUser.isEmailConfirmed) {
            return res.status(200).json('Email already registered. Please log in.');
        }
        // If user exists and has not confirmed their email
        if (existingUser && !existingUser.isEmailConfirmed) {
            const token = jwt.sign({id: existingUser._id}, process.env.JWT_SECRET, {expiresIn:"1d"})
            sendConfirmationEmail(email, token)
            return res.status(200).json('Email already exists, but is not confirmed. Please check your inbox to confirm your email.');
        }
        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync(req.body.password, salt)
        const newUser = new User({...req.body, password: hash})
       
        await newUser.save()

        const token = jwt.sign({id: newUser._id}, process.env.JWT_SECRET, {expiresIn:"1d"})
        sendConfirmationEmail(email, token)
        res.status(200).json('Please check your email to confirm your account.')
  } catch(err) {
        next(err)
    }
}

//PATCH:  confirm email after registration new user
export const confirmNewUserEmail = async (req,res, next) => {
    const {token} = req.body
    
    if (!token) {
        return res.status(400).json({ message: 'Token is required.' });
      }
    try {
        //checking if token send as query parameter is equal JWT_SECRET
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const user = await User.findById(decoded.id)
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
          }
      
        if (user.isEmailConfirmed) {
        return res.status(400).json({ message: 'Email already verified. You can login to your account.' });
        }

          user.isEmailConfirmed = true;
          await user.save();
          res.status(200).json({ message: 'Email confirmed. You can now login to your account.' });
    } catch(err) {
        if (err.name === 'TokenExpiredError') {
            // Handle token expiration case
            return res.status(401).json({ message: `Token expired. SignUp with 
                your email again and check your inbox to confirm your registration.`})
            }
        return res.status(400).json({message:'Token invalid or expired.'})
    }
}

//POST: login user
export const login = async (req,res,next) => {
    try{
        const user = await User.findOne({email: req.body.email})
        if(!user) return res.status(404).json("User doesn't exist.")
    
        const isPasswordCorrect = await bcrypt.compare(req.body.password, user.password)
        if(!isPasswordCorrect) return res.status(400).json("Incorrect password")
        
        
        const token = jwt.sign({id:user._id, isAdmin:user.isAdmin}, process.env.JWT_SECRET,
            { expiresIn: '2m' } 
        )  

        if(user && !user.isEmailConfirmed) {
            sendConfirmationEmail(req.body.email, token)
            return res.status(200).json({message: `Your account exists, but you haven't confirmed it.
                Confirmation email has been sent. Check your inpost.`})
        }

        // auth-token used in Authorization.js middleware
        return res.cookie("auth-token", token,  {
            httpOnly: true,
            expires:  new Date(Date.now() + 400 * 24 * 60 * 60 * 1000) // 400 days from now
          }).status(200).json({email: user.email, isAdmin: user.isAdmin, message:"User successfully logged in"})
    } catch(err) {
       next(err)
    }
}

//POST Firebase Google Login
export const googleLogin = async (req, res) => {
    try {
        const { token } = req.body; // Get Firebase ID token from frontend
        if (!token) return res.status(400).json({ message: "No token provided" });
        
        const decodedToken = await admin.auth().verifyIdToken(token);
     
        const user= await User.findOne({email: decodedToken.email})
        if (user) {
            if (!user.isEmailConfirmed) {
                user.isEmailConfirmed = true;
                await user.save();
            }
        } else {
            // If user does not exist, create a new one
            user = new User({
                email,
                password: "firebase-auth", // Dummy password, since Firebase handles auth
                isEmailConfirmed: true,
        
            });
            await user.save()
        }
        
        const expiresIn = 14 * 24 * 60 * 60 * 1000; // 14 days in milliseconds which is max in firebase
        
        const sessionCookie = await admin.auth().createSessionCookie(token, { expiresIn });
       
        // Set session cookie in response
        return res.cookie("firebaseSession", sessionCookie, {
            maxAge: expiresIn,
            httpOnly: true,
        }).status(200).json({ email: decodedToken.email, message: "User successfully logged in" });

    } catch (error) {
        return res.status(401).json({ message: "Google login: An error occured" });
    }
};


//POST refresg firebase session
export const refreshFirebaseSession = async (req,res) => {
    try{
        const { freshToken } = req.body; // Get Firebase ID token from frontend
        if (!freshToken) return res.status(401).json({ message: "No ID token provided" });
    
        // Verify the fresh ID token
        const decodedClaims = await admin.auth().verifyIdToken(freshToken, true);
        console.log("Decoded Claims:", decodedClaims);
    
        const expiresIn = 14 * 24 * 60 * 60 * 1000; // 14 days
    
        // Create a new session cookie using the fresh ID token
        const newSessionCookie = await admin.auth().createSessionCookie(freshToken, { expiresIn });
        console.log("New Session Cookie:", newSessionCookie);
            res.clearCookie("firebaseSession")
          return res.cookie("freshFirebaseSession", newSessionCookie, {
            maxAge: expiresIn,
            httpOnly: true,
          } ).status(200).json({ message: "Session refreshed" });
    } catch(err) {
        return res.status(401).json({ message: "Session refresh failed, please log in again" });
    }
}

//POST logout
export const logout = async (req,res) => {
    try {
        res.clearCookie("firebaseSession", {path:"/"})
        res.clearCookie("auth-token", { path: "/" }); // clear cookies for manually logged in user
        res.clearCookie("freshFirebaseSession", {path:"/"})
        res.status(200).json({ message: "Logged out successfully" });
    } catch(error) {
        return res.status(500).json({message:"Logout failed."})
    }
}


//POST forgot password
export const forgotPassword = async (req,res, next) => {

    const {email} = req.body

    try {
        const user = await User.findOne({email})
        if(!user) return res.status(404).json({message:"User with this email address doesn't exist. SignUp first!"})
        
        const resetToken = jwt.sign({ id: user._id }, process.env.JWT_FORGOT_PASSWORD, { expiresIn: '15m' });
        const resetUrl = `http://localhost:3000/reset-password?token=${resetToken}`;
        sendPasswordResetEmail(email, resetUrl)
        return res.status(200).json({message:`Email with link to change your password has been sent. 
            Check your Email to reset your password.`})
        
    } catch(error) {
        res.status(500).json({ message: 'Error sending your reset email.' });
    }

}

//PATCH reset password
export const resetPassword = async (req,res) => {

    const {token, password} = req.body

    try{
    if (!token || !password) {
        return res.status(400).json({ message: 'Token and new password are required' });
      }
    
    const decoded = jwt.verify(token, process.env.JWT_FORGOT_PASSWORD)
    const user = await User.findOne({_id:decoded.id})

    if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
    
      const salt = bcrypt.genSaltSync(10);
      const hash = bcrypt.hashSync(password, salt)
      user.password = hash
      //If user registered account but didn't confirm it via email link and this user click on forgot password
      //the link to reset password will be sended and straight away isEmailedConfirmed property will be 
      //set to true
      if(!user.isEmailConfirmed) user.isEmailConfirmed === true
      await user.save();

      res.status(200).json({ message: 'Password reset successfully. Login to your account.' });
    } catch(error) {
        return  res.status(500).json({ message: 'Link to reset your password is invalid.' });
    }

}