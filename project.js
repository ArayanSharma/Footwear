var express=require("express");
var app=express();
app.use(express.static('footwear'))
var bd=require('body-parser'); 
var ed=bd.urlencoded({extended:false});


var my=require("mysql");
var con=my.createConnection({host:"127.0.0.1",user:'root',password:"",database:'footwear'})
con.connect(function(err){
    if(err) throw err;

    console.log("connected to mysql");
});

app.set('view engine','ejs');






//----------------------Multer-------------------------------------------------------------------------------------------------------------------------------------------------------------------->

////file upload ke liye multer module include karte hai
const multer = require('multer');
const { render } = require("ejs");
const st = multer.diskStorage({
  destination: function (req, file, cb) {

    cb(null, 'footwear/uploads/');  //folder jaha file store hogi (path)    
  },
  filename: function (req, file, cb) {
    
    cb(null, file.originalname);
  }
});

const upload = multer({ storage: st });

//----------------------------------------------------------------------------------------------------------------------------------->
//------------------------Session---------------------------------------------------------------------------------------------------->

const session = require('express-session');
app.use(session({
  secret: 'hwaowsjjd23', // Replace with a strong, random key
  resave: true,
  saveUninitialized: true
}));


//------------------------------------------------------------------------------------------------------------------------------------->

//  EJS ke file lene ke liye (welcone , name....)
app.use(function(req, res, next) {
  res.locals.aname = req.session.Lname;
  res.locals.aemail= req.session.Lemail;
  next();
});

//--------------------------------------------------------------------------------------------------------------

//------------------------------dynamic data --------------------------------------------------------------------

app.get("/",function(req,res){
   
    var q= "select * from products"
    con.query(q,function(err,result){
        if(err) throw err;
        res.render("index.ejs",{data:result});

    });
});
app.get("/index",function(req,res){
    redirect("/");
});

//------------------------------------------------------------------------------------------------------------------------>

app.get("/about",function(req,res){
    res.sendFile("./footwear/about.html",{root:__dirname});
});
app.get("/men",function(req,res){
  res.sendFile("./footwear/men.html",{root:__dirname});
});
app.get("/women",function(req,res){
    res.sendFile("./footwear/women.html",{root:__dirname});
});
app.get("/product-details",function(req,res){
    res.sendFile("./footwear/product-details.html",{root:__dirname});
});

app.get("/checkout",function(req,res){
    res.sendFile("./footwear/checkout.html",{root:__dirname});

});
app.get("/adash",function(req,res){ 
    render("Dashboard");


    
});

//---------------------------------------------------------------------------------------------------------------------------------->

app.get("/login",function(req,res){
    res.sendFile("./footwear/login.html",{root:__dirname});
});

//login page ka database m email check krne ke liye

app.post("/loginprocess",ed,function(req,res){ 
    var le=req.body.lemail;
    var lp=req.body.lpassword;
    var q="select * from users where email ='"+le+"'";
    con.query(q,function(err,result){
    var l= result.length;       //check length 0 se greater hui to(logic)
    if(l>0){                  
        if(result[0].password==lp){
            res.send("valid user");
        }
        else{
            res.send("invalid password");
        }
    }
    else{
            res.send("email is not found");
        }

});
});

//---------------------------------------------------------------------------------------------------------------------------------->

//---------------------------------------------------------------------------------------------------------------------------------->
//routing 

app.get("/Register",function(req,res){
    res.sendFile("./footwear/register.html",{root:__dirname});
});
//register page ka database m data insert krne ke liye
    
app.post("/registerprocess",ed,function(req,res){  
    var n=req.body.rname;
    var e=req.body.remail;
    var p=req.body.rpassword;
    var qt="insert into users values('"+n+"','"+e+"','"+p+"')";
con.query(qt,function(err,result){
    if(err) throw err;
    res.send("you are successful registration");
});
});

//--------------------------------------user page contact ------------------------------------------------------------------------------------------------>
//routing

app.get("/contact",function(req,res){
    
    res.sendFile("./footwear/contact.html",{root:__dirname});
});

 //contact page ka datebase m data insert krne ke liye

app.post("/contprocess",ed,function(req,res){
    var f=req.body.cfname;
    var l=req.body.clname;
    var e=req.body.cemail;
    var s=req.body.csubject;
    var mm=req.body.cmessage;
  var qt="insert into contact values('"+f+"','"+l+"','"+e+"','"+s+"','"+mm+"')";
con.query(qt,function(err,result){
    if(err) throw err;
    res.send("you are successful contact");
 
        
});

}); 




//------------------------------------------------------------------------------------------------------------------------------------------>


app.get("/order",function(req,res){
    res.sendFile("./footwear/order.html",{root:__dirname});
});
app.get("/wishlist",function(req,res){
    res.sendFile("./footwear/wishlist.html",{root:__dirname});
});

//--------------------------------------------------------------------------------------------------------------------------------------------->

