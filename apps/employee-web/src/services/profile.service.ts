const API_URL = 'http://localhost:3001';

export interface EmployeeProfile {
  id: string;
  name: string;
  email: string;
  position: string;
  phoneNumber: string | null;
  photoUrl: string | null;
}

async function profileRequest(
  endpoint: string,
  options: RequestInit = {},
) {
  const token = localStorage.getItem('access_token');

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.message ?? 'Request failed');
  }

  return result;
}

export async function getMyProfile(): Promise<EmployeeProfile> {
  return profileRequest('/employees/me');
}

export async function updateMyProfile(data: {
  phoneNumber?: string;
}) {
  return profileRequest('/employees/me', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function updateMyPassword(data: {
  currentPassword: string;
  newPassword: string;
}) {
  return profileRequest('/employees/me/password', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function uploadProfilePhoto(file: File) {
  const token = localStorage.getItem('access_token');
  const formData = new FormData();

  formData.append('photo', file);

  const response = await fetch(`${API_URL}/employees/me/photo`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.message ?? 'Photo upload failed');
  }

  return result;
}