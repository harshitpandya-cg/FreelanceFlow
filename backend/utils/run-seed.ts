import { seedDatabase } from "./seed";

async function main() {
  try {
    console.log("Starting database seed...");
    const stats = await seedDatabase();
    console.log("Seed complete! Created:", stats);
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed database:", error);
    process.exit(1);
  }
}

main();
