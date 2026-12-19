import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { config } from "dotenv";

// Load .env.local since tsx doesn't auto-load it like Next.js
config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI not set. Please set it in .env.local");
  process.exit(1);
}

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    const db = mongoose.connection.db!;

    // Clear existing data
    await db.collection("users").deleteMany({});
    await db.collection("vendors").deleteMany({});
    await db.collection("payouts").deleteMany({});
    await db.collection("payoutaudits").deleteMany({});
    console.log("🗑️  Cleared existing data");

    // Seed users
    const opsPassword = await bcrypt.hash("ops123", 10);
    const finPassword = await bcrypt.hash("fin123", 10);

    const now = new Date();
    const { insertedIds: userIds } = await db.collection("users").insertMany([
      { email: "ops@demo.com", password: opsPassword, role: "OPS", name: "Priya Shah", createdAt: now, updatedAt: now },
      { email: "finance@demo.com", password: finPassword, role: "FINANCE", name: "Rahul Mehta", createdAt: now, updatedAt: now },
    ]);
    const opsId = userIds[0];
    const finId = userIds[1];
    console.log("👤 Seeded users: ops@demo.com (OPS), finance@demo.com (FINANCE)");

    // Seed sample vendors (fictional businesses)
    const vendorDocs = [
      { name: "Shree Ganesh Printers", upi_id: "ganeshprint@okhdfc", bank_account: null, ifsc: null },
      { name: "Sabarmati Logistics Pvt Ltd", upi_id: null, bank_account: "50200012345678", ifsc: "HDFC0001234" },
      { name: "CloudNest Hosting", upi_id: "cloudnest@icici", bank_account: "002105012345", ifsc: "ICIC0000021" },
      { name: "Patel Office Supplies", upi_id: "pateloffice@ybl", bank_account: null, ifsc: null },
      { name: "BrightSpark Electricals", upi_id: null, bank_account: "917020012345678", ifsc: "UTIB0000079" },
      { name: "Kavya Catering Services", upi_id: "kavyacater@oksbi", bank_account: "38912345678", ifsc: "SBIN0000813" },
    ].map((v) => ({ ...v, is_active: true, createdAt: now, updatedAt: now }));
    const { insertedIds: vendorIds } = await db.collection("vendors").insertMany(vendorDocs);
    console.log(`🏢 Seeded ${vendorDocs.length} sample vendors`);

    // Seed payouts in every stage of the workflow, with a matching audit trail
    const daysAgo = (d: number, h = 10) => {
      const t = new Date(now);
      t.setDate(t.getDate() - d);
      t.setHours(h, 0, 0, 0);
      return t;
    };
    type Status = "Draft" | "Submitted" | "Approved" | "Rejected";
    const payoutPlan: { v: number; amount: number; mode: string; note: string; status: Status; age: number; reason?: string }[] = [
      { v: 0, amount: 18500, mode: "UPI", note: "Brochures for December trade fair", status: "Submitted", age: 1 },
      { v: 1, amount: 142000, mode: "NEFT", note: "November freight charges", status: "Submitted", age: 2 },
      { v: 2, amount: 23999, mode: "IMPS", note: "Annual server renewal", status: "Approved", age: 3 },
      { v: 5, amount: 36400, mode: "UPI", note: "Team lunch for quarterly review", status: "Draft", age: 0 },
      { v: 4, amount: 87250, mode: "NEFT", note: "Office rewiring, phase 2", status: "Rejected", age: 4, reason: "Invoice total does not match the quote. Please attach the revised invoice." },
      { v: 3, amount: 6420, mode: "UPI", note: "Stationery restock", status: "Approved", age: 6 },
      { v: 1, amount: 98500, mode: "NEFT", note: "October freight charges", status: "Approved", age: 12 },
      { v: 0, amount: 12000, mode: "UPI", note: "Visiting cards for new staff", status: "Draft", age: 1 },
      { v: 2, amount: 4999, mode: "IMPS", note: "Extra storage add-on", status: "Submitted", age: 0 },
      { v: 5, amount: 52800, mode: "NEFT", note: "Diwali celebration catering", status: "Approved", age: 20 },
      { v: 4, amount: 15600, mode: "IMPS", note: "Emergency repair, server room AC", status: "Approved", age: 9 },
      { v: 3, amount: 2150, mode: "UPI", note: "Printer toner", status: "Rejected", age: 7, reason: "Duplicate of an earlier request." },
    ];

    let payoutCount = 0;
    for (const plan of payoutPlan) {
      const created = daysAgo(plan.age, 10);
      const submitted = daysAgo(plan.age, 12);
      const decided = daysAgo(plan.age, 16);
      const last = plan.status === "Draft" ? created : plan.status === "Submitted" ? submitted : decided;
      const { insertedId } = await db.collection("payouts").insertOne({
        vendor_id: vendorIds[plan.v],
        amount: plan.amount,
        mode: plan.mode,
        note: plan.note,
        status: plan.status,
        decision_reason: plan.reason ?? null,
        created_by: opsId,
        created_at: created,
        updated_at: last,
      });
      const audits = [{ payout_id: insertedId, action: "CREATED", performed_by: opsId, performed_at: created }];
      if (plan.status !== "Draft") audits.push({ payout_id: insertedId, action: "SUBMITTED", performed_by: opsId, performed_at: submitted });
      if (plan.status === "Approved" || plan.status === "Rejected")
        audits.push({ payout_id: insertedId, action: plan.status.toUpperCase(), performed_by: finId, performed_at: decided });
      await db.collection("payoutaudits").insertMany(audits);
      payoutCount++;
    }
    console.log(`💸 Seeded ${payoutCount} sample payouts with audit history`);

    console.log("\n🎉 Seed complete! You can now login with:");
    console.log("   OPS:     ops@demo.com / ops123");
    console.log("   FINANCE: finance@demo.com / fin123");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }
}

seed();
