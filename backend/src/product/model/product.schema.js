import { timeStamp } from "console";
import mongoose from "mongoose";

const producSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product Name is Required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Product Description is Required"],
      minLength: [
        10,
        "Product Description should be 10 atleast 10 character Long.",
      ],
    },
    price: {
      type: Number,
      required: [true, "Product Price is Required"],
      maxLength: [8, "Price can be upto 8 digit."],
    },
    rating: {
      type: Number,
      default: 0,
    },
    images: [
      {
        public_id: {
          type: String,
          required: true,
        },
        url: {
          type: String,
          required: true,
        },
      },
    ],
    category: {
      type: String,
      required: [true, "Product Category is Required."],
      enum: [
        "Mobile",
        "Electronics",
        "Clothing",
        "Home & Garden",
        "Automotive",
        "Health & Beauty",
        "Sports & Outdoors",
        "Toys & Games",
        "Books & Media",
        "Jewelry",
        "Food & Grocery",
        "Furniture",
        "Shoes",
        "Pet Supplies",
        "Office Supplies",
        "Baby & Kids",
        "Art & Collectibles",
        "Travel & Luggage",
        "Music Instruments",
        "Electrical Appliances",
        "Handmade Crafts",
      ],
    },
    stock: {
      type: Number,
      required: [true, "Product Stock is Required."],
      maxLength: [5, "Product Stock can be upto 5 digits."],
      default: 1,
    },
    reviews: [
      {
        user: {
          type: mongoose.Schema.ObjectId,
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        rating: {
          type: Number,
          required: true,
        },
        comment: {
          type: String,
        },
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now(),
    },
  },
  { timestamps: true }
);

const ProductModel = mongoose.model("Product", producSchema);
export default ProductModel;
