import { useEffect, useState } from 'react';
import { LEAVE_UPDATED_EVENT } from '../services/leaveService';
import { hasApprovedLeaveOnDate } from '../services/leaveService';
import { getAuthSession } from '../services/authSession';

export function useAttendanceLeaveRestriction(date = new Date()) {
  const [onApprovedLeave, setOnApprovedLeave] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      const session = getAuthSession();
      const employeePublicId = session?.user?.employeePublicId;
      if (!employeePublicId) {
        if (!cancelled) setOnApprovedLeave(false);
        return;
      }

      try {
        const blocked = await hasApprovedLeaveOnDate(employeePublicId, date);
        if (!cancelled) setOnApprovedLeave(blocked);
      } catch {
        if (!cancelled) setOnApprovedLeave(false);
      }
    }

    refresh();
    window.addEventListener(LEAVE_UPDATED_EVENT, refresh);
    window.addEventListener('wfm:auth-updated', refresh);

    return () => {
      cancelled = true;
      window.removeEventListener(LEAVE_UPDATED_EVENT, refresh);
      window.removeEventListener('wfm:auth-updated', refresh);
    };
  }, [date]);

  return onApprovedLeave;
}

export { AUTH_SESSION_KEY } from '../services/authSession';
