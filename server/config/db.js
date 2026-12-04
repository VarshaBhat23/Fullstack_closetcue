const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas using Mongoose.
 * Uses process.env.MONGO_URI and forces the database name "closetcue".
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri === 'your_mongodb_atlas_connection_string') {
    console.warn(
      '\n[Database Warning] MONGO_URI is not configured in server/.env.'
    );
    console.warn(
      'Please paste your MongoDB Atlas connection string into server/.env before using database features.\n'
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      dbName: 'closetcue',
    });
    console.log(
      `MongoDB Connected: ${conn.connection.host} (Database: ${conn.connection.name})`
    );
    return true;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.error(
      'Please verify your MONGO_URI in server/.env and check your MongoDB Atlas Network Access IP whitelist.'
    );
    return false;
  }
};

module.exports = connectDB;
