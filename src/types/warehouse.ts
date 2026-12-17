export type WarehouseOperationalStatus =
  | "operationnel"
  | "maintenance"
  | "ferme";

export type WarehouseZoneType =
  | "stockage"
  | "reception"
  | "transit"
  | "quarantaine"
  | "endommage";

export interface WarehouseZone {
  id: string;
  code: string;
  name: string;
  type: WarehouseZoneType;
  capacityUnits: number;
  occupiedUnits: number;
}

export interface WarehouseRecord {
  id: string;
  code: string;
  name: string;
  city: string;
  country: string;
  address: string;
  manager: string;
  phone: string;
  capacityUnits: number;
  occupiedUnits: number;
  stockValueFCFA: number;
  status: WarehouseOperationalStatus;
  zones: WarehouseZone[];
}
