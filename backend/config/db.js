const mongoose = require("mongoose");
const dns = require("node:dns");

const connectDB = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing");
        }

        if (process.env.DNS_SERVERS) {
            dns.setServers(process.env.DNS_SERVERS.split(","));
        }

        const connection = await mongoose.connect(
            process.env.MONGODB_URI,
            {
                serverSelectionTimeoutMS: 10000
            }
        );

        console.log("MongoDB Connected Successfully");
        console.log(`Database: ${connection.connection.name}`);

    } catch (error) {
        console.error("MongoDB connection failed:", error.name);
        process.exit(1);
    }
};

module.exports = connectDB;