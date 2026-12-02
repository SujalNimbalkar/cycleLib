export type BicycleStatus = "Available" | "Borrowed" | "Maintenance" | "Inactive";
export type AcquisitionType = "Donated" | "Purchased" | "Sponsored";

export interface Bicycle {
  bicycleId: string;
  brand: string;
  model: string;
  type: string;
  condition: string;
  location: string;
  acquisitionType: AcquisitionType;
  donorName?: string | null;
  status: BicycleStatus;
  qrIdentifier: string;
  activeTransactionId: string | null;
  createdAt: string;
}
