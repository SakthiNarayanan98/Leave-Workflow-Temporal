import { prisma } from "../../db.js";

export async function updateLeaveStage(leaveId: number, nextStage: string) {
  await prisma.leaveRequest.update({
    where: { id: leaveId },
    data: {
      currentStage: nextStage,
      status: nextStage === "APPROVED" ? "APPROVED" : "PENDING",
    },
  });
}

export function updateStage(leaveId: number, nextStage: string) {
  throw new Error("Function not implemented.");
}
