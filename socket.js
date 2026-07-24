const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

let io;
const userSockets = new Map();

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: true,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error("Authentication error"));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId || decoded._id;
      socket.userEmail = decoded.email;
      next();
    } catch (err) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.userId;
    if (userId) {
      userSockets.set(String(userId), socket.id);
    }

    socket.on("watch-user-activity", (targetUserId) => {
      socket.join(`activity:${targetUserId}`);
      console.log(`Socket ${socket.id} joined activity:${targetUserId}`);
    });

    socket.on("unwatch-user-activity", (targetUserId) => {
      socket.leave(`activity:${targetUserId}`);
      console.log(`Socket ${socket.id} left activity:${targetUserId}`);
    });

    socket.on("disconnect", () => {
      userSockets.delete(String(userId));
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
};

const emitToUser = (userId, event, data) => {
  const socketId = userSockets.get(String(userId));
  if (socketId && io) {
    io.to(socketId).emit(event, data);
  }
};

module.exports = { initSocket, getIO, emitToUser };
