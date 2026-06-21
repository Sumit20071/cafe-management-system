const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static Files
app.use(express.static(__dirname));

// Home Page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Temporary Booking Route
app.post("/book-table", (req, res) => {
    res.send("<h1>Booking feature temporarily disabled</h1>");
});

// Temporary Order Route
app.post("/place-order", (req, res) => {
    res.send("<h1>Order feature temporarily disabled</h1>");
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server Running on Port ${PORT}`);
});