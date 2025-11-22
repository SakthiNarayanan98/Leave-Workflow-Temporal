import express from "express";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import { createLeave, approveStage, listLeaves } from './api/controller/leave.controller.js';
import { prisma } from "./db.js";

dotenv.config();

const app = express();
app.use(bodyParser.json());

import { Router } from "express";
const leaveRouter = Router();

leaveRouter.post("/leave", createLeave);
leaveRouter.patch("/leave/:id/approve", approveStage);
leaveRouter.get("/leave", listLeaves);

app.use("/api", leaveRouter);

const port = Number(process.env.PORT ?? 4000);
app.listen(port, async () => {
  console.log(`Server listening on http://localhost:${port}`);
  try {
    await prisma.$connect();
    console.log("Connected to database");
  } catch (e) {
    console.error("Prisma connection error:", e);
  }
});

process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
