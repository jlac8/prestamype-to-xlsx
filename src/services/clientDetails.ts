import { api } from './apiClient';
import type { ClientDetail } from '../types/models';

export async function getClientDetail(opportunityId: string): Promise<ClientDetail> {
  const { data } = await api.get(`/factoring/user/third-parties/${opportunityId}`);
  return data.data;
}
