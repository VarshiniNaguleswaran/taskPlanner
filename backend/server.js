const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());

// Routes
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/tasks',   require('./routes/tasks'));
app.use('/api/schedule',require('./routes/schedule'));
app.use('/api/habits',  require('./routes/habits'));
app.use('/api/goals',   require('./routes/goals'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/users',   require('./routes/users'));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date() }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`WorkforceOS API running on port ${PORT}`));
