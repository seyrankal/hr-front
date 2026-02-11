import { PrismaClient } from "../src/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const defaultNodeTypes = [
  { name: "Company", color: "#1E40AF", icon: "building", sortOrder: 0 },
  { name: "Country", color: "#047857", icon: "globe", sortOrder: 1 },
  { name: "Business Unit", color: "#7C3AED", icon: "briefcase", sortOrder: 2 },
  { name: "Division", color: "#B45309", icon: "layers", sortOrder: 3 },
  { name: "Management Unit", color: "#BE185D", icon: "users", sortOrder: 4 },
  { name: "Department", color: "#0F766E", icon: "grid", sortOrder: 5 },
  { name: "Birim", color: "#4338CA", icon: "box", sortOrder: 6 },
  { name: "Personel Alanı", color: "#9333EA", icon: "map-pin", sortOrder: 7 },
  { name: "Personel Alt Alanı", color: "#C026D3", icon: "map", sortOrder: 8 },
  { name: "Cost Center", color: "#DC2626", icon: "dollar-sign", sortOrder: 9 },
];

async function main() {
  console.log("Seeding node types...");

  for (const nt of defaultNodeTypes) {
    await prisma.nodeType.upsert({
      where: { name: nt.name },
      update: {},
      create: nt,
    });
  }

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
