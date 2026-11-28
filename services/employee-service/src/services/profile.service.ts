export async function uploadProfilePhoto(file: File) {
  const token = localStorage.getItem('access_token');

  const formData = new FormData();
  formData.append('photo', file);

  const response = await fetch(
    'http://localhost:3001/employees/me/photo',
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result?.message ?? 'Upload failed');
  }

  return result;
}