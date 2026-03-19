# 🚀 SafeNode – AIoT Mobile Safety Monitoring System

> **Smart Safety. Real-Time Protection.**

SafeNode is an **AIoT-based mobile safety monitoring system** that detects accidents like **falls** using mobile sensors and instantly alerts a trusted admin. It is designed to improve personal safety using **real-time data processing, alert systems, and secure communication**.

---

## 📌 Table of Contents

* [✨ Features](#-features)
* [🛠️ Tech Stack](#️-tech-stack)
* [📂 Project Structure](#-project-structure)
* [⚙️ Installation & Setup](#️-installation--setup)
* [🔐 Environment Variables](#-environment-variables)
* [🚨 How It Works](#-how-it-works)
* [📸 Screenshots](#-screenshots)
* [🌍 Future Scope](#-future-scope)
* [🤝 Contributing](#-contributing)
* [👨‍💻 Author](#-author)
* [📜 License](#-license)

---

## ✨ Features

✅ **Fall Detection System** using mobile sensors (accelerometer)
✅ **Real-Time Alerts** sent to admin instantly
✅ **User-Specific Admin Access** (data privacy ensured)
✅ **Emergency Notification System**
✅ **False Alert Cancellation Option**
✅ **Secure Authentication (JWT-based)**
✅ **Scalable Backend Architecture**
✅ **Mobile + Backend Integration (AIoT)**

---

## 🛠️ Tech Stack

### 📱 Frontend (Mobile App)

* React Native
* Expo

### ⚙️ Backend

* Node.js
* Express.js

### 🗄️ Database

* MongoDB

### 🔧 Tools & Services

* REST APIs
* Firebase (optional - notifications)
* Git & GitHub

---

## 📂 Project Structure

```
SafeNode/
│
├── frontend/        # React Native Mobile App
├── backend/         # Node.js + Express Server
├── dashboard/       # Admin Panel (optional)
├── README.md
└── .gitignore
```

---

## ⚙️ Installation & Setup

### 🔹 1. Download or Clone Project

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git
cd YOUR-REPO
```

---

### 🔹 2. Backend Setup

```bash
cd backend
npm install
npm start
```

📌 Server will run on: `http://localhost:5000`

---

### 🔹 3. Frontend Setup (Mobile App)

```bash
cd frontend
npm install
npx expo start
```

📱 Scan QR code using Expo Go app

---

## 🔐 Environment Variables

Create a `.env` file inside **backend/** and add:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

⚠️ Never upload `.env` file to GitHub

---

## 🚨 How It Works

1️⃣ Mobile app continuously reads **sensor data (accelerometer)**
2️⃣ Backend processes data using **fall detection logic**
3️⃣ If abnormal movement detected → **Fall Triggered**
4️⃣ Alert is sent to **assigned admin only**
5️⃣ User gets option to **cancel false alert**
6️⃣ Admin monitors alerts via dashboard

---

## 📸 Screenshots

*Add your screenshots here*

```
Example:
![App Screenshot](./assets/screenshot.png)
```

---

## 🌍 Future Scope

🚀 AI-based fall detection (ML model)
📍 GPS location tracking
⌚ Wearable device integration
👥 Multi-admin access system
📊 Advanced analytics dashboard

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a new branch (`feature/new-feature`)
3. Commit your changes
4. Push and create a Pull Request

---

## 👨‍💻 Author

**Rishav**
🎓 B.Tech AI & Data Science Student
📍 Gurugram, India

---

## 🏆 Hackathon Ready

✔ Real-world problem solving
✔ Scalable architecture
✔ Live demo compatible
✔ Clean project structure

---

## 📜 License

This project is **open-source** and free to use for educational purposes.

---

## ⭐ Support

If you like this project, don’t forget to:

👉 Star the repository
👉 Share with others
👉 Contribute

---

> 💡 *“Technology should not just be smart, it should save lives.”*
