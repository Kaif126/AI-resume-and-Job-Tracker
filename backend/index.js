require('dotenv').config();
require('./models/User');
const express = require('express');
const mongoose = require('mongoose');

const app = express();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Database connected'))
  .catch((err) => console.log('Error:', err.message));


app.get("/api/health", (req, res) => {
  res.json({ message:"Server is listening"});
});  

app.listen(process.env.PORT, () => console.log('Server running'));