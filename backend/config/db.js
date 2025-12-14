import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    console.log("db coN..");
    const res = await mongoose.connect(process.env.mURL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDb Connected With Server :- ${res.connection.host}`);
  } catch (error) {
    console.log("MongoDb Connection Failed!");
    console.log(error);
  }
};
