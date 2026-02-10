'use strict';
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
/**
 * Creating Address Schema Model
 */
const jewellarySchema = new Schema({
    
    jewellary_type: {
        type: String,
        trim: true,
        default: ''
    },
     gender_type: {
   type: String,
    enum: ['Mens', 'Womens'],
    required: true
    },
      metal_type: {
   type: String,
    enum: ['Gold', 'Silver'],
    required: true
    },
    gold_purity:{
         type: String,
        trim: true,
        default: ''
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
  }],

    
},{ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }});

module.exports = mongoose.model('jewellary', jewellarySchema);
