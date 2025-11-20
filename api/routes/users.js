import express from "express"
const router = express.Router()
import {registerUser,
        login,
        confirmNewUserEmail,
        forgotPassword,
        resetPassword,
        googleLogin, 
        logout,
        refreshFirebaseSession
} from "../controllers/user.js"



router.post("/signup", registerUser)
router.post("/login", login)
router.post("/googleLogin", googleLogin )
router.patch("/confirm-email", confirmNewUserEmail )
router.post("/forgot-password", forgotPassword)
router.patch("/reset-password", resetPassword)
router.post("/logout", logout)
router.post("/refresh-firebase-session", refreshFirebaseSession)






export default router