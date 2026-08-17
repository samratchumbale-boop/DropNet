import { db } from "./index";
import {
  wards,
  communityTanks,
  tankers,
  depots,
  waterRequests,
  users,
  sessions,
  deliveryLogs,
} from "./schema";
import bcrypt from "bcryptjs";

// Nagpur ward data with real coordinates
const nagpurWards = [
  { name: "Lakadganj", zoneNumber: 1, lat: 21.1667, lng: 79.0833, population: 45000, hasPipeline: false },
  { name: "Dharampeth", zoneNumber: 2, lat: 21.1466, lng: 79.0752, population: 38000, hasPipeline: true },
  { name: "Hanuman Nagar", zoneNumber: 3, lat: 21.1280, lng: 79.0550, population: 52000, hasPipeline: false },
  { name: "Dhantoli", zoneNumber: 4, lat: 21.1400, lng: 79.0880, population: 34000, hasPipeline: true },
  { name: "Nehru Nagar", zoneNumber: 5, lat: 21.1350, lng: 79.1020, population: 48000, hasPipeline: false },
  { name: "Gandhibagh", zoneNumber: 6, lat: 21.1550, lng: 79.0950, population: 41000, hasPipeline: false },
  { name: "Sataranjipura", zoneNumber: 7, lat: 21.1380, lng: 79.1150, population: 56000, hasPipeline: false },
  { name: "Lashkaribagh", zoneNumber: 8, lat: 21.1500, lng: 79.0680, population: 37000, hasPipeline: true },
  { name: "Mangalwari", zoneNumber: 9, lat: 21.1450, lng: 79.0820, population: 43000, hasPipeline: false },
  { name: "Ashi Nagar", zoneNumber: 10, lat: 21.1200, lng: 79.1000, population: 61000, hasPipeline: false },
];

const tankLevels: Array<"full" | "three_quarter" | "half" | "quarter" | "empty" | "critical"> = [
  "full", "three_quarter", "half", "quarter", "empty", "critical"
];
const levelPercents: Record<string, number> = {
  full: 100, three_quarter: 75, half: 50, quarter: 25, empty: 10, critical: 0
};

