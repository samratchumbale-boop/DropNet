import {
  pgTable,
  text,
  timestamp,
  integer,
  doublePrecision,
  boolean,
  uuid,
  pgEnum,
} from "drizzle-orm/pg-core";

// Enums
export const userRoleEnum = pgEnum("user_role", ["user", "agent", "admin"]);

export const tankStatusEnum = pgEnum("tank_status", [
  "full",
  "three_quarter",
  "half",
  "quarter",
  "empty",
  "critical",
]);

export const requestStatusEnum = pgEnum("request_status", [
  "pending",
  "assigned",
  "in_transit",
  "delivered",
  "cancelled",
]);

export const tankerStatusEnum = pgEnum("tanker_status", [
  "available",
  "en_route",
  "delivering",
  "returning",
  "maintenance",
]);

export const priorityEnum = pgEnum("priority_level", [
  "low",
  "medium",
  "high",
  "critical",
]);

// Users table for authentication
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  phone: text("phone"),
  role: userRoleEnum("role").default("user").notNull(),
  wardId: uuid("ward_id").references(() => wards.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Sessions table
export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Wards / Zones of Nagpur
export const wards = pgTable("wards", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  zoneNumber: integer("zone_number").notNull(),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  population: integer("population").default(0),
  hasPipeline: boolean("has_pipeline").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Community tanks in settlements
export const communityTanks = pgTable("community_tanks", {
  id: uuid("id").defaultRandom().primaryKey(),
  wardId: uuid("ward_id").references(() => wards.id),
  name: text("name").notNull(),
  address: text("address").notNull(),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  capacityLiters: integer("capacity_liters").notNull().default(5000),
  currentLevel: tankStatusEnum("current_level").default("full"),
  currentLevelPercent: integer("current_level_percent").default(100),
  householdsServed: integer("households_served").default(50),
  lastRefilled: timestamp("last_refilled"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Water requests from residents
export const waterRequests = pgTable("water_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  tankId: uuid("tank_id").references(() => communityTanks.id),
  userId: uuid("user_id").references(() => users.id),
  reportedBy: text("reported_by").notNull(),
  phone: text("phone"),
  reportedLevel: tankStatusEnum("reported_level").notNull(),
  reportedLevelPercent: integer("reported_level_percent").default(0),
  priority: priorityEnum("priority").default("medium"),
  status: requestStatusEnum("status").default("pending"),
  assignedTankerId: uuid("assigned_tanker_id").references(() => tankers.id),
  assignedAgentId: uuid("assigned_agent_id").references(() => users.id),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  resolvedAt: timestamp("resolved_at"),
});

// Water tankers
export const tankers = pgTable("tankers", {
  id: uuid("id").defaultRandom().primaryKey(),
  vehicleNumber: text("vehicle_number").notNull().unique(),
  driverName: text("driver_name").notNull(),
  driverPhone: text("driver_phone"),
  capacityLiters: integer("capacity_liters").notNull().default(10000),
  currentLat: doublePrecision("current_lat"),
  currentLng: doublePrecision("current_lng"),
  status: tankerStatusEnum("status").default("available"),
  depotId: uuid("depot_id").references(() => depots.id),
  tripsToday: integer("trips_today").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Water depots
export const depots = pgTable("depots", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  totalCapacityLiters: integer("total_capacity_liters").default(100000),
  currentStockLiters: integer("current_stock_liters").default(80000),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Delivery log
export const deliveryLogs = pgTable("delivery_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  requestId: uuid("request_id").references(() => waterRequests.id),
  tankerId: uuid("tanker_id").references(() => tankers.id),
  tankId: uuid("tank_id").references(() => communityTanks.id),
  depotId: uuid("depot_id").references(() => depots.id),
  agentId: uuid("agent_id").references(() => users.id),
  litersDelivered: integer("liters_delivered"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  distanceKm: doublePrecision("distance_km"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
