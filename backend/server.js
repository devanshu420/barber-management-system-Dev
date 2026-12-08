
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

// ---- SOCKET.IO DISABLED FOR DEPLOYMENT ----
// Socket.IO code preserved for future use.

/*
const http = require("http");
const server = http.createServer(app);

const { Server } = require("socket.io");
const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:3000",
      "https://barber-book-dev.vercel.app"
    ],
    methods: ["GET", "POST"],
  },
});

// ---- MAKE io GLOBAL ----
global.io = io;

// ---- SOCKET.IO EVENTS ----
io.on("connection", (socket) => {
  console.log("✔ Barber connected:", socket.id);

  socket.on("joinBarberRoom", (barberId) => {
    socket.join(barberId);
    console.log(`Barber joined room: ${barberId}`);
  });

  socket.on("joinUserRoom", (userId) => {
    socket.join(userId);
    console.log(`User joined room: ${userId}`);
  });

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});
*/

// ---- BOOKING COUNTER SYNC ----
async function syncBookingCounter() {
  try {
    const Booking = require("./models/Booking");
    const Counter = require("./models/Counter");

    const highestBooking = await Booking.findOne({})
      .sort({ createdAt: -1 })
      .select("bookingNumber");

    let current = 0;

    if (highestBooking && highestBooking.bookingNumber) {
      const num = highestBooking.bookingNumber.replace("BK", "");
      current = parseInt(num);
    }

    await Counter.findOneAndUpdate(
      { _id: "bookingNumber" },
      { seq: current },
      { upsert: true }
    );

    console.log("✅ Booking counter synced:", current);

  } catch (error) {
    console.error("❌ Counter sync error:", error);
  }
}

// ------------------- REST SERVER -------------------

app.use(helmet());

app.use(cors({
  origin: [
    "http://localhost:3000",
    "https://barber-book-dev.vercel.app"
  ],
  credentials: true
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ---- DATABASE CONNECTION ----
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log("MongoDB connected successfully");
    await syncBookingCounter();
  })
  .catch(err => console.error(err));

// ---- STATIC FILES ----
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---- ROUTES ----
app.use('/api/barbers', require('./routes/barber-shop-registration'));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/payment", require("./routes/paymentRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/ai", require("./routes/aiRoutes"));
app.use("/api/hairstyle", require("./routes/hairstyle.routes"));

// ---- START SERVER ----
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on ${PORT}`);
});
