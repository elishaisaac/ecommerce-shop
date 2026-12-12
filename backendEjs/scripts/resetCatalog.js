import "dotenv/config"
import mongoose from "mongoose"
import readline from "node:readline/promises"

import Order from "../Models/OrderModel.js"
import OrderedItem from "../Models/OrderedItemModel.js"
import OrderAddress from "../Models/OrderAddressModel.js"
import OrderDiscount from "../Models/OrderDiscountModel.js"
import Coupon from "../Models/CouponModel.js"
import VariantAttributeValue from "../Models/VariantAttributeValueModel.js"
import ProductVariant from "../Models/ProductVariantModel.js"
import ProductAttribute from "../Models/ProductAttributeModel.js"
import Product from "../Models/ProductModel.js"
import AttributeValue from "../Models/AttributeValueModel.js"
import Attribute from "../Models/AttributeModel.js"
import Brand from "../Models/BrandModel.js"
import Category from "../Models/CategoryModel.js"

const apply = process.argv.includes("--apply")

const targets = [
    ["Orders", Order],
    ["Ordered items", OrderedItem],
    ["Order addresses", OrderAddress],
    ["Order discounts", OrderDiscount],
    ["Coupons", Coupon],
    ["Variant attribute values", VariantAttributeValue],
    ["Product variants", ProductVariant],
    ["Product attributes", ProductAttribute],
    ["Products", Product],
    ["Attribute values", AttributeValue],
    ["Attributes", Attribute],
    ["Brands", Brand],
    ["Categories", Category]
]

await mongoose.connect(process.env.MONGO_URI)
const dbName = mongoose.connection.name

console.log(`\nDatabase: ${dbName} on ${mongoose.connection.host}\n`)

for (const [label, Model] of targets) {
    console.log(`${label.padEnd(26)} ${await Model.countDocuments()}`)
}
console.log("\nUsers, roles and permissions are NOT touched.")

if (!apply) {
    console.log("\nDry run only. Nothing was deleted. Add --apply to delete.")
    await mongoose.disconnect()
    process.exit(0)
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
const answer = await rl.question(`\nType the database name (${dbName}) to confirm deletion: `)
rl.close()

if (answer.trim() !== dbName) {
    console.log("Name did not match. Nothing was deleted.")
    await mongoose.disconnect()
    process.exit(1)
}

for (const [label, Model] of targets) {
    const result = await Model.deleteMany({})
    console.log(`Deleted ${result.deletedCount} from ${label}`)
}

console.log("\nDone. Your admin login still works.")
await mongoose.disconnect()