import { get, post, put } from './apiClient';

import { unwrapResponse } from './apiUtils';

import { mapEmployeeFromApi } from '../mappers/apiMappers';

const EMPLOYEE_LIST_CACHE_TTL_MS = 5 * 60_000;
let employeeListCache = null;
let employeeListRequest = 0;

function getEmployeeListCacheKey(pageNumber, pageSize, search) {
  return `${pageNumber}|${pageSize}|${search?.trim() ?? ''}`;
}

export async function fetchEmployees(pageNumber = 1, pageSize = 100, search) {
  const cacheKey = getEmployeeListCacheKey(pageNumber, pageSize, search);
  if (
    employeeListCache
    && employeeListCache.key === cacheKey
    && Date.now() - employeeListCache.loadedAt < EMPLOYEE_LIST_CACHE_TTL_MS
  ) {
    return employeeListCache.data;
  }

  const params = { pageNumber, pageSize };

  if (search?.trim()) params.search = search.trim();

  const requestId = employeeListRequest;
  const response = await get('/api/employees', { params });
  if (requestId !== employeeListRequest) {
    const data = unwrapResponse(response);
    return {
      ...data,
      items: (data.items ?? []).map(mapEmployeeFromApi),
    };
  }

  const data = unwrapResponse(response);

  const items = (data.items ?? []).map(mapEmployeeFromApi);

  const result = {
    ...data,
    items,
  };

  employeeListCache = {
    key: cacheKey,
    loadedAt: Date.now(),
    data: result,
  };

  return result;
}

export async function fetchEmployee(publicId) {
  const response = await get(`/api/employees/${publicId}`);

  return mapEmployeeFromApi(unwrapResponse(response));
}



export function invalidateEmployeeListCache() {
  employeeListCache = null;
  employeeListRequest += 1;
}

export const EMPLOYEES_UPDATED_EVENT = 'wfm:employees-updated';

export function notifyEmployeesUpdated() {
  window.dispatchEvent(new CustomEvent(EMPLOYEES_UPDATED_EVENT));
}

export async function importEmployees(rows) {
  const response = await post('/api/employees/import', { rows });
  invalidateEmployeeListCache();
  return unwrapResponse(response);
}

export async function createEmployee(payload) {
  const response = await post('/api/employees', payload);
  invalidateEmployeeListCache();
  notifyEmployeesUpdated();
  return mapEmployeeFromApi(unwrapResponse(response));
}



export async function updateEmployee(publicId, payload) {

  const response = await put(`/api/employees/${publicId}`, payload);

  return mapEmployeeFromApi(unwrapResponse(response));

}



export function findDepartmentByName(departments, name) {

  return departments.find(

    (d) => d.name === name || d.code === name,

  );

}

export function findLocationByPublicId(locations, publicId) {
  if (!publicId) return null;
  return locations.find((location) => location.publicId === publicId) ?? null;
}

export function findShiftByLabel(shifts, label) {

  return shifts.find((s) => s.label === label || s.publicId === label);

}



export function buildCreateEmployeePayload(form, lookups) {

  const department = findDepartmentByName(lookups.departments, form.department);

  const shift = findShiftByLabel(lookups.shifts, form.workingShift);

  const manager = lookups.employees?.find(

    (e) => e.name === form.manager || e.publicId === form.managerPublicId,

  );



  return {

    employeeCode: form.employeeCode.trim(),

    firstName: form.firstName.trim(),

    lastName: form.lastName.trim(),

    email: form.email.trim(),

    phone: form.phone?.trim() || null,

    gender: form.gender?.trim() || null,

    departmentPublicId: department?.publicId,

    locationPublicId: form.locationPublicId || null,

    managerPublicId: manager?.publicId || form.managerPublicId || null,

    joiningDate: form.joiningDate,

    jobTitle: form.jobTitle?.trim() || null,

    employmentType: form.employmentType,

    workingShiftTemplatePublicId: shift?.publicId || form.workingShiftTemplatePublicId || null,

  };

}



export function buildUpdateEmployeePayload(form, lookups) {

  const department = findDepartmentByName(lookups.departments, form.department);

  const shift = findShiftByLabel(lookups.shifts, form.workingShift);

  const manager = lookups.employees?.find(

    (e) => e.name === form.manager || e.publicId === form.managerPublicId,

  );



  return {

    firstName: form.firstName.trim(),

    lastName: form.lastName.trim(),

    phone: form.phone?.trim() || null,

    gender: form.gender?.trim() || null,

    departmentPublicId: department?.publicId,

    locationPublicId: form.locationPublicId || null,

    managerPublicId: manager?.publicId || form.managerPublicId || null,

    jobTitle: form.jobTitle?.trim() || null,

    employmentStatus: form.status,

    employmentType: form.employmentType,

    workingShiftTemplatePublicId: shift?.publicId || form.workingShiftTemplatePublicId || null,

  };

}


