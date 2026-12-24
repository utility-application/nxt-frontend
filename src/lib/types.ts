export type Page<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type Wallet = {
  id: string;
  balance: number;
  balance_naira: string;
  currency: string;
  status: string;
};

export type Me = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  created_at: string;
  has_pin?: boolean;
};

export type Transaction = {
  id: string;
  type: "airtime" | "data" | "electricity" | "cable" | "funding";
  status: "pending" | "processing" | "success" | "failed";
  amount: number;
  recipient: string;
  provider: string;
  status_message: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type DataPlan = {
  id: string;
  network: string;
  name: string;
  price: number;
  price_naira: string;
};

export type CablePlan = {
  id: string;
  provider: string;
  name: string;
  price: number;
  price_naira: string;
};
export type Funding = {
  id: string;
  amount: number;
  status: "pending" | "success" | "failed" | "review";
  checkout_url: string;
  status_message: string;
  created_at: string;
};
export type Disco = {
  id: string;
  name: string;
};
