require('dotenv').config();
require('./models/User');
require('./models/Resume');
require('./models/Job');
require('./models/Application');
require('./models/MatchResult');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.set('trust proxy', 1);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Database connected'))
  .catch((err) => console.log('Error:', err.message));


app.get("/api/health", (req, res) => {
  res.json({ message:"Server is listening"});
});  


const allowedOrigins = [process.env.FRONTEND_URL, 'http://localhost:5173'].filter(Boolean);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use('/api/resumes', require('./routes/resumes'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/jobs', require('./routes/jobs'));
app.use((err, req, res, next) => {
  console.log(err.message);
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: err.message });
  }
  res.status(500).json({ message: 'Something went wrong' });

  if (err.code === 'LIMIT_FILE_SIZE') {
  return res.status(413).json({ message: 'File is too large. Maximum size is 2 MB.' });
}
});

app.listen(process.env.PORT, () => console.log('Server running'));