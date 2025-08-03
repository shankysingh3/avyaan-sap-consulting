const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const db = require('./src/models');
const authRoutes = require('./src/routes/auth');
const clientRoutes = require('./src/routes/clients');
const projectRoutes = require('./src/routes/projects');
const timesheetRoutes = require('./src/routes/timesheets');
const invoiceRoutes = require('./src/routes/invoices');
const expenseRoutes = require('./src/routes/expenses');
const vatRoutes = require('./src/routes/vat');
const dashboardRoutes = require('./src/routes/dashboard');
const { authenticateToken } = require('./src/middleware/auth');

const app = express();
const PORT = process.env.PORT || 3007;

// Manual CORS headers - MUST be first middleware
app.use((req, res, next) => {
  const origin = req.headers.origin;
  
  console.log(`CORS Middleware: ${req.method} ${req.url} from origin: ${origin}`);
  
  // Set CORS headers for ALL requests
  res.header('Access-Control-Allow-Origin', origin || '*');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
  
  console.log(`CORS Headers set: Origin=${origin || '*'}, Credentials=true`);
  
  // Handle preflight requests immediately
  if (req.method === 'OPTIONS') {
    console.log('CORS: Handling preflight OPTIONS request');
    res.status(200).end();
    return;
  }
  
  next();
});

// Temporarily disabled rate limiting for testing
// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 100, // limit each IP to 100 requests per windowMs
//   message: 'Too many requests from this IP, please try again later.'
// });

// app.use(limiter);
app.use(helmet());
app.use(compression());
app.use(morgan('combined'));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/clients', authenticateToken, clientRoutes);
app.use('/api/projects', authenticateToken, projectRoutes);
app.use('/api/timesheets', authenticateToken, timesheetRoutes);
app.use('/api/invoices', authenticateToken, invoiceRoutes);
app.use('/api/expenses', authenticateToken, expenseRoutes);
app.use('/api/vat', authenticateToken, vatRoutes);
app.use('/api/dashboard', authenticateToken, dashboardRoutes);

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'client/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
  });
}

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: process.env.NODE_ENV === 'production' 
      ? 'Something went wrong!' 
      : err.message 
  });
});

async function startServer() {
  try {
    await db.sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    if (process.env.NODE_ENV !== 'production') {
      await db.sequelize.sync({ alter: true });
      console.log('Database synchronized successfully.');
    }
    
    app.listen(PORT, () => {
      console.log(`Avyaan Business Management System running on port ${PORT} - Rate limiting disabled`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
}

startServer();