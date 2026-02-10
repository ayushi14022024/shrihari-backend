'use strict';
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
/**
 * Creating Address Schema Model
 */


const clothSchema = new Schema(
  {
    gender_type: {
   type: String,
    enum: ['Mens', 'Womens',"Kids"],
    required: true
    },
    clothes_type: {
     type: String,
    enum: ['Jeans', 'T-Shirt',"Undergarments","Other"],
    required: true
    },
    images: [{
    type: String,
    trim: true,
    default: ''
  }],
  vedios: [{
    type: String,
    trim: true,
    default: ''
  }]

  
  },
  {
    timestamps: true,
  }
);





const clothesSchema = new Schema({


  clothes_store_name: {
    type: String,
    trim: true,
    default: ''
  },
  clothes_details: {
                    type: [clothSchema],
                    validate: {
                    validator: function (cloth) {
                             return cloth.length > 0;
                          },
                          message: 'At least one Record is required',
                        },
                 },
 


}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('clothes', clothesSchema);
