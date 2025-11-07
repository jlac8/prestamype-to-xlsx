export interface Opportunity {
  _id: string;
  client: {
    name: string;
    trade_name: string;
    rating: string;
  };
  target_amount: number;
  currency: string;
  product: string;
  financing_interest_rate: number;
  payment_date: string;
  to_close_at: string;
  percentage_financed: number;
  promotion_warranty_applied: boolean;
}

export interface HistoricMetrics {
  without_delay: number;
  delay: number;
  total: number;
  average_days_late?: number;
  average_days_late_last_three_months?: number;
}

export interface ClientDetail {
  ruc: string;
  name: string;
  trade_name: string;
  business_industry: string;
  economic_activity: string[];
  business_logo: string;
  url_logo: string;
  web_page: string;
  business_details: string;
  factoring_rating: string;
  factoring_status: string;
  historic: {
    to_pay: HistoricMetrics;
    paid: HistoricMetrics;
    total: HistoricMetrics;
    amount_in_charge: HistoricMetrics;
    debt_without_delay: number;
    late_debt: number;
    total_debt: number;
    currency: string;
  };
}

