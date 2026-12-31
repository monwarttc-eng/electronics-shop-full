// Adds sample data for testing. Safe to run twice: products that already exist are skipped.
import mongoose from "mongoose";

const { MONGODB_URI, ADMIN_USER } = process.env;
if (!MONGODB_URI) throw new Error("MONGODB_URI is missing in .env.local");

// sku, name, buy ৳, sell ৳, bought, sold, supplier, customer, amount still due ৳, days ago bought
const rows = [
  ["AC-GR-15", "Gree 1.5 ton inverter AC", 52000, 61500, 8, 2, "Gree Distributor", "Nasrin Akter", 21500, 20],
  ["RF-WL-28", "Walton 280L refrigerator", 31000, 36900, 12, 3, "Walton Plaza Supply", "Rahim Uddin", 0, 18],
  ["TV-SN-43", "Sony 43 inch smart TV", 46000, 54500, 5, 3, "Sony Dealer", "Karim Hossain", 10000, 15],
  ["WM-SS-07", "Samsung 7kg washing machine", 33500, 39800, 6, 1, "Samsung Dealer", "Sumaiya Islam", 0, 12],
  ["FN-VS-56", "Vision 56 inch ceiling fan", 2600, 3300, 30, 30, "Vision Supply", "Jamal Traders", 9000, 10],
  ["MW-SH-25", "Sharp 25L microwave oven", 11500, 14200, 7, 0, "Sharp Dealer", "", 0, 5],
];

await mongoose.connect(MONGODB_URI);
const db = mongoose.connection;
const admin = await db.collection("users").findOne(ADMIN_USER ? { username: ADMIN_USER } : { role: "admin" });
if (!admin) throw new Error("Run `npm run create-admin` first.");

let added = 0;
for (const [sku, name, buy, sell, bought, sold, supplier, customer, due, daysAgo] of rows) {
  if (await db.collection("products").findOne({ sku })) continue;
  const product = new mongoose.Types.ObjectId();
  const invoice = (type, party, qty, rate, unpaid, days) => {
    const date = new Date(Date.now() - days * 86_400_000);
    return {
      type, party, product, productName: name, qty, rate: rate * 100, unitCost: buy * 100,
      total: qty * rate * 100, paid: (qty * rate - unpaid) * 100, method: "cash",
      createdBy: admin._id, createdAt: date, updatedAt: date, __v: 0,
    };
  };
  const invoices = [invoice("purchase", supplier, bought, buy, 0, daysAgo)];
  if (sold) invoices.push(invoice("sale", customer, sold, sell, due, Math.floor(daysAgo / 3)));

  await db.transaction(async (session) => {
    await db.collection("products").insertOne({
      _id: product, sku, name, sellPrice: sell * 100, avgCost: buy * 100, stock: bought - sold,
      createdAt: new Date(), updatedAt: new Date(), __v: 0,
    }, { session });
    await db.collection("invoices").insertMany(invoices, { session });
  });
  added++;
}
await mongoose.disconnect();
console.log(`Sample data ready. Products added: ${added}, skipped: ${rows.length - added}.`);
