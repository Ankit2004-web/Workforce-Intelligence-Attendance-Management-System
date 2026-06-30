/**
 * Attendance pages remain accessible for viewing history and status.
 * Punch actions are disabled on the page when on approved leave or after check-out.
 */
function AttendanceLeaveGuard({ children }) {
  return children;
}

export default AttendanceLeaveGuard;
