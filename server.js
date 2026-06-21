const express = require("express");
const mysql = require("mysql2");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;


// ======================
// Middleware
// ======================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());


// Static Files

app.use(express.static(__dirname));



// ======================
// MySQL Connection
// ======================



const db = mysql.createConnection({

    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306

});


db.connect((err)=>{

    if(err){

        console.log("❌ Database Connection Failed");
        console.log(err);

    }
    else{

        console.log("✅ Database Connected Successfully");

    }

});




// ======================
// Home Page
// ======================


app.get("/",(req,res)=>{

    res.sendFile(
        path.join(__dirname,"index.html")
    );

});





// ======================
// Booking Form
// ======================


app.post("/book-table",(req,res)=>{


    const {
        name,
        phone,
        email,
        date,
        time,
        guests

    } = req.body;



    const sql = `

    INSERT INTO bookings
    (name,phone,email,booking_date,booking_time,guests)

    VALUES(?,?,?,?,?,?)

    `;



    db.query(

        sql,

        [
            name,
            phone,
            email,
            date,
            time,
            guests
        ],


        (err)=>{


            if(err){

                console.log(err);

                return res.send(
                    "<h1>❌ Booking Failed</h1>"
                );

            }



            res.send(`

            <html>

            <body style="
            font-family:Arial;
            text-align:center;
            margin-top:100px;
            ">


            <h1 style="color:green;">
            🎉 Table Booked Successfully
            </h1>


            <h2>
            Thank You ${name}
            </h2>


            <a href="/booking.html">

            <button style="
            padding:10px 20px;
            background:#6f4e37;
            color:white;
            border:none;
            ">

            Book Again

            </button>

            </a>


            </body>

            </html>

            `);



        }

    );

});







// ======================
// Place Order From Cart
// ======================


app.post("/place-order",(req,res)=>{


    const {

        customer_name,
        customer_id,
        items

    } = req.body;




    let cartItems;



    try{


        cartItems = JSON.parse(items);


    }

    catch(error){


        return res.send(
            "<h1>❌ Cart Data Error</h1>"
        );


    }





    const sql = `

    INSERT INTO orders

    (customer_name,customer_id,item,quantity)

    VALUES(?,?,?,?)

    `;





    let count = 0;




    cartItems.forEach((product)=>{



        db.query(

            sql,


            [

                customer_name,

                customer_id,

                product.name,

                1

            ],



            (err)=>{


                if(err){


                    console.log(err);


                    return res.send(
                        "<h1>❌ Order Failed</h1>"
                    );


                }




                count++;




                if(count === cartItems.length){



                    res.send(`


                    <html>


                    <head>

                    <title>
                    Order Success
                    </title>

                    </head>



                    <body style="
                    font-family:Arial;
                    text-align:center;
                    margin-top:100px;
                    ">


                    <h1 style="color:green;">
                    🎉 Order Placed Successfully
                    </h1>



                    <h2>
                    Thank You ${customer_name}
                    </h2>



                    <p>
                    Your order has been saved.
                    </p>



                    <br>


                    <a href="/menu.html">


                    <button style="
                    padding:10px 20px;
                    background:#6f4e37;
                    color:white;
                    border:none;
                    ">


                    Back To Menu


                    </button>


                    </a>




                    </body>


                    </html>



                    `);



                }



            }


        );



    });



});







// ======================
// Start Server
// ======================


app.listen(PORT, "0.0.0.0", ()=>{

    console.log(
        `🚀 Server Running on Port ${PORT}`
    );

});