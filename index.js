require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const EMAIL = process.env.OFFICIAL_EMAIL;

const fibonacci = (n) => {
  let res = [0, 1];
  for (let i = 2; i < n; i++) res.push(res[i - 1] + res[i - 2]);
  return res.slice(0, n);
};

const isPrime = (n) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

const hcfArray = (arr) => arr.reduce((a, b) => gcd(a, b));

const lcm = (a, b) => (a * b) / gcd(a, b);

const lcmArray = (arr) => arr.reduce((a, b) => lcm(a, b));

app.get("/health", (req, res) => {
  res.json({
    is_success: true,
    official_email: EMAIL,
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    let data;

    if (body.fibonacci !== undefined) {
      data = fibonacci(body.fibonacci);
    }

    else if (body.prime !== undefined) {
      data = body.prime.filter(isPrime);
    }

    else if (body.lcm !== undefined) {
      data = lcmArray(body.lcm);
    }

    else if (body.hcf !== undefined) {
      data = hcfArray(body.hcf);
    }

    else if (body.AI !== undefined) {

        const response = await axios.post(
          "https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent",
          {
            contents: [
              {
                parts: [
                  { text: body.AI + " Answer in one word only." }
                ]
              }
            ]
          },
          {
            params: {
              key: process.env.GEMINI_API_KEY
            }
          }
        );
      
        data = response.data.candidates[0].content.parts[0].text.trim();
      }
      
    else {
      return res.status(400).json({
        is_success: false,
        error: "Invalid input",
      });
    }

    res.json({
      is_success: true,
      official_email: EMAIL,
      data,
    });
  } catch (err) {
    res.status(500).json({
      is_success: false,
      error: err.message,
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
