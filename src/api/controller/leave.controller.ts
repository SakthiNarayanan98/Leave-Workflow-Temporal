import { WorkflowService } from "../service/workflow.service.js";
import { prisma } from "../../db.js";
import { Request, Response } from "express";

const workflowService = new WorkflowService();

export const createLeave = async (req: Request, res: Response): Promise<void> => {
  const request = await prisma.leaveRequest.create({
    data: {
      employeeId: req.body.employeeId,
      reason: req.body.reason,
      currentStage: "APPLIED",
      status: "PENDING"
    }
  });

  await workflowService.startLeaveWorkflow(request.id);

  res.json({ message: "Leave request created", request });
};

export const approveStage = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { role } = req.body;

  const leave = await prisma.leaveRequest.findFirst({ where: { employeeId: Number(id) } });
  if (!leave) {
    res.status(404).json({ error: "Leave request not found" });
    return;
  }

  const allowed = workflowService.validateStageTransition(leave.currentStage, role);
  if (!allowed) {
    res.status(403).json({ error: "Not allowed to approve this stage!" });
    return;
  }

  try {
    await workflowService.approveStageWorkflow(leave.id, role);
    res.json({ message: "Stage approval sent to workflow (Temporal will update DB automatically)" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to send approval to workflow" });
  }
};

export const listLeaves = async (req: Request, res: Response): Promise<void> => {
  try {
    const leaves = await prisma.leaveRequest.findMany({ orderBy: { createdAt: "desc" } });
    res.json(leaves);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};
