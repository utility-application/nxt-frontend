export type Page<T> = {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
};

export type Wallet = {
    id: string;
    balance: number; // kobo
    balance_naira: string;
    currency: string;
    status: string;
};

export type Me = {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
};

export type Transaction = {
    id: string;
    type: "airtime" | "data" | "electricity" | "cable" | "funding";
    status: "pending" | "processing" | "success" | "failed";
    amount: number; // kobo
    recipient: string;
    provider: string;
    status_message: string;
    metadata: Record<string, unknown>;
    created_at: string;
};