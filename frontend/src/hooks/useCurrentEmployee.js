import { getAuthSession } from '../services/authSession';

export function getCurrentEmployeePublicId() {
  return getAuthSession()?.user?.employeePublicId ?? null;
}

export function useCurrentEmployeePublicId() {
  return getCurrentEmployeePublicId();
}

export function useCurrentUserPublicId() {
  return getAuthSession()?.user?.userPublicId ?? null;
}

export function useEmployeeLink() {
  const employeePublicId = useCurrentEmployeePublicId();
  return {
    employeePublicId,
    hasEmployeeLink: Boolean(employeePublicId),
  };
}

export function requireEmployeePublicId() {
  const id = getCurrentEmployeePublicId();
  if (!id) {
    throw new Error('Your account is not linked to an employee record.');
  }
  return id;
}
