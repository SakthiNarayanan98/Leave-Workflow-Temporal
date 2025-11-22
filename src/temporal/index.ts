import { Worker } from "@temporalio/worker";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

// __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runWorker() {
  const worker = await Worker.create({
    workflowsPath: path.join(__dirname, "workflows/leave.workflow.js"),
    // Convert Windows path to file:// URL for dynamic import
    activities: await import(pathToFileURL(path.join(__dirname, "activities/leave.activities.js")).href),
    taskQueue: "LEAVE_QUEUE",
    bundlerOptions: {
    ignoreModules: ["path", "fs", "os", "crypto"] // optional if really needed
  }
  });

  await worker.run();
}

runWorker().catch((err) => console.error("Worker failed:", err));
