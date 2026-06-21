const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(cors());
app.use(express.json());
app.use('/api/auth', require('./routes/auth'));

io.on('connection', (socket) => {
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    socket.to(roomId).emit('user-joined', socket.id);
    socket.on('disconnect', () => {
      socket.to(roomId).emit('user-left', socket.id);
    });
  });
  socket.on('signal', ({ to, signal }) => {
    io.to(to).emit('signal', { from: socket.id, signal });
  });
  socket.on('draw', (data) => {
  socket.broadcast.emit('draw', data);
});

socket.on('send-file', (filedata) => {
  socket.broadcast.emit('receive-file', filedata);
});
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'));

server.listen(5000, () =>
  console.log('Server running on port 5000'));