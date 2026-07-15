import nodemailer from "nodemailer"

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
})

export async function sendOTP(email: string, otp: string) {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Your OTP",
        text: `Your OTP is ${otp}. It expires in 5 minutes.` // okk email pe aaya hai ... mtlab !!! 
        // sahi hai !! bhadiya !!! 
        // but org maanger maine .. regiser ke liye !!! fake email use ki hai !!! .. toh same naan ki email ..
        // bananane ki try karta hoon .. agar !!! nhi bani toh .. existing email hi update karunga
        // done bhai !! 
    })
}
