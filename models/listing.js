const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const listingSchema = new Schema({
title:{
    type:String,
    required:true,
},
description:String,
image:{
    type:String,
    default:"C:\Users\SOFTLINK\Downloads\Snapchat-866652095.jpg",
    set:(v)=>
     v ==="" 
     ? "C:\Users\SOFTLINK\Downloads\Snapchat-866652095.jpg"
     :v,
},
price:Number,
location:String,
country:String,
image:{
    filename:String,
    url:String,
}
});

const Listing = mongoose.model("Listing",listingSchema);
module.exports = Listing;