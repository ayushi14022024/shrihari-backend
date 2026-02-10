'use strict';
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
/**
 * Creating Address Schema Model
 */


const coinSchema = new Schema(
  {
  
    metal_type: {
     type: String,
    enum: ['Gold', 'Silver'],
    required: true
    },
      religious: {
     type: String,
      default:''
    },
     gold_purity: {
     type: String,
      default:''
    },
    images: [{
    type: String,
    trim: true,
    default: ''
  }],


  
  },
  {
    timestamps: true,
  }
);





const coinsSchema = new Schema({

  coins_details: {
                    type: [coinSchema],
                    validate: {
                    validator: function (coin) {
                             return coin.length > 0;
                          },
                          message: 'At least one Record is required',
                        },
                 },
 


}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('coins', coinsSchema);
