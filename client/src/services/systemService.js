import api from './api';

/** API health, including the database state. */
export async function getHealth() {
  try {
    const { data } = await api.get('/health');
    return data;
  } catch (err) {
    // A 503 still carries a useful body ({ database: 'disconnected', ... }).
    if (err.data) return err.data;
    throw err;
  }
}

export async function getCatalog() {
  const { data } = await api.get('/catalog');
  return data.data;
}
