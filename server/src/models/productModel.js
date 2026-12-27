import mongoose from "mongoose";
import { MAX_PRODUCT_IMAGES } from "../constants/product.js";

const productSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Product name is required"],
      minlength: [3, "Name must be at least 3 characters"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      minlength: [10, "Description too short"],
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: [0, "Price cannot be negative"],
    },

    discountPrice: {
      type: Number,
      validate: {
        validator: function (value) {
          if (value == null) return true;
          return value < this.price;
        },
        message: "Discount price must be less than actual price",
      },
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },

    brand: {
      type: String,
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },

    images: {
      type: [
        {
          url: { type: String, required: true },
          public_id: { type: String, required: true },
        },
      ],
      validate: [
        (value) => value.length <= MAX_PRODUCT_IMAGES,
        `A product can have at most ${MAX_PRODUCT_IMAGES} images`,
      ],
    },

    variants: [
      {
        size: String,
        color: String,
        stock: Number,
      },
    ],

    status: {
      type: String,
      enum: ["active", "inactive", "out_of_stock"],
      default: "active",
    },

    shippingCharge: {
      type: Number,
      default: 0,
    },

    rating: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be negative"],
      max: [5, "Rating cannot be more than 5"],
    },

    numOfReviews: {
      type: Number,
      default: 0,
    },

    reviews: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        name: String,
        rating: Number,
        comment: String,
      },
    ],

    isFeatured: {
      type: Boolean,
      default: false,
    },

    tags: [String],

    attributes: [
      {
        key: { type: String, required: true, trim: true },
        value: { type: String, required: true, trim: true },
        _id: false,
      },
    ],
  },

  {
    timestamps: true,
  },
);

productSchema.index({
  name: "text",
  tags: "text",
});
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
const Product = mongoose.model("Product", productSchema);

export { Product };
