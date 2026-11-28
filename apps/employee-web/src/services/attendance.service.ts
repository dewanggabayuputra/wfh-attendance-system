
import { attendanceRequest } from '../lib/api';

export interface Attendance {
  id: string;
  employeeId: string;
  attendanceDate: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  status: 'PRESENT' | 'LATE' | 'ABSENT';
}

export const attendanceService = {
  checkIn() {
    return attendanceRequest('/attendance/check-in', {
      method: 'POST',
    });
  },

  checkOut() {
    return attendanceRequest('/attendance/check-out', {
      method: 'POST',
    });
  },

  getMySummary(startDate: string, endDate: string) {
    return attendanceRequest(
      `/attendance/my-summary?startDate=${startDate}&endDate=${endDate}`,
    );
  },
};
