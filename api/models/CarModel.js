import mongoose from 'mongoose';
const { Schema } = mongoose;

const carSchema = new Schema({
  name: {
  type: String,
  required: true
  }, 
  type: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  }, 
  city: {
  type: String, 
  required: true
  },
  images: {
    type: [String]
  },
  luxus: {
    type: Boolean,
    default: false
  },
  automatic: {
    type: Boolean,
    default: false
  },
  fuel: {
    type: String,
    required:true
  },
  seats: {
    type: Number,
    required:true
  },
  featured: {
    type: Boolean,
    default: false
  },
  unavailable: [{start: {type: Date}, end: {type: Date}, allday: {type: Boolean}}]  //[{type: Date}]

}, {timestamps: true});

export const Car = mongoose.model('Car', carSchema);