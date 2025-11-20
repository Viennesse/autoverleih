import mongoose from 'mongoose';
const { Schema } = mongoose;

const userSchema = new Schema({
  userName: {
  type: String,
  }, 
  UserSurname: {
    type: String
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true,
  },
  city: {
    type: String
  },
  street: {
    type: String
  },
  postcode: {
    type: Number
  },
  telefon: {
    type: Number
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  isEmailConfirmed: {
     type: Boolean, 
     default: false
  }
});

export const User = mongoose.model('User', userSchema);