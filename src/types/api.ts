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