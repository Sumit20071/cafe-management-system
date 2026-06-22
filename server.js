const express = require("express");
const mysql = require("mysql2");
const path = require("path");

const app = express();

// ✅ IMPORTANT: Railway PORT fix
const PORT = process.env.PORT;

// ======================
// Middleware
// ======================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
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

// ❗ IMPORTANT: prevent crash on DB failure
db.connect((err) => {
    if (err) {
        console.log("❌ Database Connection Failed");
        console.log(err);
    } else {
        console.log("✅ Database Connected Successfully");
    }
});

// ======================
// Home Route
// ======================
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// ======================
// Booking
// ======================
app.post("/book-table", (req, res) => {
    const { name, phone, email, date, time, guests } = req.body;

    const sql = `
        INSERT INTO bookings
        (name, phone, email, booking_date, booking_time, guests)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [name, phone, email, date, time, guests], (err) => {
        if (err) {
            console.log(err);
            return res.status(500).send("❌ Booking Failed");
        }

        res.send(`
            <h1 style="color:green;text-align:center;margin-top:100px;">
            🎉 Table Booked Successfully
            </h1>
        `);
    });
});

// ======================
// Place Order
// ======================
app.post("/place-order", (req, res) => {
    const { customer_name, customer_id, items } = req.body;

    let cartItems;

    try {
        cartItems = JSON.parse(items);
    } catch (error) {
        return res.status(400).send("❌ Cart Data Error");
    }

    const sql = `
        INSERT INTO orders
        (customer_name, customer_id, item, quantity)
        VALUES (?, ?, ?, ?)
    `;

    let count = 0;

    cartItems.forEach((product) => {
        db.query(sql, [customer_name, customer_id, product.name, 1], (err) => {
            if (err) {
                console.log(err);
                return;
            }

            count++;

            if (count === cartItems.length) {
                res.send(`
                    <h1 style="color:green;text-align:center;margin-top:100px;">
                    🎉 Order Placed Successfully
                    </h1>
                `);
            }
        });
    });
});

// ======================
// Start Server (IMPORTANT FIX)
// ======================
app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server Running on Port ${PORT}`);
});