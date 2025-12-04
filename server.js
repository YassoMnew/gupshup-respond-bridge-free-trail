const express = require("express");
const axios = require("axios");
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Gupshup → Respond.io (Incoming from customers)
app.post("/gupshup", async (req, res) => {
    console.log("Incoming from Gupshup:", req.body);

    try {
        await axios.post(process.env.RESPOND_IO_WEBHOOK, req.body);
        res.sendStatus(200);
    } catch (err) {
        console.error("Error sending to Respond.io:", err);
        res.sendStatus(500);
    }
});

// Respond.io → Gupshup (Outgoing messages)
app.post("/respond", async (req, res) => {
    console.log("Outgoing from Respond.io:", req.body);

    try {
        await axios.post("https://api.gupshup.io/sm/api/v1/msg", null, {
            params: {
                channel: "whatsapp",
                source: process.env.GUPSHUP_NUMBER,
                destination: req.body.to,
                message: req.body.message
            },
            headers: {
                apikey: process.env.GUPSHUP_API_KEY
            }
        });

        res.sendStatus(200);
    } catch (err) {
        console.error("Error sending to Gupshup:", err);
        res.sendStatus(500);
    }
});

// root check
app.get("/", (req, res) => res.send("Bridge is running!"));

// Start server
app.listen(3000, () => console.log("Bridge running on port 3000"));