app.get("/admin",function(req,res){
    res.sendFile("./footwear/adminLogin.html",{root:__dirname});
});

//1 admin dashboard dono ma hona chaiye (.html , .ejs-views)
//2 sql table in database
//3 routing adminLogin 
//4 connect 


// connect 
app.post("/adminLoginprocess",ed,function(req,res){
    var a=req.body.email;
    var b=req.body.password;
    var q="select * from admin where email = ?";
    con.query(q,[a],function(err,result){
    if(err){
        res.send("Error: " + err.message);
        return;
    }
    var l= result.length;
    if(l>0){
        if(result[0].password==b){
            req.session.aname=result[0].name;    // 1 create session admin login (.name - sql table)
            req.session.aemail=result[0].email;



            res.render("Dashboard")

        }
        else{
            res.send("invalid password");
        }
    }
    else{
        res.send("invalid email");
    }
    });
});

//-------------------------------------------------------------------------------------------------------------------------------------------->


//admin user 
//1 dashborad par herf=#
//2 routing
//3 sql

app.get("/ausers",function(req,res){ 
    if(req.session.aemail==null)
    res.redirect("/admin");
else
{

    var q="select * from users";
    con.query(q,function(err,result){
    if(err) throw err;
    res.render('user.ejs',{data:result}); // data key -- result object ---> array of object
    });
}
    
});

//-------------delete----------------------------------------------------------------------------------------------------------------------------->
app.get("/delusers",function(req,res){
    var e=req.query.email;
    var q="delete from users where email='"+e+"'";
    con.query(q,function(err,result){
        if(err) throw err;
        res.redirect("/ausers");
    })
})





//------------------------------------------------------------------------------------------------------------------------------------------------>
app.get("/aproducts",function(req,res){ 
    var q="select * from products";
    con.query(q,function(err,result){
    if(err){
        res.send("Error: " + err.message);
        return;
    }
    res.render('ViewProduct.ejs',{data:result});
    });
})


//-------------delete----------------------------------------------------------------------------------------------------------------------------->
app.get("/delproduct",function(req,res){
    var e=req.query.id;
    var q="delete from products where id='"+e+"'";
    con.query(q,function(err,result){
        if(err) throw err;
        res.redirect("/aproducts");
    })
})







//------------------------------------------------------------------------------------------------------------------------------------------------>
app.get("/aadproducts",function(req,res){ 

    if(req.session.aemail==null)
    res.redirect("/admin");
else
{

    res.render("Addpoducts");
}
})

app.post("/addproductprocess",ed,upload.single("image"),function(req,res){
    if(!req.file){
        return res.send("please upload a image");
    }
      var id=req.body.id;
        var name=req.body.pname; 
        var cat=req.body.category;
        var price=req.body.price;
        var qty=req.body.qty;
        var desc=req.body.description;
        var img=req.file.filename;

        var qt="insert into products (id,name,category,Qty,price,description,image)values('"+id+"','"+name+"','"+cat+"','"+qty+"','"+price+"','"+desc+"','"+img+"')";
    con.query(qt,function(err,result){
        if(err) throw err;
        res.send("Product added succesfully");
});

});

//--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------->




app.get("/aenquiry",function(req,res){ 
//session
if(req.session.aemail==null)
    res.redirect("/admin");
else
{
//---
    var q="select * from contact";
    con.query(q,function(err,result){
    if(err){
        res.send("Error: " + err.message);
        return;
    }
    res.render('Enquiry.ejs',{data:result});
    });
}
});


//-------------delete----------------------------------------------------------------------------------------------------------------------------->
app.get("/delenq",function(req,res){
    var e=req.query.email;
    var q="delete from contact where email='"+e+"'";
    con.query(q,function(err,result){
        if(err) throw err;
        res.redirect("/aenquiry");
    })
})






//---------------------------------Setting----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------->

app.get("/asetting",function(req,res){ 
//session
    if(req.session.aemail==null)
        res.redirect("/admin");
    else{  //--
    res.render('setting.ejs');
    }
})

app.post("/settingprocess",ed,function(req,res){
     //data fetch kiya
     var old=req.body.oldp;              
        var new1=req.body.newp;
        var new2=req.body.new2p;
       var e=req.session.aemail;
        //sql se new password update krne ke liye + condition old password match krne ke liye
        var q="UPDATE admin SET password='"+new1+"' where email='"+e+"' and password='"+old+"'";
        con.query(q,function(err,result)
        {
    if(err)throw err;
    var L=result.affectedRows;
    if(L>0)
        res.send("Password is Updated");                //checked
    else
        res.send("InValid Email or Old Paswword");
    
        });
    
        
        });
//-----------------------------------------Cart------------------------------------------------------------------------------------------------------------------------------------
app.get("/cart",function(req,res){
    res.render("cart.ejs",{root:__dirname});
});


app.get("/vieworders",function(req,res){
    res.render("vieworders.ejs",{root:__dirname});
}) ;

app.listen(2000);

