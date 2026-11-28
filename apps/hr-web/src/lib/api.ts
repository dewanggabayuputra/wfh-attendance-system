
const API_URL = 'http://localhost:3002';

export async function hrApiRequest(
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
      result?.message ?? 'Request failed',
    );
  }

  return result;
}
