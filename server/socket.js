const users = require("./data");

const onlineUsers = new Map();

module.exports = (io) => {

  // Send online users
  const updateOnlineUsers = () => {

    const onlineList = users
      .filter(user => onlineUsers.has(user.id))
      .map(({ id, username }) => ({ id, username }));

    io.emit("online_users", onlineList);
  };

  io.on("connection", (socket) => {

    console.log("Connected:", socket.id);

    // USER LOGIN
    socket.on("login", ({ username, password } = {}) => {

      const user = users.find(
        u => u.username === username && u.password === password
      );

      if (!user) {
        socket.emit("login_error", "Invalid username or password");
        return;
      }

      // Previous session handling
      const oldSocketId = onlineUsers.get(user.id);

      if (oldSocketId && oldSocketId !== socket.id) {

        const oldSocket = io.sockets.sockets.get(oldSocketId);

        if (oldSocket) {
          oldSocket.emit("session_replaced");
          oldSocket.disconnect(true);
        }
      }

      socket.data.userId = user.id;

      onlineUsers.set(user.id, socket.id);

      socket.emit("login_success", {
        id: user.id,
        username: user.username
      });

      updateOnlineUsers();

      console.log(user.username, "logged in");
    });

    // PRIVATE MESSAGE
    socket.on("send_private_message", (data = {}) => {

      const fromUserId = socket.data.userId;
      const toUserId = Number(data.toUserId);
      const message = data.message;

      if (!fromUserId || !Number.isInteger(toUserId)) return;
      if (!users.some(u => u.id === toUserId)) return;
      if (fromUserId === toUserId) return;
      if (typeof message !== "string" || !message.trim()) return;
      if (message.length > 2000) return;

      const sender = users.find(u => u.id === fromUserId);
      const recipientSocketId = onlineUsers.get(toUserId);

      if (!recipientSocketId) {
        socket.emit("message_error", "User is offline");
        return;
      }

      const messageData = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        fromUserId,
        fromUsername: sender.username,
        toUserId,
        message: message.trim(),
        time: new Date().toISOString()
      };

      // Send to recipient
      io.to(recipientSocketId).emit(
        "receive_message",
        messageData
      );

      // Confirm to sender
      socket.emit("receive_message", messageData);

    });

    // DISCONNECT
    socket.on("disconnect", () => {

      const userId = socket.data.userId;

      if (userId && onlineUsers.get(userId) === socket.id) {
        onlineUsers.delete(userId);
        updateOnlineUsers();
      }

      console.log("Disconnected:", socket.id);
    });

  });
};