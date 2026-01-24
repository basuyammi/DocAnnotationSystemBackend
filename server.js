import express from 'express';
import http from 'http';
import compression from 'compression';
import { Server } from 'socket.io';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

import documentRoutes from './routes/documentRoutes.js';
import annotationRoutes from './routes/annotationRoutes.js';
import authRoutes from './routes/authRoutes.js';
import User from './models/User.js';
import { SOCKET_EVENTS, DEFAULTS, SOCKET_ROOMS } from './config/constants.js';

dotenv.config();

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = DEFAULTS.JWT_SECRET;
}

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "*",
    methods: ["GET", "POST"]
  }
});

// Make io accessible to routes
app.set('socketio', io);

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:3000",
  credentials: true,
}));
app.use(express.json());
app.use(compression());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected');
    // Create a dummy user if none exists for testing purposes
    User.findOne({ username: 'testuser' }).then(user => {
      if (!user) {
        new User({ username: 'testuser', email: "admin@gmail.com", password: 'password' }).save();
        console.log('Created dummy user: testuser');
      }
    });
  })
  .catch(err => console.error(err));

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on(SOCKET_EVENTS.DOC_JOIN, (documentId) => {
    console.log(`User ${socket.id} joining room for document ${documentId}`);
    socket.join(`${SOCKET_ROOMS.DOCUMENT_PREFIX}${documentId}`);
    socket.emit('document:joined', documentId); // Internal confirmation
  });

  socket.on(SOCKET_EVENTS.DOC_LEAVE, (documentId) => {
    console.log(`User ${socket.id} leaving room for document ${documentId}`);
    socket.leave(`${SOCKET_ROOMS.DOCUMENT_PREFIX}${documentId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/annotations', annotationRoutes);

// Basic root route
app.get('/', (req, res) => {
  res.send('Collaborative Document Annotation System Backend API');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
