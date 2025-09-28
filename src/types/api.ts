export type ModelInfo = {
  version: "prod";
  available: boolean;
  model_family: "RF";
  f1: number;
  precision: number;
  recall: number;
  n_train: number;
  n_test: number;
  trained_at: string;
};

export type PredictItem = {
  dt: string;           // YYYY-MM-DD
  product_id: string;
  store_id: string;
  proba_oos: number;    // 0..1
  pred_oos: number;     // 0 or 1
};

export type PredictResponse = {
  model_version: "prod";
  total: number;
  page: number;
  page_size: number;
  sort_by: "proba_oos" | "dt" | "product_id" | "pred_oos";
  sort_dir: "asc" | "desc";
  items: PredictItem[];
};

export type LoginRequest = {
  username: string;
  password: string;
};

export type LoginResponse = {
  access_token: string;
};

export type ApiError = {
  msg: string;
  detail?: string;
};

export type PredictRequest = {
  store_id: string;
  date_from?: string;
  date_to?: string;
  threshold?: number;
  page?: number;
  page_size?: number;
  sort_by?: "proba_oos" | "dt" | "product_id" | "pred_oos";
  sort_dir?: "asc" | "desc";
};

export type AdhocRow = {
  dt: string;                // "YYYY-MM-DD"
  product_id: string;
  store_id: string;
  discount?: number;
  precpt?: number;
  avg_temperature?: number;
  avg_humidity?: number;
  avg_wind_level?: number;
  is_holiday?: number;       // 0 | 1
  sale_amount?: number;
  total_hours_empty_stock?: number;
};

export type PredictAdhocRequest = {
  rows: AdhocRow[];
  threshold?: number;
};

export type PredictAdhocResponse = {
  model_version: "prod";
  count: number;
  items: {
    dt: string;
    product_id: string;
    store_id: string;
    proba_oos: number;     // 0..1
    pred_oos: number;      // 0 or 1
  }[];
  features_used?: {
    dt: string;
    product_id: string;
    store_id: string;
    precpt?: number;
    avg_temperature?: number;
    avg_humidity?: number;
    avg_wind_level?: number;
    [key: string]: any;
  }[];
};

export type DailyFactsRequest = {
  dt: string;              // YYYY-MM-DD
  product_id: string;
  store_id: string;
  sale_amount: number;     // required
  discount?: number;
  total_hours_empty_stock?: number;
  is_holiday?: number;     // 0 | 1
};

export type DailyFactsResponse = {
  message: string;
};