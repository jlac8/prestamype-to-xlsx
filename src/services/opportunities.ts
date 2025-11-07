import { api } from './apiClient';
import type { Opportunity } from '../types/models';

export async function getAllOpportunities(): Promise<Opportunity[]> {
  const all: Opportunity[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const { data } = await api.get(`/user/invoice-financing/auction?page=${page}&rows=50`);
    all.push(...data.data);
    totalPages = data.pages;
    page++;
  }

  return all;
}
