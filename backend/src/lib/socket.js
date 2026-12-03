import { Server } from "socket.io";
import { Message } from "../models/message.model.js";
import { User } from "../models/user.model.js";

export const initializeSocketServer = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
  });
  const userSockets = new Map();
  const socketUsers = new Map();
  const userCircles = new Map();
  const userActivities = new Map();

  const loadCircle = async (clerkId) => {
    const user = await User.findOne({ clerkId }).select("_id").lean();
    if (!user) return new Set();

    const [sentTo, receivedFrom] = await Promise.all([
      Message.distinct("receiverId", { senderId: user._id }),
      Message.distinct("senderId", { receiverId: user._id }),
    ]);
    const peerIds = [...new Set([...sentTo, ...receivedFrom].map(String))];
    if (peerIds.length === 0) return new Set();

    const peers = await User.find({ _id: { $in: peerIds } }).select("clerkId").lean();
    return new Set(peers.map(({ clerkId: peerClerkId }) => peerClerkId));
  };

  const emitToCircle = (clerkId, event, payload) => {
    for (const peerId of userCircles.get(clerkId) ?? []) {
      for (const socketId of userSockets.get(peerId) ?? []) {
        io.to(socketId).emit(event, payload);
      }
    }
  };

  const sendPresenceSnapshot = (clerkId) => {
    const circle = userCircles.get(clerkId) ?? new Set();
    for (const socketId of userSockets.get(clerkId) ?? []) {
      io.to(socketId).emit("users_online", [...circle].filter((peerId) => userSockets.has(peerId)));
      io.to(socketId).emit(
        "user_activities",
        [...circle]
          .filter((peerId) => userSockets.has(peerId))
          .map((peerId) => ({ userId: peerId, activity: userActivities.get(peerId) ?? null })),
      );
    }
  };

  io.on("connection", (socket) => {
    socket.on("user_connected", async (userId) => {
      if (typeof userId !== "string" || !userId.trim()) return;
      try {
        const userExists = await User.exists({ clerkId: userId });
        if (!userExists) {
          socket.emit("presence_error", "Your listener profile could not be found.");
          return;
        }
      } catch (error) {
        console.error("Error registering presence:", error);
        socket.emit("presence_error", "Could not register your online status.");
        return;
      }

      try {
        userCircles.set(userId, await loadCircle(userId));
      } catch (error) {
        console.error("Error loading listening circle:", error);
        socket.emit("presence_error", "Could not load your listening circle.");
        return;
      }

      const sockets = userSockets.get(userId) ?? new Set();
      const wasOnline = sockets.size > 0;
      sockets.add(socket.id);
      userSockets.set(userId, sockets);
      socketUsers.set(socket.id, userId);
      if (!userActivities.has(userId)) userActivities.set(userId, null);

      if (!wasOnline) emitToCircle(userId, "user_connected", userId);
      sendPresenceSnapshot(userId);
      socket.emit("presence_ready");
    });

    socket.on("update_activity", ({ userId, activity }) => {
      if (socketUsers.get(socket.id) !== userId) return;

      const validActivity = activity === null
        || (
          activity
          && typeof activity.title === "string"
          && typeof activity.artist === "string"
          && typeof activity.imageUrl === "string"
        );
      if (!validActivity) {
        socket.emit("presence_error", "Listening activity was invalid.");
        return;
      }

      const currentActivity = activity === null
        ? null
        : {
            title: activity.title.slice(0, 200),
            artist: activity.artist.slice(0, 200),
            imageUrl: activity.imageUrl.slice(0, 2048),
          };
      userActivities.set(userId, currentActivity);
      emitToCircle(userId, "activity_updated", { userId, activity: currentActivity });
    });

    socket.on("send_message", async (messageData) => {
      try {
        const { senderId, content, recipientId } = messageData;
        if (!senderId || !recipientId || typeof content !== "string" || !content.trim()) {
          throw new Error("A sender, recipient, and message content are required.");
        }
        if (socketUsers.get(socket.id) !== senderId) {
          throw new Error("The sender does not match the connected user.");
        }

        const [sender, recipient] = await Promise.all([
          User.findOne({ clerkId: senderId }).select("_id"),
          User.findOne({ clerkId: recipientId }).select("_id"),
        ]);
        if (!sender || !recipient) {
          throw new Error("The sender or recipient profile was not found.");
        }

        const message = await Message.create({
          senderId: sender._id,
          content,
          receiverId: recipient._id,
        });
        await message.populate([
          { path: "senderId", select: "clerkId" },
          { path: "receiverId", select: "clerkId" },
        ]);
        const messagePayload = message.toObject();
        messagePayload.senderId = messagePayload.senderId.clerkId;
        messagePayload.receiverId = messagePayload.receiverId.clerkId;

        userCircles.get(senderId)?.add(recipientId);
        userCircles.get(recipientId)?.add(senderId);
        sendPresenceSnapshot(senderId);
        sendPresenceSnapshot(recipientId);

        const recipientSocketIds = userSockets.get(recipientId);
        if (recipientSocketIds) {
          for (const recipientSocketId of recipientSocketIds) {
            io.to(recipientSocketId).emit("receive_message", messagePayload);
          }
        }
        socket.emit("message_sent", messagePayload);
      } catch (error) {
        console.error("Error saving message:", error);
        socket.emit("message_error", "Your message could not be sent.");
      }
    });

    socket.on("disconnect", () => {
      const disconnectedUserId = socketUsers.get(socket.id);
      if (!disconnectedUserId) return;

      socketUsers.delete(socket.id);
      const sockets = userSockets.get(disconnectedUserId);
      sockets?.delete(socket.id);
      if (sockets?.size === 0) {
        userSockets.delete(disconnectedUserId);
        userActivities.delete(disconnectedUserId);
        emitToCircle(disconnectedUserId, "user_disconnected", disconnectedUserId);
        emitToCircle(disconnectedUserId, "activity_updated", { userId: disconnectedUserId, activity: null });
        userCircles.delete(disconnectedUserId);
      }
    });
  });
};
