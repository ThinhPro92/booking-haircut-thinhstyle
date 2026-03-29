import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import connectDB from "./infrastructure/database/mongoose/connectDB";
import { notFound } from "./shared/middlewares/notFound.middleware";
import { HOST, PORT } from "./shared/configs/dotenvConfig";
import { errorHandler } from "./shared/middlewares/error.middleware";
import swaggerUi from "swagger-ui-express";
import { specs } from "./shared/configs/swagger";
import router from "./routes";
import { startNoShowChecker } from "./jobs/checkNoShowJob";

const app = express();
const httpServer = createServer(app);

app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true, // Cho phép gửi cookie/token nếu cần
  }),
);

app.use(express.json());

const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

export { io };
connectDB();

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));
app.set("io", io);
app.use("/api", router);

// 3. Khởi chạy Cron Job (Đảm bảo gọi sau khi io đã export)
startNoShowChecker();

// Middleware lỗi
app.use(notFound);
app.use(errorHandler);

// Socket connection logic
io.on("connection", (socket) => {
  console.log("🔌 New connection:", socket.id);

  // Khách hàng join room
  socket.on("join", (userId: string) => {
    if (userId) {
      socket.join(`user:${userId}`);
      console.log(`Customer ${userId} joined room`);
    }
  });

  // Nhân viên join room
  socket.on("joinStaff", (staffId: string) => {
    if (staffId) {
      socket.join(`staff:${staffId}`);
      console.log(`Staff ${staffId} joined room`);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server is running on ${HOST}:${PORT}`);
  console.log(`Swagger UI: ${HOST}:${PORT}/api-docs`);
});
