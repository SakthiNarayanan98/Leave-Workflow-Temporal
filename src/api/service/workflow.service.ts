import { WorkflowClient } from "@temporalio/client";
import * as workflows from "../../temporal/workflows/leave.workflow.js";
import workflowJson from "../../config/workflow.json" with { type: "json" };

interface Stage {
  name: string;
  allowedRoles: string[];
  next?: string;
}

interface WorkflowConfig {
  stages: Stage[];
}

const workflowConfig: WorkflowConfig = workflowJson as WorkflowConfig;

export class WorkflowService {
  private client: WorkflowClient;

  constructor() {
    this.client = new WorkflowClient();
  }

  async startLeaveWorkflow(requestId: number) {
    return this.client.start(workflows.leaveApprovalWorkflow, {
      args: [requestId],
      taskQueue: "LEAVE_QUEUE",
      workflowId: `leave-${requestId}`,
    });
  }

  async approveStageWorkflow(requestId: number, role: string) {
    const handle = this.client.getHandle(`leave-${requestId}`);
    await handle.signal("approveStage", requestId, role); // send leaveId and role
  }

  getWorkflowConfig(): WorkflowConfig {
    return workflowConfig;
  }

  validateStageTransition(currentStage: string, role: string): boolean {
    const stage = workflowConfig.stages.find((s) => s.name === currentStage);
    if (!stage) return false;
    return stage.allowedRoles.includes(role);
  }
}
