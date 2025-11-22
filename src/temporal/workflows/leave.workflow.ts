import { defineSignal, setHandler, proxyActivities } from "@temporalio/workflow";
import type * as activities from "../activities/leave.activities.js";
import workflowJsonRaw from "../../config/workflow.json" with { type: "json" };

interface Stage {
  name: string;
  allowedRoles: string[];
  next?: string;
}

interface WorkflowConfig {
  stages: Stage[];
}

const workflowJson = workflowJsonRaw as WorkflowConfig;

const approveSignal = defineSignal<[number, string]>("approveStage"); // [leaveId, role]

const { updateLeaveStage } = proxyActivities<typeof activities>({
  startToCloseTimeout: "1 minute",
});

export async function leaveApprovalWorkflow(leaveId: number) {
  const stages = workflowJson.stages;
  let currentStageIndex = 0;

  while (currentStageIndex < stages.length) {
    const stage = stages[currentStageIndex];

    const signalPromise = new Promise<void>((resolve) => {
      setHandler(approveSignal, async (id, role) => {
        if (id === leaveId && stage.allowedRoles.includes(role)) {
          const nextStage = stage.next ?? "APPROVED";
          await updateLeaveStage(leaveId, nextStage);
          resolve();
        }
      });
    });

    await signalPromise;
    currentStageIndex++;
  }
}
