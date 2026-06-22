const express = require("express");
const mysql = require("mysql2");
const path = require("path");

const app = express();

// ======================
// PORT (Railway Safe)
// ======================
const PORT = process.env.PORT || 8080;

// ======================
// Middleware
// ======================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(__dirname));

// ======================
// MySQL Connection
// ======================
let db;

function connectDB() {
    db = mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT || 3306
    });

    db.connect((err) => {
        if (err) {
            console.log("❌ Database Connection Failed");
            console.log(err);

            setTimeout(connectDB, 5000);
        } else {
            console.log("✅ Database Connected Successfully");
        }
    });

    db.on("error", (err) => {
        console.log("❌ MySQL Error:", err);

        if (
            err.code === "PROTOCOL_CONNECTION_LOST" ||
            err.code === "ECONNRESET" ||
            err.code === "ECONNREFUSED" ||
            err.code === 4031
        ) {
            console.log("🔄 Reconnecting Database...");
            connectDB();
        }
    });
}

connectDB();

// ======================
// Home Route
// ======================
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// ======================
// Booking Route
// ======================
app.post("/book-table", (req, res) => {
    const { name, phone, email, date, time, guests } = req.body;

    const sql = `
        INSERT INTO bookings
        (name, phone, email, booking_date, booking_time, guests)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, phone, email, date, time, guests],
        (err) => {
            if (err) {
                console.log(err);
                return res.status(500).send("❌ Booking Failed");
            }

            res.send(`
                <h1 style="color:green;text-align:center;margin-top:100px;">
                    🎉 Table Booked Successfully
                </h1>
            `);
        }
    );
});

// ======================
// Place Order Route
// ======================
app.post("/place-order", (req, res) => {
    const { customer_name, customer_id, items } = req.body;

    let cartItems;

    try {
        cartItems = JSON.parse(items);
    } catch (error) {
        return res.status(400).send("❌ Cart Data Error");
    }

    if (!cartItems.length) {
        return res.status(400).send("❌ No Items Selected");
    }

    const sql = `
        INSERT INTO orders
        (customer_name, customer_id, item, quantity)
        VALUES (?, ?, ?, ?)
    `;

    let completed = 0;

    cartItems.forEach((product) => {
        db.query(
            sql,
            [
                customer_name,
                customer_id,
                product.name,
                product.quantity || 1
            ],
            (err) => {
                if (err) {
                    console.log(err);
                    return res.status(500).send("❌ Order Failed");
                }

                completed++;

                if (completed === cartItems.length) {
                    res.send(`
                        <h1 style="color:green;text-align:center;margin-top:100px;">
                            🎉 Order Placed Successfully
                        </h1>
                    `);
                }
            }
        );
    });
});

// ======================
// Global Error Handling
// ======================
process.on("uncaughtException", (err) => {
    console.log("❌ Uncaught Exception:", err);
});

process.on("unhandledRejection", (err) => {
    console.log("❌ Unhandled Rejection:", err);
});

// ======================
// Start Server
// ======================
app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server Running on Port ${PORT}`);
});