import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";
import { v4 as uuidv4 } from "uuid";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Health check route
app.get("/", (req, res) => {
  res.send("✅ RCS Backend is running");
});

// Send RCS message
app.post("/send-rcs", async (req, res) => {
  const { contacts, message } = req.body;

  if (!contacts || !message) {
    return res.status(400).json({ error: "contacts and message are required" });
  }

  try {
    const payload = {
      messageID: uuidv4(),
      agentID: process.env.JIOCX_AGENT_ID,
      contacts: contacts, // array of numbers
      data: {
        content: {
          plainText: message,
        },
      },
    };

    const response = await axios.post(
      "https://rcsapi-uat.jiocx.com/api/v1/sendMessage",
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "x-apikey": process.env.JIOCX_API_KEY,
        },
      }
    );

    res.status(200).json({
      success: true,
      response: response.data,
    });
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({
      success: false,
      error: err.response?.data || err.message,
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 RCS backend running on port ${PORT}`));
