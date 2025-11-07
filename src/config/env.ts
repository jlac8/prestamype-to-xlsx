import * as dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  TOKEN: process.env.PRESTAMYPE_TOKEN!,
  BASE_URL: process.env.BASE_URL!
};
