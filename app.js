const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const mongo_url = "mongodb://127.0.0.1:27017/wanderlust";
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {ListingSchema} = require("./schema.js");
main().then(()=>{
    console.log("connected to DB");
}).catch(err=>{
    console.log(err);
})

async function main(){
    await mongoose.connect(mongo_url);
};

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname,"public")));

app.get("/",(req,res)=>{
    res.send("hi l am root");
});

const validateListing = (req,res,next)=>{
    let {error} = ListingSchema.validate(req.body);
    // console.log(error);
    if(error){
        const msg = error.details.map(el => el.message).join(",");
        throw new ExpressError(400, msg);
    }
    else{
next();
    }

}
// index route
app.get("/listing",wrapAsync(async (req,res)=>{
    const alllisting = await Listing.find({});
    res.render("listings/index.ejs",{alllisting});
    }
));

//new route
app.get("/listing/new",(req,res)=>{
    res.render("listings/new.ejs");
});

// create route
app.post("/listing", validateListing,wrapAsync(async (req,res,next)=>{
    
        const newListing = new Listing(req.body.listing);
        await newListing.save();
        // res.send("listing saved");
        res.redirect("/listing");

    
    
    
}));

// edit route

// const Listing = require("./models/listing.js"); // ✅ use capital 'L'

app.get("/listing/:id/edit", wrapAsync(async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id); // ✅ use model properly
    res.render("listings/edit.ejs", { listing }); // ✅ pass correct listing
}));



// update route
app.put("/listing/:id",validateListing,wrapAsync(async (req,res)=>{
    let {id} = req.params;
    await Listing.findByIdAndUpdate(id,{...req.body.listing});
    res.redirect("/listing");
}));

// delete route
app.delete("/listing/:id",wrapAsync(async (req,res)=>{
    let {id} = req.params;
     let deleted = await Listing.findByIdAndDelete(id);
     console.log(deleted);
     res.redirect("/listing");
     
} ))
// show route
app.get("/listing/:id", wrapAsync(async (req,res)=>{
    
let {id} = req.params;
const listing = await Listing.findById(id);
if (!listing) {
    throw new ExpressError(404, "Listing not found");
}
res.render("listings/show.ejs",{listing});
}));




// app.get("/testListing",async (req,res)=>{
//     let samplelisting = new listing({
//         title:"my new vella",

//         description:"by the beach",
//         price:12000,
//         // location:"vagha border",
//         location:"wagha border",
//         country:"india",

//     });
//      await samplelisting.save();
//      console.log("sample was saved");
//      res.send("successful testing");
// })
app.all(/.*/,(req,res,next)=>{
next(new ExpressError(404,"page not found"));
})
app.use((err,req,res,next)=>{
let{statusCode=500,message="wrong"}=err;
res.status(statusCode).send(message);
// res.render("error.ejs",{message})
})

app.listen(8080,()=>{
    console.log("server is listening on port 8080");
});