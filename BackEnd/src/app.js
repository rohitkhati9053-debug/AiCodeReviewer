const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const morgan = require('morgan');
const env = require('./config/env');
const logger = require('./utils/logger');
const requestId = require('./middlewares/requestId');
const { globalLimiter, authLimiter } = require('./middlewares/rateLimiter');
const authenticate = require('./middlewares/auth');
const errorHandler = require('./middlewares/errorHandler');
const notFound = require('./middlewares/notFound');
const authRoutes = require('./routes/auth.routes');
const chatRoutes = require('./routes/chat.routes');
const reviewRoutes = require('./routes/review.routes');
const healthRoutes = require('./routes/health.routes');
const publicRoutes = require('./routes/public.routes');

const app = express();

app.set('trust proxy', 1);
app.use(requestId);
app.use(helmet());
app.use(compression());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS origin not allowed'));
    },
    credentials: true
  })
);
app.use(express.json({ limit: '256kb' }));
app.use(express.urlencoded({ extended: true, limit: '256kb' }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(hpp());

if (env.NODE_ENV !== 'test') {
  app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));
}

app.use(globalLimiter());
app.use('/api/health', healthRoutes);
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/auth', authLimiter(), authRoutes);
app.use('/api/v1/public', publicRoutes);
app.use('/api/v1/chats', authenticate, chatRoutes);
app.use('/api/v1/reviews', authenticate, reviewRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
