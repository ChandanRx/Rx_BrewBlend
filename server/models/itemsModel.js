import mongoose from "mongoose";

const Items = mongoose.Schema({
  itemName: {
    type: String,
    required: true,
    trim: true,
  },
  photo: {
    type: String,
    // required: true,
  },
  category: {
    type: String,
    required: true,
    enum: ["Tea", "Coffee", "Bakery"],
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  discount: {             // optional discount field
    type: Number,         // can store percentage or fixed value
    min: 0,
    max: 100,             // if using percentage
    default: 0,
  },
  description: {
    type: String,
    trim: true,
  },
  available: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, { versionKey: false });

const ItemsSchema = mongoose.model("items", Items);
export default ItemsSchema;
