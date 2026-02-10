require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const EMAIL = process.env.OFFICIAL_EMAIL;

// --------------------
// HEALTH API
// --------------------
app.get("/health", (req, res) => {
  return res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});

// --------------------
// HELPER FUNCTIONS
// --------------------
function fibonacci(n) {
  if (!Number.isInteger(n) || n < 0) return [];
  let arr = [0, 1];
  for (let i = 2; i < n; i++) {
    arr.push(arr[i - 1] + arr[i - 2]);
  }
  return arr.slice(0, n);
}

function isPrime(num) {
  if (!Number.isInteger(num) || num < 2) return false;
  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

// --------------------
// BFHL API
// --------------------
app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL
      });
    }

    const key = keys[0];
    let data;

    switch (key) {
      case "fibonacci":
        if (!Number.isInteger(body[key])) throw new Error();
        data = fibonacci(body[key]);
        break;

      case "prime":
        if (!Array.isArray(body[key])) throw new Error();
        data = body[key].filter(isPrime);
        break;

      case "lcm":
        if (!Array.isArray(body[key])) throw new Error();
        data = body[key].reduce((a, b) => lcm(a, b));
        break;

      case "hcf":
        if (!Array.isArray(body[key])) throw new Error();
        data = body[key].reduce((a, b) => gcd(a, b));
        break;

      case "AI":
        if (typeof body[key] !== "string") throw new Error();

        const aiResponse = await axios.post(
          `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash-latest:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            contents: [
              {
                role: "user",
                parts: [{ text: body[key] }]
              }
            ]
          }
        );

        data =
          aiResponse.data.candidates[0].content.parts[0].text
            .trim()
            .split(" ")[0];
        break;

      default:
        throw new Error();
    }

    return res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data
    });

  } catch (error) {
    console.error("AI ERROR:", error.response?.data || error.message);

    return res.status(400).json({
      is_success: false,
      official_email: EMAIL
    });
  }
});

// --------------------
// START SERVER
// --------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
