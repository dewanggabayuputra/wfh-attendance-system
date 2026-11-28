
const API_URL = 'http://localhost:3001';

export interface Employee {
  id: string;
  name: string;
  email: string;
  position: string;
  phoneNumber: string | null;
  photoUrl: string | null;
  role: 'EMPLOYEE' | 'HR_ADMIN';
  isActive: boolean;
}

export interface CreateEmployeePayload {
  name: string;
  email: string;
  password: string;
  position: string;
  phoneNumber?: string;
}

export async function employeeRequest(
  endpoint: string,
  options: RequestInit = {},
) {
  const token = localStorage.getItem('access_token');

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message ?? 'Employee request failed',
    );
  }

  return result;
}
