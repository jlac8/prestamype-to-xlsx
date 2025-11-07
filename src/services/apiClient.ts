import axios from 'axios';
import { ENV } from '../config/env';

export const api = axios.create({
  baseURL: ENV.BASE_URL,
  headers: {
    Authorization: `Bearer ${ENV.TOKEN}`
  }
});
