import { api } from '../api/client.js';
import { useApi } from './useApi.js';

async function loadOptions() {
  const [{ services }, { users }] = await Promise.all([api.listServices(), api.listUsers()]);
  return { services, users };
}

/** The services and users offered by the incident form. */
export function useFormOptions() {
  return useApi(loadOptions);
}
