import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { PrismaClient } from "@prisma/client";
import nodemailer from "nodemailer";
import jwt from "jsonwebtoken";

import fs from "fs";

// Load environment variables for local dev (if using dotenv)
// import "dotenv/config"; -> Not strictly needed if injected by platform, but good practice.

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-fallback-key-change-in-production";

  const DATA_FILE = path.join(process.cwd(), "local-db.json");
  let persistedData = { users: [], donations: [] };
  try {
    if (fs.existsSync(DATA_FILE)) {
      persistedData = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
    }
  } catch(e) {}

  // In-memory OTP store (for development/MVP purposes)
  const otpStore = new Map<string, { otp: string, expiresAt: number }>();
  const inMemoryUsers = new Map<string, any>(persistedData.users.map((u: any) => [u.uid || u.id, u]));
  const inMemoryDonations = new Map<string, any>(persistedData.donations.map((d: any) => [d.id, d]));

  function saveLocalDB() {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify({
        users: Array.from(inMemoryUsers.values()),
        donations: Array.from(inMemoryDonations.values())
      }, null, 2));
    } catch(e) {}
  }
  
  import { adminDb } from "./src/lib/firebase-admin";
  import bcrypt from "bcrypt";
  
  async function startServer() {
    const app = express();
    const PORT = 3000;
  
    app.use(express.json());
  
    // Email OTP Routes
    app.post("/api/auth/send-otp", async (req, res) => {
      try {
        const { email } = req.body;
        if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
          return res.status(400).json({ error: "A valid email address is required" });
        }
  
        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Store OTP with 10 minute expiration
        otpStore.set(email, {
          otp,
          expiresAt: Date.now() + 10 * 60 * 1000
        });

        if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
          console.warn("SMTP credentials missing. Mocking email delivery.");
          console.log(`\n\n=== MOCK EMAIL SERVICE ===\nTo: ${email}\nOTP: ${otp}\n==========================\n\n`);
          return res.json({ message: "OTP sent successfully (Check server logs since SMTP missing)" });
        }
  
        // Send Email via Nodemailer
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || "587"),
          secure: process.env.SMTP_SECURE === "true",
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });
  
        await transporter.sendMail({
          from: `"Serve2Smile" <${process.env.SMTP_USER}>`,
          to: email,
          subject: "Your Registration OTP",
          text: `Your One-Time Password is: ${otp}. It will expire in 10 minutes.`,
          html: `<div style="font-family: sans-serif; text-align: center; padding: 20px;">
                  <h2>Welcome to Serve2Smile!</h2>
                  <p>Your One-Time registration code is:</p>
                  <h1 style="letter-spacing: 5px; font-size: 32px; color: #4F46E5;">${otp}</h1>
                  <p>This code will expire in 10 minutes.</p>
                </div>`,
        });
  
        res.json({ message: "OTP sent successfully" });
      } catch (e: any) {
        console.error("Failed to send OTP:", e);
        res.status(500).json({ error: "Failed to send OTP email. Verify SMTP credentials.", details: e.message });
      }
    });
  
    app.post("/api/auth/verify-otp", async (req, res) => {
      try {
        const { email, otp } = req.body;
        if (!email || !otp) return res.status(400).json({ error: "Email and OTP are required" });
  
        const storedOtpData = otpStore.get(email);
        
        if (!storedOtpData) {
          return res.status(400).json({ error: "OTP not found or expired" });
        }
  
        if (Date.now() > storedOtpData.expiresAt) {
          otpStore.delete(email);
          return res.status(400).json({ error: "OTP has expired" });
        }
  
        if (storedOtpData.otp !== otp) {
          return res.status(400).json({ error: "Invalid OTP" });
        }
  
        // Generate a verification token for registration step
        const signupToken = jwt.sign({ email, verified: true }, JWT_SECRET, { expiresIn: "1h" });
        
        // Clean up used OTP
        otpStore.delete(email);
  
        res.json({ signupToken, email });
      } catch (e: any) {
        console.error("Failed to verify OTP:", e);
        res.status(500).json({ error: "Failed to verify OTP", details: e.message });
      }
    });

    app.post("/api/auth/register", async (req, res) => {
      try {
        const { signupToken, username, password } = req.body;
        if (!signupToken || !username || !password) {
          return res.status(400).json({ error: "Missing required fields" });
        }
        
        let decoded: any;
        try {
           decoded = jwt.verify(signupToken, JWT_SECRET);
        } catch (e) {
           return res.status(401).json({ error: "Invalid or expired signup token" });
        }

        if (!decoded.verified || !decoded.email) {
           return res.status(401).json({ error: "Invalid signup token payload" });
        }
        
        const email = decoded.email;

        // Check if username already exists
        if (adminDb) {
          try {
            const usernameQuery = await adminDb.collection("users").where("username", "==", username).get();
            if (!usernameQuery.empty) {
              return res.status(400).json({ error: "Username is already taken" });
            }
            
            const emailQuery = await adminDb.collection("users").where("email", "==", email).get();
            if (!emailQuery.empty) {
              return res.status(400).json({ error: "Email is already registered" });
            }
          } catch (err: any) {
             console.warn("Firestore info on where query during registration:", err.message);
          }
        }
        
        // Backup duplicate check in inMemoryUsers
        for (const user of inMemoryUsers.values()) {
           if (user.username === username) {
              return res.status(400).json({ error: "Username is already taken" });
           }
           if (user.email === email) {
              return res.status(400).json({ error: "Email is already registered" });
           }
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const autoAvatar = `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(username)}`;

        const uid = username.toLowerCase();
        const userData = {
           id: uid,
           uid: uid,
           email,
           username,
           password: hashedPassword,
           avatarUrl: autoAvatar,
           role: "DONOR",
           createdAt: Date.now()
        };

        if (adminDb) {
           try {
             await adminDb.collection("users").doc(uid).set(userData);
           } catch (fsErr: any) {
             console.warn("Firestore info (permission denied). Storing in memory:", fsErr.message);
             inMemoryUsers.set(uid, userData);
             saveLocalDB();
           }
        } else {
           inMemoryUsers.set(uid, userData);
           saveLocalDB();
        }

        const token = jwt.sign({ email, uid: userData.uid, username }, JWT_SECRET, { expiresIn: "7d" });
        
        return res.json({
           token,
           user: {
             uid: userData.uid,
             username,
             email,
             avatarUrl: autoAvatar
           }
        });

      } catch (e: any) {
        console.error("Failed to register:", e);
        res.status(500).json({ error: "Registration failed", details: e.message });
      }
    });

    app.post("/api/auth/login", async (req, res) => {
      try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: "Username and password required" });
        
        if (!adminDb) {
           return res.status(401).json({ error: "Database not connected" });
        }

        const uid = username.toLowerCase();
        let userData: any = null;
        
        if (adminDb) {
           try {
             const userDoc = await adminDb.collection("users").doc(uid).get();
             if (userDoc.exists) {
               userData = userDoc.data()!;
             }
           } catch(e) { /* ignore */ }
        }
        
        if (!userData) {
           userData = inMemoryUsers.get(uid);
        }

        if (!userData) {
           return res.status(404).json({ error: "User not found" });
        }
        
        const passwordMatch = await bcrypt.compare(password, userData.password);

        if (!passwordMatch) {
           return res.status(401).json({ error: "Invalid password" });
        }

        const token = jwt.sign({ email: userData.email, uid: userData.uid, username }, JWT_SECRET, { expiresIn: "7d" });
        
        res.json({ token, user: { uid: userData.uid, username, email: userData.email, avatarUrl: userData.avatarUrl } });

      } catch (e: any) {
        console.error("Failed to login:", e);
        res.status(500).json({ error: "Login failed", details: e.message });
      }
    });


  // API Check
  app.get("/api/health", async (req, res) => {
    try {
      if (adminDb) {
        await adminDb.collection("system").limit(1).get();
        res.json({ status: "ok", database: "connected" });
      } else {
        res.json({ status: "ok", database: "disconnected" });
      }
    } catch (e) {
      res.json({ status: "ok", database: "error" });
    }
  });

  // Basic API Routes
  app.get("/api/users/me", async (req, res) => {
    try {
      let uid = req.query.uid as string;
      const email = req.query.email as string;
      if (!uid || uid === "undefined") {
         return res.status(400).json({ error: "Missing uid" });
      }
      
      let userData = null;
      if (adminDb) {
        try {
          const userDoc = await adminDb.collection("users").doc(uid).get();
          if (userDoc.exists) {
             userData = userDoc.data();
          }
        } catch (fsErr: any) {
          console.warn("Firestore info on user GET:", fsErr.message);
        }
      }
      
      if (!userData) {
         userData = inMemoryUsers.get(uid);
      }
      
      if (!userData) {
         return res.status(404).json({ error: "User not found" });
      }
      
      return res.json(userData);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const { uid, email, name, role, avatarUrl } = req.body;
      if (!uid) return res.status(400).json({ error: "Missing required fields" });
      
      let memUser = inMemoryUsers.get(uid) || { id: uid, uid, email, name };
      if (name) memUser.name = name;
      if (role) memUser.role = role;
      if (avatarUrl) memUser.avatarUrl = avatarUrl;
      inMemoryUsers.set(uid, memUser);
      saveLocalDB();

      if (adminDb) {
        try {
          const userRef = adminDb.collection("users").doc(uid);
          const updateData: any = {};
          if (name) updateData.name = name;
          if (role) updateData.role = role;
          if (avatarUrl) updateData.avatarUrl = avatarUrl;
          
          await userRef.set(updateData, { merge: true });
          const doc = await userRef.get();
          return res.json(doc.data() || updateData);
        } catch (fsErr: any) {
          console.warn("Firestore info on user POST:", fsErr.message);
        }
      }
      
      return res.json(memUser);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.get("/api/donations", async (req, res) => {
    try {
      let donations: any[] = [];
      if (adminDb) {
        try {
          const donationsSnapshot = await adminDb.collection("donations").orderBy("createdAt", "desc").get();
          donations = donationsSnapshot.docs.map(doc => doc.data());
        } catch (fsErr: any) {
          console.warn("Firestore info on donations GET:", fsErr.message);
        }
      }
      
      // Merge with in-memory donations, preferring firestore ones if they exist
      const memoryDonationsList = Array.from(inMemoryDonations.values());
      const allDonations = [...donations, ...memoryDonationsList].sort((a, b) => b.createdAt - a.createdAt);
      
      return res.json(allDonations);
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch donations" });
    }
  });

  app.post("/api/donations", async (req, res) => {
    try {
      const { title, description, quantity, location, donorId, type, pickupTime } = req.body;
      if (!title || !description || !donorId) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const donationId = `don_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const donation = {
        id: donationId,
        title,
        description,
        quantity: quantity || "Not specified",
        location: location || "Not specified",
        donorId,
        type: type || "Food",
        pickupTime: pickupTime || "Anytime",
        status: "AVAILABLE",
        createdAt: Date.now()
      };

      inMemoryDonations.set(donationId, donation);
      saveLocalDB();

      if (adminDb) {
        try {
          await adminDb.collection("donations").doc(donationId).set(donation);
        } catch (fsErr: any) {
          console.warn("Firestore info on POST donation:", fsErr.message);
        }
      }

      return res.json(donation);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Failed to create donation" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Standard setup for production SPA
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
