export type ProjectPriority = "Low" | "Medium" | "High";
export type ProjectStatus = "Planning" | "In Progress" | "On Hold" | "Completed" | "Cancelled";
export type TaskStatus = "To Do" | "In Progress" | "Completed";
export type TaskPriority = "Low" | "Medium" | "High";
export type DeliverableStatus = "Pending" | "Submitted" | "Approved" | "Revision Required";
export type PaymentMethod =
  | "Bank Transfer"
  | "Credit Card"
  | "PayPal"
  | "Stripe"
  | "Cash"
  | "Crypto"
  | "Other";

export interface ClientType {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  companyName?: string;
  address?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectType {
  _id: string;
  title: string;
  description?: string;
  client: string | ClientType;
  budget: number;
  startDate?: string;
  deadline?: string;
  priority: ProjectPriority;
  status: ProjectStatus;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskType {
  _id: string;
  title: string;
  project: string | ProjectType;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeliverableType {
  _id: string;
  title: string;
  description?: string;
  project: string | ProjectType;
  submissionDate?: string;
  fileUrl?: string;
  status: DeliverableStatus;
  feedback?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentType {
  _id: string;
  client: string | ClientType;
  project: string | ProjectType;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalClients: number;
  activeProjects: number;
  completedProjects: number;
  pendingPayments: number;
  totalEarnings: number;
  revenueOverview: { month: string; earnings: number }[];
  projectStatusDistribution: { name: string; value: number }[];
  upcomingDeadlines: {
    _id: string;
    title: string;
    deadline?: string;
    status: string;
    clientName?: string;
  }[];
  recentProjects: ProjectType[];
  recentPayments: PaymentType[];
}

export interface ClientDetails extends ClientType {
  projects: ProjectType[];
  totalBudget: number;
  totalPaid: number;
  outstandingBalance: number;
}
