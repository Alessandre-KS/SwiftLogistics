# 🚚 SwiftLogistics Hub

> **A Regional Courier Dispatch & Delivery Management System with Automated Zero-Trust Cybersecurity**  
> *Built strictly for logistics field operations: Drivers & Branch Management, with isolated Admin SOC at Tripwire*  
> *Scalable Serverless Architecture on Google Cloud Platform • Compliant with Philippine Data Privacy Act (RA 10173)*

[![Firebase Hosting](https://img.shields.io/badge/Hosted%20On-Firebase%20Hosting-FFCA28?logo=firebase&logoColor=black)](https://swiftlogistics-hub-9821.web.app)
[![Compliance](https://img.shields.io/badge/Compliance-RA%2010173%20%2F%20NPC%2016--03-059669)](https://www.privacy.gov.ph)
[![Cybersecurity](https://img.shields.io/badge/Zero--Trust-TripwireJS%20Sentry-EA580C)](https://tripwirejs-capstone-9821.web.app)
[![Authentication](https://img.shields.io/badge/MFA-RFC%206238%20TOTP-2563EB)](https://github.com/Alessandre-KS/SwiftLogistics)

---

## 📌 Executive Summary & System Boundary

**SwiftLogistics Hub** is a specialized, role-segregated regional freight dispatch and delivery management web application designed strictly for **logistics workforce operations**:
- **Field Couriers & Riders (Drivers)**: Mobile transit run-sheet, strict delivery lifecycle gating, turn-by-turn road navigation, and Proof of Delivery (POD) cash remittance.
- **Branch Dispatchers & Clerks (Management)**: Centralized waybill intake, batch driver dispatch, live Fleet Radar GPS telemetry, and view-only fleet monitoring.
- **Owner & Security Administrator (Admin — Isolated at Tripwire)**: High-privilege administrative governance, account provisioning, and threat containment hosted separately on the **TripwireJS Security Operations Console (SOC)**.

> [!IMPORTANT]
> **No Customer Functions**: This system is exclusively an internal operations and fleet fulfillment platform for enterprise workers. Customers do not access or log into the application; customer waybill handoffs are executed directly by field drivers and counter clerks.

---

## 🌐 The 3 Isolated Operational Environments

| Environment | Primary User | Access Endpoint | Core Capabilities |
| :--- | :--- | :--- | :--- |
| **🏢 Management Dispatch Desk** | Branch Dispatchers & Counter Clerks | [Launch Dispatch Desk](https://swiftlogistics-hub-9821.web.app/index.html) | • Waybill intake & consignment manifesting (`manifest.html` & `index.html`)<br>• Batch parcel assignment (and unassignment) to motorcycle or cargo truck couriers<br>• Real-time Fleet Radar with live courier GPS coordinates & delivery corridors<br>• Live Proof of Delivery (POD) photo lightbox (`📷 Evidence` in Delivered History & live Waybill cards)<br>• Customer phone number masking (`0917-***-1146`) under RA 10173<br>• Interactive Leaflet map with draggable street/purok precision pinning |
| **🛵 Driver Transit Hub** | Field Couriers, Riders, & Truck Drivers | [Launch Courier Run-Sheet](https://swiftlogistics-hub-9821.web.app/driver.html) | • Mobile-first responsive run-sheet (≤ 640px compact header, zero button clipping)<br>• Strict 2-stage delivery gating: `🚀 START DELIVERY` must precede delivery completion; `Delivered` status locks immutably<br>• Multi-stop Hybrid TSP route optimization (`⚡ Recommended Stop #1`)<br>• Interactive house directions with wayfinding landmarks & Google Maps navigation<br>• Delivery attempt logging (1/3, 2/3, 3/3) with failure reasons & max-attempt return flags<br>• **Live Camera Photo POD Evidence** (live `getUserMedia` rear camera only — gallery uploads disabled, 640px watermarked JPEG synced to Firestore)<br>• Read-only **Courier Fleet Monitor** mode for branch management |
| **🛡️ Owner SOC Security Console** | Business Owner & System Admin | [Launch SOC Console](https://tripwirejs-capstone-9821.web.app) | • **Auth-gated isolated administrative application** (`#socAuthGateOverlay` + `🔒 Lock SOC`)<br>• Approve/reject staff registration requests & issue Google Authenticator QR passes<br>• **Step-Up RFC 6238 TOTP MFA** required for Quarantine, Delete, Re-activate (single/all), and Employee 2FA QR Vault<br>• Real-time query velocity gauge & synthetic honeypot decoy (`TRK-0000`)<br>• **Per-account quarantine & selective Admin re-activation** (`quarantinedAccounts` map) & NPC 72-Hour Breach Report |

---

## 🔄 End-to-End System Workflow Architecture

```mermaid
flowchart TD
    subgraph S1["1. Worker Authentication & Security Gateway (login.html)"]
        A1["Worker Logs In / Registers"] --> A2["Google OAuth or Password + RFC 6238 TOTP"]
        A2 --> A3{"3 Failed Attempts?"}
        A3 -- Yes --> A4["🔒 30-Second Lockout Enforced"]
        A3 -- No --> A5["Approved by Owner in Tripwire SOC"]
    end

    subgraph S2["2. Role-Based Worker Routing"]
        A5 --> B{"Staff Role"}
        B -- "Management (Branch Dispatcher)" --> C1["🏢 index.html<br/>(Dispatch Counter & Fleet Radar)"]
        B -- "Driver (Delivery Courier Rider)" --> C2["🛵 driver.html<br/>(Mobile Courier Run-Sheet)"]
        C1 -.->|Inspect Drivers| C3["👁️ driver.html?mode=monitor<br/>(Read-Only Management Fleet Monitor)"]
    end

    subgraph S3["3. Dispatch Operations & Route Optimization"]
        C1 --> D1["Manifest Waybills at Counter<br/>(Cargo weight, capacity check, fragile handling)"]
        D1 --> D2["Batch Assign Parcels to Active Couriers"]
        D2 --> D3["Hybrid TSP Route Optimization Engine<br/>(Exact 2-8 Stops; NN + 2-Opt 9+)"]
    end

    subgraph S4["4. Driver Field Delivery Execution"]
        D3 --> E1["🛵 Driver Run-Sheet<br/>(Initial: Unstarted)"]
        E1 -->|Only Action Available| E2["🚀 Tap 'START DELIVERY'"]
        E2 --> E3["Status: ⚡ In Progress & 🛵 In Route Now<br/>(Unlocks Directions, Attempt & Mark Delivered)"]
        E3 -->|Success| E4["📸 Camera Photo POD & COD<br/>(640px Watermarked JPEG → Firestore, In Route Cleared)"]
        E3 -->|Failed| E5["🔄 Log Delivery Attempt (1-3)<br/>(Reason: Customer Unavailable, Gate Closed)"]
        E5 -- Exceeds 3 Attempts --> E6["⚠️ Return to Lipa Central Hub Workflow"]
    end

    subgraph S5["5. Separate Auth-Gated Admin SOC (TripwireJS)"]
        C1 & C2 -.->|Monitored by TripwireJS| F1["Layer-7 Telemetry Sentry"]
        F1 --> F2{"Velocity > 30 req/5s OR Decoy 'TRK-0000'"}
        F2 -- Intrusion Detected --> F3["⚡ Per-Account Sub-18ms Quarantine (No Client Re-arm)"]
        F3 --> F4["Owner SOC Auth Gate → Select Account to Re-activate & NPC 72h Log"]
    end
```

---

## 🛠️ Core Functional Modules (Driver & Management)

### 1. Strict Two-Stage Delivery Lifecycle (Driver)
Field couriers can never accidentally complete a delivery prior to starting the run:
* **Stage 1 (Unstarted Consignment)**: When assigned, run-sheet cards render **only** `🚀 START DELIVERY` and `🏠 Directions`. Neither `✓ Mark Delivered` nor `🔄 Attempt` is visible or accessible.
* **Stage 2 (In Transit)**: Tapping `🚀 START DELIVERY` begins transit (`deliveryStarted = true`), updating the card to `⚡ In Progress` and `🛵 In Route Now`. This unlocks `🏠 Directions`, `🔄 Attempt`, and `✓ Mark Delivered`.
* **Stage 3 (Live Camera Photo POD & Cash Collection)**: The courier captures a required live **Photo Proof of Delivery (POD)** (gallery file uploads disabled to prevent photo spoofing), confirms cash collected, records recipient name and remarks, and submits. `<canvas>` scales the photo to max 640px JPEG, stamps a forensic `TRK-XXXX • timestamp • Branch #04 POD` banner, locks the parcel as `Delivered` with per-account `activityLog` attribution, and stores it on `/parcels/{trackingNo}` in Cloud Firestore (`localStorage` strips photos locally if browser quota fills). The `🛵 In Route Now` badge clears immediately, and both Management (`📷 Evidence`) and Driver cards gain a live POD photo lightbox.

### 2. Multi-Stop Hybrid Traveling Salesperson Route Optimization
* For couriers carrying multiple parcels, the system executes an automated **Hybrid TSP algorithm** (exact permutation check for 2–8 stops; nearest-neighbor + 2-Opt improvement for 9+ stops) anchored at Lipa Central Hub (`13.9692° N, 121.1594° E`) or the courier's live broadcasted coordinates.
* Sequences delivery waypoints to minimize driving distance, flags `⚡ Recommended Stop #1`, and provides turn-by-turn road geometry routing via OSRM.

### 3. Management Fleet Radar & Dispatch Desk (Management)
* **Consignment Intake & Manifesting**: Branch clerks book shipments with automatic authenticated clerk session binding, calculate distance- and weight-scaled freight fees (`₱60` 2-wheeler base `≤3 kg & ≤10 km` + `₱10/extra kg` + `₱5/extra km`; `₱250` 4/6-wheeler base `≤20 kg & ≤10 km` + `₱8/extra kg` + `₱12/extra km`), enforce capacity constraints (`15 kg / 10 pcs` motorcycle, up to `500 kg / 50 pcs` 4/6-wheeler, + manual vehicle selector), apply fragile (`+₱50.00`) and special handling flags (`This Side Up`, `Keep Dry`, `Perishable`, `High Value`), and lock prepaid doorstep COD to `₱0.00`.
* **Batch Multi-Consignment Dispatch & Activity Log**: One-click assignment (and status-modal unassignment) of queued parcels to motorcycle or truck couriers, with sequential 5-stage guards and per-account `activityLog` attribution showing who updated each shipment.
* **Live Fleet Radar & POD Evidence Sync**: Real-time Leaflet.js radar displaying active GPS positions and route corridors, plus instant Waybill card & `📷 Evidence` lightbox updates when drivers capture live delivery photos.
* **Read-Only Courier Fleet Monitor**: Dispatchers can open any courier's active run-sheet in read-only mode (`👁️ Monitoring Run`) to inspect live stops, waypoints, and cash collections without operational control buttons.

### 4. Separate Auth-Gated Admin SOC & Per-Account Cyber Defense (TripwireJS)
* **Auth-Gated Isolated Administrative Domain**: Hosted separately at `https://tripwirejs-capstone-9821.web.app` and protected by `#socAuthGateOverlay` (plus `🔒 Lock SOC`) so Firestore staff/telemetry listeners stay dormant until the Administrator signs in.
* **Strict 2-Stage Worker MFA + Google OAuth Quarantine Check**: `login.html` never writes `swift_session_user` before Step 2 RFC 6238 TOTP verification passes, and Google Sign-In passes through `signInStaff()` so quarantined accounts are blocked consistently.
* **3-Strike OTP Lockout Guard**: Restricts failed TOTP guesses to 3 consecutive tries before enforcing a 30-second lockout.
* **Honeypot Decoy (`TRK-0000`) & Per-Account Containment**: Traps automated bot crawlers and >30 req/5s scraping bursts, writing individual blocked sessions into `system_status/tripwire.quarantinedAccounts` and `/staff/{uid}` with zero client-side Re-arm button.
* **Selective Admin Re-Activation & Step-Up TOTP MFA**: Every high-privilege IAM action—**Quarantine**, **Delete**, **Re-activate** (single or **Re-activate All**), and viewing employee **2FA QR Codes**—requires **Bossing Jeff's rolling 6-digit RFC 6238 TOTP code** (`TOTP.verifyCode`), preventing unauthorized changes on an unlocked Admin tab. When multiple accounts are blocked, Bossing Jeff selectively restores individual terminals without unlocking other compromised sessions.

---

## 🔗 System Integration (Internal & External)

### Internal System Integration (Event-Driven Shared Database)
All three isolated environments synchronize asynchronously in real time through **five Cloud Firestore collections** via live `onSnapshot` listeners:
* **`registrations` & `staff`** (`login.html` ↔ `TripwireJS/app.js`): Workers register via `login.html`; the Admin SOC approves applicants, assigns roles (`DRIVER` / `MANAGEMENT`), and provisions their Base32 `totpSecret` for MFA.
* **`parcels`** (`index.html`, `manifest.html`, `app.js` ↔ `driver.html`): Counter clerks manifest and batch-assign waybills; drivers receive stops live, gate transit via `START DELIVERY`, log attempts (1–3), and submit POD/COD remittance.
* **`driver_locations`** (`driver.html` ↔ `index.html`): Couriers stream live GPS coordinates so Management's Fleet Radar displays active locations and delivery corridors.
* **`system_status/tripwire`** (`TripwireJS/tripwire.js` ↔ `TripwireJS/index.html`): Layer-7 Sentry broadcasts velocity/honeypot breach containment globally, enforced by declarative Firestore Security Rules.

### External APIs & Cloud Integrations
* **Firebase (Authentication, Cloud Firestore, & Hosting)** — Firebase JS Compat SDK `v10.8.0` over HTTPS/WebSockets for Email/Password + Google OAuth login, real-time NoSQL sync, declarative quarantine rules, and isolated SSL/TLS hosting across worker and Admin SOC domains (`firebase.json` explicitly excludes `TripwireJS/**` from the main worker bundle and enforces `Cache-Control: no-cache, no-store, must-revalidate`).
* **Leaflet.js (`v1.9.4` — Interactive Map Engine)** — Open-source client-side library handling map zooming, panning, custom hub/courier/drop-off markers, popups, and route polylines (controls and layers only, without built-in street imagery).
* **Esri ArcGIS World Street Map Tile Service** — Supplies the visual street map tile layer (`server.arcgisonline.com/.../tile/{z}/{y}/{x}`) plugged into Leaflet.js for Lipa City / Batangas road and barangay coverage at zero billing cost.
* **OpenStreetMap Nominatim API** — CORS `fetch()` reverse geocoding with 3.5s `AbortController` timeout (`nominatim.openstreetmap.org/reverse`) converting pinned drop-off coordinates in `manifest.html` into structured street and barangay addresses.
* **OSRM (Open Source Routing Machine)** — REST routing API (`router.project-osrm.org/route/v1/driving/...`) returning GeoJSON road-network driving paths so Leaflet renders street-following delivery routes.
* **Google Maps Directions (URL Deep Linking)** — HTTPS deep-link handoff (`google.com/maps/dir/?api=1...`) launching native single-stop or multi-waypoint turn-by-turn navigation from `driver.html`.
* **RFC 6238 Authenticator Ecosystem (Web Crypto API + QR Server API)** — Separates **One-Time Enrollment** in the Admin SOC (`api.qrserver.com` rendering `otpauth://totp/` QR passes for Google Authenticator, Microsoft Authenticator, Authy, and Apple Keychain) from **Login Verification** on `login.html` (`window.crypto.subtle` HMAC-SHA1 in `totp.js` with ±30s clock-drift tolerance and 3-strike lockout).
* **HTML5 Geolocation & MediaDevices Camera / Canvas APIs** — Native browser GPS (`navigator.geolocation.watchPosition`) streaming live courier coordinates without external GPS hardware, paired with live-only `navigator.mediaDevices.getUserMedia` + `<canvas>` compression/watermarking for ₱0.00 photo Proof of Delivery.

---

## 📁 Repository Structure

```text
├── index.html                  # Management Dispatch Desk, Fleet Radar, & Sorting Facility
├── driver.html                 # Dedicated Courier Transit Terminal & Read-Only Management Fleet Monitor
├── manifest.html               # Counter Waybill Intake Encoder (Printable consignment notes & barcodes)
├── login.html                  # Staff Two-Factor Authentication Gateway (TOTP, Google OAuth, & Lockout)
├── app.js                      # Core business logic: Central Hub geolocations, Firestore sync, & route optimization
├── totp.js                     # Standalone RFC 6238 TOTP Web Crypto implementation
├── driver.css                  # Mobile-first courier stylesheet & responsive breakpoint rules
├── style.css                   # Enterprise dispatch counter stylesheet & high-contrast UI system
├── firebase.json               # Hosting config (excludes TripwireJS/**, no-cache headers) & Firestore rules
├── firestore.rules.example     # Declarative Cloud Firestore security rules with Tripwire quarantine hooks
├── firebase-config.example.js  # Template configuration for Firebase credentials
├── SwiftLogistics_Strategic_IS_Development_Plan.docx # Academic Capstone SISDP Word Document
└── TripwireJS/                 # Isolated Admin SOC Security Console (Telemetry, quarantine kill-switch, approvals)
    ├── index.html              # SOC Dark-mode command console
    ├── app.js                  # Threat logging, forensic telemetry & staff account management
    └── tripwire.js             # TripwireJS Layer-7 Sentry & containment engine
```

---

## 🚀 Quick Start (Local Setup & Evaluation)

### 1. Clone the Repository
```bash
git clone https://github.com/Alessandre-KS/SwiftLogistics.git
cd SwiftLogistics
```

### 2. Configure Firebase Credentials
```bash
# On Windows (PowerShell)
Copy-Item firebase-config.example.js firebase-config.js
```

### 3. Launch Local Server
```bash
npx serve .
# Open http://localhost:3000/login.html in your browser
```

---

## 🎯 Capstone Defense Walkthrough (5-Minute Script)

1. **Step 1: Role Segregation & Authentication (1 min)**:
   - On `login.html`, demonstrate login with 2FA TOTP verification. Show the 3-attempt OTP lockout guard.
   - Show role-based routing: **Management (Branch Dispatcher)** routes to `index.html`; **Driver (Delivery Courier)** routes to `driver.html`.
   - Point out that Admin is separated at the **Tripwire SOC Console**.

2. **Step 2: Dispatch Intake & Batch Courier Assignment (1 min)**:
   - On `index.html` or `manifest.html`, open **"Manifest New Shipment"**.
   - Input consignment details, cargo weight/vehicle class, distance scaling, fragile handling (`+₱50`), live COD equation, and save waybill to manifest.
   - Select multiple consignments and batch-assign them to an active motorcycle courier.

3. **Step 3: Route Optimization & Fleet Radar (1 min)**:
   - Observe the greedy nearest-neighbor TSP algorithm reordering stops for shortest total distance (`⚡ Recommended Stop #1`).
   - Show live courier GPS markers on the interactive Leaflet **Fleet Radar**.

4. **Step 4: Driver Transit & Camera Photo POD (1 min)**:
   - Switch to `driver.html` (mobile view).
   - Point out that `Mark Delivered` is initially locked. Tap `🚀 START DELIVERY` to initiate transit.
   - Open **House Directions** to view landmark wayfinding cues.
   - Complete delivery via **"Confirm Delivery & POD"** by capturing a live **Camera POD photo** (640px watermarked JPEG; gallery uploads disabled), watch `In Route Now` clear cleanly, confirm `Delivered` lock + per-account Activity Log, and click `📷 Evidence` back on Management's Dispatch Desk.
   - Switch to management mode (`driver.html?mode=monitor`) to show read-only oversight (`👁️ Monitoring Run`).

5. **Step 5: Auth-Gated TripwireJS Admin SOC & Selective Restore (1 min)**:
   - On the Dispatch Desk, trigger a rapid query burst (>30 requests in 5 seconds) or decoy `TRK-0000`.
   - Observe sub-18ms per-account lockout with **zero client self-rearm button**.
   - Sign into the **Auth-Gated Owner SOC Console** (`https://tripwirejs-capstone-9821.web.app`): inspect blocked accounts, selectively **✓ Re-activate** individual quarantined accounts, and preview the pre-filled NPC 72-Hour Breach Forensic Report.

---

## 🎓 Academic Attribution & Credits
* **Project**: SwiftLogistics Hub
* **Program**: Bachelor of Science in Information Technology (BSIT)
* **Course**: Information Assurance & Security (IAS) Capstone Project
* **Institution**: University of Batangas — Lipa City Campus
* **Live Dispatch & Driver Web App**: [https://swiftlogistics-hub-9821.web.app](https://swiftlogistics-hub-9821.web.app)
* **Isolated Admin SOC Console**: [https://tripwirejs-capstone-9821.web.app](https://tripwirejs-capstone-9821.web.app)
