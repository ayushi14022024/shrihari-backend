'use strict';
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
/**
 * Creating Address Schema Model
 */


const FeeSchema = new Schema(
  {
    fee: {
      type: String,
      default: ""
    },
    in_time: {
      type: String,
      default: '',
      trim: true,
    },
    out_time: {
      type: String,
      default: '',
      trim: true,
    },
     day: {
      type: String,
      default: '',
      trim: true,
    },
    // in_date: {
    //   type: Date,
    //   default: '',
    //   trim: true,
    // },
    // out_date: {
    //   type: Date,
    //   default: '',
    //   trim: true,
    // },
  },
  {
    timestamps: true,
  }
);





const librarySchema = new Schema({


  library_name: {
    type: String,
    trim: true,
    default: ''
  },
  facilities: [{
    type: String,
    trim: true,
    default: ''
  }],
  fee_structure: {
                    type: [FeeSchema],
                    validate: {
                    validator: function (fee) {
                             return fee.length > 0;
                          },
                          message: 'At least one Record is required',
                        },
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


}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('library', librarySchema);
