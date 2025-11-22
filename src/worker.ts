import { Worker } from "@temporalio/worker";
import * as activities from "./temporal/activities/leave.activities.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runWorker() {
  const worker = await Worker.create({
    workflowsPath: path.join(__dirname, "temporal/workflows/leave.workflow.js"),
    activities,
    taskQueue: "leave-task-queue",
    bundlerOptions: {
      ignoreModules: ["fs", "path", "os", "crypto"], // ignore forbidden modules
    },
  });

  console.log("Worker started...");
  await worker.run();
}

runWorker().catch((err) => console.error("Worker failed:", err));
