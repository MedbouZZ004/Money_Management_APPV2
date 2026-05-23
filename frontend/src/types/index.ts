export interface AuthDTO {
  email: string;
  password: string;
}

export interface AuthResponse {
  email: string;
  token: string;
}

export interface ProfileRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface ProfileResponse {
  id: number;
  fullName: string;
  email: string;
  profileImageURL?: string;
}

export interface CategoryDTO {
  category_id?: number;
  profileId?: number;
  name: string;
  icon?: string;
  type: "INCOME" | "EXPENSE";
  createdAt?: string;
  updatedAt?: string;
}

export interface ExpenseDTO {
  id?: number;
  name: string;
  icon?: string;
  categoryId: number;
  categoryName?: string;
  amount: number;
  date?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IncomeDTO {
  id?: number;
  name: string;
  icon?: string;
  categoryId: number;
  categoryName?: string;
  amount: number;
  date?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface RecentTransaction {
  id: number;
  profileId?: number;
  icon?: string;
  name: string;
  amount: number;
  date: string;
  type: "INCOME" | "EXPENSE";
}

export interface DashboardData {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  recentTransactions: RecentTransaction[];
}
