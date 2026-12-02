export type MaintenanceCategory =
  | "Tyre puncture"
  | "Brake problems"
  | "Chain problems"
  | "Pedal problems"
  | "Seat problems"
  | "Handle problems"
  | "General servicing"
  | "Other";

export type MaintenanceStatus = "Pending" | "In Progress" | "Completed";

export interface MaintenancePhotos {
  before: string[];
  after: string[];
}

export interface MaintenanceRecord {
  maintenanceId: string;
  bicycleId: string;
  category: MaintenanceCategory;
  description: string;
  reportedDate: string;
  reportedBy: string;
  repairDate: string | null;
  repairCost: number | null;
  serviceProvider: string | null;
  status: MaintenanceStatus;
  photographs: MaintenancePhotos;
  notes?: string | null;
}
