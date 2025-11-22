export interface LeaveRequest {
  id: number;
  employeeId: number;
  currentStage: string;
  status: string;
  reason: string;
}
