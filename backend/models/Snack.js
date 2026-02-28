const mongoose = require('mongoose');

const SnackSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  title: { type: String, required: true },
  price: { type: Number, required: true },
  sales: { type: Number, required: true },
  profit_margin: { type: Number, required: true },
  description: { type: String }
});

module.exports = mongoose.model('Snack', SnackSchema); 