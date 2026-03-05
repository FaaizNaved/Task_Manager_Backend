const express = require('express');
const app = express();
const { dbConnect } = require('./config/database');
const userRoutes = require('./routes/user/index');
const taskRoutes = require('./routes/taskRoutes/index');
const cors = require('cors');

app.use(express.json());
require('dotenv').config();

app.use(cors({
    origin: "*",
}));

const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
    return res.json({
        success: true,
        message: "Server is up and running...",
    });
});

dbConnect();

app.use("/api", userRoutes);
app.use("/api", taskRoutes);

app.listen(PORT, () => {
    console.log(`App is running successfully at port: ${PORT}`);
});