const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    throw new Error("MONGO_URI is missing. Add it to your .env file.");
  }

  const connection = await mongoose.connect(mongoURI);
  console.log(`MongoDB connected: ${connection.connection.host}`);
};

module.exports = connectDB;