export async function seed() {
  console.log("🌱 Seeding DropNet database...");

  // Clear existing data in correct order
  await db.delete(deliveryLogs);
  await db.delete(waterRequests);
  await db.delete(tankers);
  await db.delete(communityTanks);
  await db.delete(depots);
  await db.delete(sessions);
  await db.delete(users);
  await db.delete(wards);

  // Create demo users
  const hashedPassword = await bcrypt.hash("password123", 12);

  const demoUsers = [
    { email: "agent@dropnet.com", password: hashedPassword, name: "Rajesh Kumar (Agent)", phone: "9876543210", role: "agent" as const },
    { email: "agent2@dropnet.com", password: hashedPassword, name: "Priya Sharma (Agent)", phone: "9876543211", role: "agent" as const },
    { email: "user@dropnet.com", password: hashedPassword, name: "Amit Verma", phone: "9876543212", role: "user" as const },
    { email: "user2@dropnet.com", password: hashedPassword, name: "Sunita Devi", phone: "9876543213", role: "user" as const },
  ];

  const insertedUsers = await db.insert(users).values(demoUsers).returning();
  console.log(`✅ Created ${insertedUsers.length} demo accounts:`);
  console.log("   🛡️  Agent: agent@dropnet.com / password123");
  console.log("   👤 User:  user@dropnet.com / password123");

  // Find the user account for seeded requests
  const demoUser = insertedUsers.find(u => u.role === "user");

  // Insert wards
  const insertedWards = await db.insert(wards).values(nagpurWards).returning();
  console.log(`✅ Inserted ${insertedWards.length} wards`);

  // Insert depots
  const depotData = [
    { name: "NMC Central Water Depot", address: "Civil Lines, Nagpur", lat: 21.1520, lng: 79.0810, totalCapacityLiters: 200000, currentStockLiters: 150000, isActive: true },
    { name: "Ambazari Water Works", address: "Ambazari, Nagpur", lat: 21.1350, lng: 79.0480, totalCapacityLiters: 300000, currentStockLiters: 220000, isActive: true },
    { name: "Gorewada WTP", address: "Gorewada, Nagpur", lat: 21.1850, lng: 79.0350, totalCapacityLiters: 500000, currentStockLiters: 380000, isActive: true },
  ];
  const insertedDepots = await db.insert(depots).values(depotData).returning();
  console.log(`✅ Inserted ${insertedDepots.length} depots`);

  // Insert community tanks (2-3 per ward)
  const tankData: Array<{
    wardId: string;
    name: string;
    address: string;
    lat: number;
    lng: number;
    capacityLiters: number;
    currentLevel: "full" | "three_quarter" | "half" | "quarter" | "empty" | "critical";
    currentLevelPercent: number;
    householdsServed: number;
    lastRefilled: Date;
  }> = [];

  insertedWards.forEach((ward, idx) => {
    const numTanks = idx % 3 === 0 ? 3 : 2;
    for (let i = 0; i < numTanks; i++) {
      const levelIdx = (idx * 2 + i) % tankLevels.length;
      const level = tankLevels[levelIdx];
      tankData.push({
        wardId: ward.id,
        name: `${ward.name} Tank ${i + 1}`,
        address: `${ward.name} Ward, Sector ${i + 1}, Nagpur`,
        lat: ward.lat + (Math.random() - 0.5) * 0.01,
        lng: ward.lng + (Math.random() - 0.5) * 0.01,
        capacityLiters: [5000, 8000, 10000, 12000][i % 4],
        currentLevel: level,
        currentLevelPercent: levelPercents[level],
        householdsServed: 30 + Math.floor(Math.random() * 70),
        lastRefilled: new Date(Date.now() - Math.random() * 7 * 24 * 3600000),
      });
    }
  });

  const insertedTanks = await db.insert(communityTanks).values(tankData).returning();
  console.log(`✅ Inserted ${insertedTanks.length} community tanks`);

  // Insert tankers
  const tankerData = [
    { vehicleNumber: "MH-31-AB-1234", driverName: "Rajesh Patil", driverPhone: "9876543210", capacityLiters: 10000, currentLat: 21.1520, currentLng: 79.0810, status: "available" as const, depotId: insertedDepots[0].id, tripsToday: 2 },
    { vehicleNumber: "MH-31-CD-5678", driverName: "Suresh Wagh", driverPhone: "9876543211", capacityLiters: 12000, currentLat: 21.1350, currentLng: 79.0480, status: "en_route" as const, depotId: insertedDepots[1].id, tripsToday: 3 },
    { vehicleNumber: "MH-31-EF-9012", driverName: "Mohan Kale", driverPhone: "9876543212", capacityLiters: 8000, currentLat: 21.1667, currentLng: 79.0833, status: "delivering" as const, depotId: insertedDepots[0].id, tripsToday: 1 },
    { vehicleNumber: "MH-31-GH-3456", driverName: "Anil Deshmukh", driverPhone: "9876543213", capacityLiters: 15000, currentLat: 21.1850, currentLng: 79.0350, status: "available" as const, depotId: insertedDepots[2].id, tripsToday: 4 },
    { vehicleNumber: "MH-31-IJ-7890", driverName: "Pramod Shinde", driverPhone: "9876543214", capacityLiters: 10000, currentLat: 21.1280, currentLng: 79.0550, status: "returning" as const, depotId: insertedDepots[1].id, tripsToday: 2 },
    { vehicleNumber: "MH-31-KL-2345", driverName: "Vinod Jadhav", driverPhone: "9876543215", capacityLiters: 12000, currentLat: 21.1400, currentLng: 79.0880, status: "available" as const, depotId: insertedDepots[2].id, tripsToday: 0 },
  ];

  const insertedTankers = await db.insert(tankers).values(tankerData).returning();
  console.log(`✅ Inserted ${insertedTankers.length} tankers`);

  // Insert sample water requests for the demo user
  const requestData: Array<{
    tankId: string;
    userId: string | null;
    reportedBy: string;
    phone: string;
    reportedLevel: "full" | "three_quarter" | "half" | "quarter" | "empty" | "critical";
    reportedLevelPercent: number;
    priority: "low" | "medium" | "high" | "critical";
    status: "pending" | "assigned" | "in_transit" | "delivered" | "cancelled";
    notes: string;
  }> = [];

  const priorityMap: Record<string, "low" | "medium" | "high" | "critical"> = {
    critical: "critical", empty: "high", quarter: "medium", half: "low"
  };

  // Create some requests linked to the demo user
  insertedTanks.forEach((tank, idx) => {
    if (tank.currentLevel && ["critical", "empty", "quarter"].includes(tank.currentLevel)) {
      const isUserRequest = idx % 2 === 0; // Some linked to user, some not
      requestData.push({
        tankId: tank.id,
        userId: isUserRequest && demoUser ? demoUser.id : null,
        reportedBy: isUserRequest && demoUser ? demoUser.name : ["Sita Devi", "Ramu Kaka", "Lata Bai"][idx % 3],
        phone: isUserRequest && demoUser ? demoUser.phone ?? "9876543212" : `98765${String(43200 + idx).padStart(5, "0")}`,
        reportedLevel: tank.currentLevel as "critical" | "empty" | "quarter",
        reportedLevelPercent: tank.currentLevelPercent ?? 0,
        priority: priorityMap[tank.currentLevel] ?? "medium",
        status: idx % 4 === 0 ? "assigned" : idx % 4 === 1 ? "in_transit" : "pending",
        notes: `Water urgently needed. ${tank.householdsServed} families affected.`,
      });
    }
  });

  if (requestData.length > 0) {
    const insertedRequests = await db.insert(waterRequests).values(requestData).returning();
    console.log(`✅ Inserted ${insertedRequests.length} sample water requests`);
  }

  console.log("\n🎉 DropNet seeding complete!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Demo Accounts:");
  console.log("  🛡️  Agent Portal: agent@dropnet.com / password123");
  console.log("  👤 User Portal:  user@dropnet.com / password123");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}
