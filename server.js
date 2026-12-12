
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.get("/", (req, res) => {
  res.send("VIP Calling Signaling Server is Running!");
});

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  socket.on("call:join", (userId) => {
    if (typeof userId !== "string" || !userId.trim()) return;

    socket.join(userId);
    socket.userId = userId;
    socket.emit("call:joined", userId);
  });

  socket.on("call:offer", (data) => {
    if (!data?.to || !data?.offer) return;
    io.to(data.to).emit("call:incoming", {
      from: socket.userId,
      offer: data.offer
    });
  });

  socket.on("call:answer", (data) => {
    if (!data?.to || !data?.answer) return;
    io.to(data.to).emit("call:answered", {
      from: socket.userId,
      answer: data.answer
    });
  });

  socket.on("call:ice", (data) => {
    if (!data?.to || !data?.candidate) return;
    io.to(data.to).emit("call:ice", {
      from: socket.userId,
      candidate: data.candidate
    });
  });

  socket.on("call:end", (data) => {
    if (data?.to) {
      io.to(data.to).emit("call:ended", {
        from: socket.userId
      });
    }
  });

  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("VIP Calling server running on port " + PORT);
});
