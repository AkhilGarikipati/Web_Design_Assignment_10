const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./config/swagger');
const { createSessionMiddleware } = require('./config/session');
const userRoutes = require('./routes/user.routes');
const usersRoutes = require('./routes/users.routes');
const jobRoutes = require('./routes/job.routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { imagesDir, clientOrigins, isProduction } = require('./config');

const app = express();

app.disable('x-powered-by');
// Behind a reverse proxy (production) Express must trust it for secure cookies to work.
if (isProduction) app.set('trust proxy', 1);

// The React app runs on a different origin (http://localhost:5173), so the browser
// needs CORS headers. credentials: true allows the session cookie to be sent and set.
app.use(cors({ origin: clientOrigins, credentials: true }));
app.use(express.json({ limit: '10kb' }));

// Uploaded images are publicly served at /images/<file>
app.use('/images', express.static(imagesDir));

// API documentation
app.get('/api-docs.json', (req, res) => res.json(swaggerDocument));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/', (req, res) => {
  res.json({ message: 'Job Portal API is running.', docs: '/api-docs' });
});

// Session handling for the API routes (login / logout / session and every protected route)
app.use(createSessionMiddleware());
app.use('/user', userRoutes); // Assignment 8 + 9 user, session and image endpoints
app.use('/users', usersRoutes); // Assignment 10: GET /users (admin)
app.use(jobRoutes); // Assignment 10: POST /create/job (admin), GET /jobs (employee)

app.use(notFound);
app.use(errorHandler);

module.exports = app;
