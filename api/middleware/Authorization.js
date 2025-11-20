import jwt from "jsonwebtoken";
import admin from 'firebase-admin';



export const verifyUser = async (req, res, next) => {
   
    try {
        const firebaseSession = req.cookies.firebaseSession
        const freshFirebaseSession = req.cookies.freshFirebaseSession
        const manualLoginCookies = req.cookies["auth-token"]
    
        //const res = await admin.auth().verifySessionCookie(sessionCookie, true)
    
        if(firebaseSession){
            const res = await admin.auth().verifySessionCookie(firebaseSession, true)
            console.log("FIREBASESESSION: ", res)
            return next()
        }
        if(freshFirebaseSession){
            const res = await admin.auth().verifySessionCookie(freshFirebaseSession, true)
            console.log("FRESHFIREBASESESSION: ", res)
            return next()
        }
        if(manualLoginCookies){
            jwt.verify(manualLoginCookies, process.env.JWT_SECRET, (err, payload) => {
                if (err) {
                    console.log("Error verifying token:", err);
                    return res.status(401).json("You are not authorized! Please login to your account.");
                }
    
                req.user = payload.id;
                console.log("Authenticated via JWT:", req.user);
                next();
            });   
        }

        if (!firebaseSession && !freshFirebaseSession && !req.cookies["auth-token"]) {
             return res.status(403).json("Your session has expired.Please log in.")
        }

        
    } catch (error) {
        console.error("Middleware error:", error);
        return res.status(500).json("An error occurred in authorization process.");
    }
};