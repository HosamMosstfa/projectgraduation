<div align="center">
# SMARTPOOL
 
**AI-based swimming pool monitoring dashboard**
 
Real-time drowning and abnormal-behavior detection with role-based alerts for lifeguards and facility admins.
 
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![YOLOv8](https://img.shields.io/badge/YOLOv8-00FFFF?style=for-the-badge&logo=yolo&logoColor=black)
 
🏆 **3rd place, Google DevFest Assiut**
 
</div>
## Overview
 
SMARTPOOL is a graduation project that combines computer vision with a web dashboard. A YOLOv8 model watches the pool camera feed and classifies what it sees as **drowning**, **swimming** or **person out of water**. The dashboard shows the annotated live camera next to the tools an administrator needs to manage users.
 
This repository contains the **dashboard** (Next.js). The detection service lives in a separate repository: **[deeplearningcodes](https://github.com/HosamMosstfa/deeplearningcodes)**.
 
## Features
 
- **Bilingual UI (English / Arabic)** with real RTL/LTR, plus **light / dark / system themes**, accent colors, density, reduced-motion and page-size customization — saved per device and, when signed in, per account
- **Public landing page** first, then register/login; administrators land on the dashboard, clients on their account page
- **Live camera page** with the YOLOv8 detection stream, `/health` status (device, FPS, detections), drowning alerts (toast + sound), snapshot download, reconnect and fullscreen
- **Three detection classes:** `drowning`, `swimming`, `person out of water`
- **Toast notifications and confirmation popups** for every create, update, delete, login and logout
- **User management:** search, role/status filters, sorting, add/edit/delete with last-admin protection, pagination and CSV export
- **Reservation plans:** age-group filter, sorting, add/edit/delete, CSV export, and a filterable plan list on the client account page
- **Client subscriptions:** clients subscribe to a plan from their account page (one month per subscription), see status, session days/time, start/end dates and days left, and can renew, change plan, or cancel with confirmation and toasts; past subscriptions stay as history, and administrators see active/latest subscriptions on the dashboard
- **Dashboard overview** with real counts, a 7-day activity chart, latest users/plans and detection-service status
- **Settings page**, Ctrl+K quick navigation and keyboard shortcuts (`g` then `s`/`c`/`h`)
- **Route protection** with Next.js middleware plus server-side checks on every mutation and export
- **MongoDB** for application data; password hashes never leave the data layer
## Screenshots
 
<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/camera-detection.jpg" alt="Live camera page detecting a drowning swimmer" /><br /><sub><b>Camera:</b> live YOLOv8 detection</sub></td>
    <td width="50%"><img src="docs/screenshots/dashboard.png" alt="Admin dashboard overview" /><br /><sub><b>Dashboard:</b> overview</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/users.png" alt="User management table" /><br /><sub><b>Users:</b> management table</sub></td>
    <td width="50%"><img src="docs/screenshots/login.png" alt="Login page" /><br /><sub><b>Login</b></sub></td>
  </tr>
</table>
## How it fits together
 
```mermaid
flowchart LR
    A[Pool camera] --> B[YOLOv8 best.pt + Flask stream<br/>deeplearningcodes]
    B --> C[Next.js dashboard<br/>Camera page]
    C <--> D[(MongoDB Atlas<br/>users and roles)]
```
 
## Tech stack
 
| Layer | Technology |
| :-- | :-- |
| Dashboard | Next.js (App Router), React |
| Authentication | Auth.js-style credentials login, middleware route protection |
| Database | MongoDB (Atlas) |
| Detection | YOLOv8, Flask, Python (separate repo) |
 
## Getting started
 
> **Run the detection service first.** The dashboard's camera page depends on it. Follow the steps in [deeplearningcodes](https://github.com/HosamMosstfa/deeplearningcodes), then come back here.
 
### 1. Install
 
```bash
git clone https://github.com/HosamMosstfa/projectgraduation.git
cd projectgraduation
npm install
```
 
### 2. Configure environment variables
 
Copy the example file and fill in your own values:
 
```bash
cp .env.example .env
```
 
| Variable | Description |
| :-- | :-- |
| `MONGO` | Your MongoDB connection string. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) and use a dedicated database user. |
| `AUTH_SECRET` | A long random secret. Generate one with `openssl rand -base64 32` or `npx auth secret`. |
| `AUTH_URL` | The auth endpoint, `http://localhost:3000/api/auth` for local development. |
 
> Never commit your `.env` file. It is already listed in `.gitignore`.
 
### 3. Run
 
```bash
npm run dev
```
 
Open [http://localhost:3000](http://localhost:3000). The first page is the **login page**. Sign in with an account that exists in your database.
 
## Project structure
 
```
projectgraduation/
├── app/            Pages, layouts and API routes (Next.js App Router)
├── public/         Static assets
├── middleware.js   Auth and role-based route protection
├── next.config.js
└── package.json
```
 
## Troubleshooting
 
| Problem | Fix |
| :-- | :-- |
| Camera page is empty | Make sure the detection service from `deeplearningcodes` is running before you open the dashboard. |
| Cannot connect to the database | Check `MONGO`, and that your IP address is allowed in Atlas under Network Access. |
| Login redirect loop | Confirm `AUTH_SECRET` is set and `AUTH_URL` matches the address you opened in the browser. |
 
## Author
 
**Hossam Mostafa** · [LinkedIn](https://www.linkedin.com/in/hosammostfa) · [GitHub](https://github.com/HosamMosstfa) · hossammostafa6520@gmail.com
 
