import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

// Configure Nodemailer transporter for Gmail 
const transporter = nodemailer.createTransport({
    service: "Gmail",
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
    auth: {
        user: process.env.GMAIL_USER, 
        pass: process.env.GMAIL_PASS, 
    },
    tls: {
        rejectUnauthorized: false, // Accept unauthorized certificates
    },
});

// This function is called on backend in user.js controller -> register new user
export const sendConfirmationEmail = async (to, token) => {
    
    const confirmationUrl = `http://localhost:3000/confirm-email?token=${token}`;

    const mailOptions = {
        from: `"Your App" <${process.env.GMAIL_USER}>`,
        to, // Recipient's email address
        subject: 'Confirm Your Email',
        html: `
            <h1>Email Confirmation</h1>
            <p>Please confirm your email by clicking the link below:</p>
            <p>The link is valid for 24 hours. </p>

            <a style="font-size:17px; color:black;" href="${confirmationUrl}">Confirm Email</a>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('Email sent successfully');
    } catch (err) {
        console.error('Error sending confirmation email:', err);
    }
};



export const sendPasswordResetEmail = async (to, resetUrl) => {
    const mailOptions = {
      from: `"Your App" <${process.env.GMAIL_USER}>`,
      to,
      subject: 'Change your password',
      text: `Hi!\n\nTo change your password click here:\n\n${resetUrl}\n\nIf it wasn't you, ignore this message.
      \n\nThis link is valid for 15 minutes.`,
    };
  
    try {
        await transporter.sendMail(mailOptions);
        console.log(`E-mail with reset password sended to: ${to}`);
    } catch (err) {
        console.error('Error sending password reset email:', err);
    }
  };




