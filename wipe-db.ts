import { adminDb } from "./src/lib/firebase-admin";

async function wipe() {
  if (!adminDb) {
    console.log("No admin db connected");
    process.exit(1);
    return;
  }
  
  try {
    const users = await adminDb.collection("users").get();
    let userCount = 0;
    for (const doc of users.docs) {
      await doc.ref.delete();
      userCount++;
    }
    console.log(`Deleted ${userCount} users`);

    const donations = await adminDb.collection("donations").get();
    let donationCount = 0;
    for (const doc of donations.docs) {
      await doc.ref.delete();
      donationCount++;
    }
    console.log(`Deleted ${donationCount} donations`);
    
    console.log("Database wipe complete.");
    process.exit(0);
  } catch (error) {
    console.error("Error wiping database:", error);
    process.exit(1);
  }
}

wipe();
