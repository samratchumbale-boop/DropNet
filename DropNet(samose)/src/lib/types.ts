export type UserRole = "user" | "agent" | "admin";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
  isActive: boolean | null;
}

export interface Ward {
  id: string;
  name: string;
  zoneNumber: number;
  lat: number;
  lng: number;
  population: number;
  hasPipeline: boolean;
}

export interface CommunityTank {
  id: string;
  wardId: string | null;
  name: string;
  address: string;
  lat: number;
  lng: number;
  capacityLiters: number;
  currentLevel: string | null;
  currentLevelPercent: number | null;
  householdsServed: number | null;
  lastRefilled: string | null;
  wardName: string | null;
  zoneNumber: number | null;
}

export interface WaterRequest {
  id: string;
  tankId: string | null;
  userId: string | null;
  reportedBy: string;
  phone: string | null;
  reportedLevel: string;
  reportedLevelPercent: number | null;
  priority: string | null;
  status: string | null;
  assignedTankerId: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  tankName: string | null;
  tankAddress: string | null;
  tankLat: number | null;
  tankLng: number | null;
  tankerVehicle: string | null;
  tankerDriver: string | null;
  tankerPhone: string | null;
  tankerStatus: string | null;
  tankerLat: number | null;
  tankerLng: number | null;
  tankerCapacity?: number | null;
}

export interface Tanker {
  id: string;
  vehicleNumber: string;
  driverName: string;
  driverPhone: string | null;
  capacityLiters: number;
  currentLat: number | null;
  currentLng: number | null;
  status: string | null;
  depotId: string | null;
  tripsToday: number | null;
  depotName: string | null;
}

export interface Depot {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  totalCapacityLiters: number | null;
  currentStockLiters: number | null;
  isActive: boolean | null;
}

export interface Stats {
  totalTanks: number;
  totalTankers: number;
  totalWards: number;
  pendingRequests: number;
  criticalTanks: number;
  availableTankers: number;
  totalDeliveries: number;
  totalLitersDelivered: number;
  levelDistribution: Array<{ level: string | null; count: number }>;
  tankerDistribution: Array<{ status: string | null; count: number }>;
}
