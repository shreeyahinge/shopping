const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema({
  customerName: String,
  items: Array,
  total: Number,
  status: {
    type: String,
    default: "Order Placed"
  }
});

module.exports = mongoose.model("Order", OrderSchema);