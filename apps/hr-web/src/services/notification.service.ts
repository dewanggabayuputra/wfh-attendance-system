const API_URL = 'http://localhost:3003';

export async function registerDeviceToken(token: string) {
  const accessToken = localStorage.getItem('access_token');

  const response = await fetch(
    `${API_URL}/notifications/device-token`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ token }),
    },
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message ?? 'Failed to register device token',
    );
  }

  return result;
}