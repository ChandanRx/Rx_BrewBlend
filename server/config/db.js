import mongoose from "mongoose";

const dbconnect = async () =>{
    try {
        await mongoose.connect(process.env.MONGO_URL)
        console.log("db connected");
    } catch (error) {
        console.log(error);
    }
}

export default dbconnect;