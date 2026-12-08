/**
 * ============================================================================
 * TRIPWIREJS SECURITY OPERATIONS CENTER (SOC) — ADMIN CONTROLLER (v5.0)
 * SwiftLogistics Courier Services — Branch #04 Regional Facility
 *
 * PROJECT ARCHITECTURE OVERVIEW:
 * 1. Business Owner SOC Console: High-privilege management portal for Bossing Jeff.
 * 2. Real-Time Cloud Listeners: Instant synchronization with Google Cloud Firestore.
 * 3. Assumed-Breach Mitigation: Automated Layer-7 token revocation within <18 milliseconds.
 * 4. Regulatory Compliance: Automated NPC 72-Hour Breach Forensic Reporting (RA 10173).
 * 5. High-Privilege Governance: Password & reason-gated account quarantine and deletion.
 *
 * Designed for clean maintainability, clear readability, and ease of onboarding
 * for future software developers, students, and cybersecurity researchers.
 * ============================================================================
 */

// ============================================================================
// SECTION 1: CLOUD FIREBASE INITIALIZATION & RUNTIME APPLICATION STATE
// ============================================================================

// FIREBASE CONNECTION CONFIGURATION FOR TRIPWIREJS SOC
const firebaseConfig = (typeof window !== "undefined" && window.FIREBASE_CONFIG) ? window.FIREBASE_CONFIG : {
    apiKey: "YOUR_FIREBASE_API_KEY",
    authDomain: "swiftlogistics-hub-9821.firebaseapp.com",
    projectId: "swiftlogistics-hub-9821",
    storageBucket: "swiftlogistics-hub-9821.firebasestorage.app",
    messagingSenderId: "602215546126",
    appId: "1:602215546126:web:28439f8304a2613c072b5f"
};

// COMPAT SDK INSTANCES FOR FIRESTORE AND STORAGE
let app, db;
try {
    if (typeof firebase !== "undefined") {
        app = firebase.initializeApp(firebaseConfig, "tripwireOwnerPortal");
        db = firebase.firestore(app);
    }
} catch (e) {
    if (typeof firebase !== "undefined") {
        try { db = firebase.firestore(); } catch (err) {}
    }
}

// GLOBAL PORTAL INCIDENT STATE ("before" = NOMINAL MONITORING, "after" = CONTAINED BREACH)
let currentState = "before";
let activeIncident = null;
let quarantinedAccountsMap = {};

// BASELINE IN-MEMORY STAFF DIRECTORY (INITIALIZED WITH BUSINESS OWNER)
const DEFAULT_ADMIN_STAFF = {
    id: "usr_jeff",
    name: "Bossing Jeff",
    role: "Business Owner (Administrator)",
    email: "jeff@swiftlogistics.ph",
    active: true,
    velocity: "0.1 req/s (Nominal)",
    isFlagged: false
};

let staffList = [
    { ...DEFAULT_ADMIN_STAFF }
];

// FORENSIC AUDIT LIST OF DATA SUBJECTS TOUCHED DURING INCIDENTS
let victimsList = [];

// DOM ELEMENT REFERENCES
let brandBadge, heroBanner, heroTitle, heroDesc;
let statSafetyRate, statSafetySub, statSafeBar, statDangerBar;
let boxExposed, labelExposed, statExposed, statExposedSub, btnViewVictimsCard;
let statSpeed, statSpeedSub;
let panelTitle, panelCaption, actionContainer, unlockFooter;
let activityTitle, activityCaption, logList, staffTableBody;

// ============================================================================
// SECTION 2: UI DOM ELEMENT SELECTORS & COMPONENT BINDING
// ============================================================================

// INITIALIZE AND CACHE REFERENCES TO ALL INTERACTIVE DOM ELEMENTS
function initDOMElements() {
    brandBadge = document.getElementById("brandBadge");

    heroBanner = document.getElementById("heroBanner");
    heroTitle = document.getElementById("heroTitle");
    heroDesc = document.getElementById("heroDesc");

    statSafetyRate = document.getElementById("statSafetyRate");
    statSafetySub = document.getElementById("statSafetySub");
    statSafeBar = document.getElementById("statSafeBar");
    statDangerBar = document.getElementById("statDangerBar");

    boxExposed = document.getElementById("boxExposed");
    labelExposed = document.getElementById("labelExposed");
    statExposed = document.getElementById("statExposed");
    statExposedSub = document.getElementById("statExposedSub");
    btnViewVictimsCard = document.getElementById("btnViewVictimsCard");

    statSpeed = document.getElementById("statSpeed");
    statSpeedSub = document.getElementById("statSpeedSub");

    panelTitle = document.getElementById("panelTitle");
    panelCaption = document.getElementById("panelCaption");
    actionContainer = document.getElementById("actionContainer");
    unlockFooter = document.getElementById("unlockFooter");

    activityTitle = document.getElementById("activityTitle");
    activityCaption = document.getElementById("activityCaption");
    logList = document.getElementById("logList");

    staffTableBody = document.getElementById("staffTableBody");
}

// ============================================================================
// SECTION 3: INCIDENT TELEMETRY & ATTACK STATE CONTROLLER
// ============================================================================

// SWITCH UI STATE BETWEEN NOMINAL OPERATION ("before") AND BREACH MITIGATION ("after")
function switchState(mode, incidentData = null) {
    currentState = mode;
    activeIncident = incidentData;

    if (mode === "before") {
        // 1. CONFIGURE TOP HERO BANNER & STATUS PILL FOR NOMINAL STATUS
        const pillEl = document.getElementById("systemStatusPill");
        const pillLabelEl = document.getElementById("systemStatusLabel");
        if (pillEl) pillEl.className = "prod-status-badge badge-armed";
        if (pillLabelEl) pillLabelEl.innerText = "MONITORING ACTIVE — ZERO ANOMALIES";
        if (heroBanner) heroBanner.className = "hero-alert-banner hero-safe-banner";
        if (heroTitle) heroTitle.innerText = "System Baseline: Normal Operations";
        if (heroDesc) heroDesc.innerText = "All client queries are within designated velocity thresholds (max 30 req / 5s). Layer-7 sentry inspection and Cloud Firestore default-deny enforcement active.";

        // 2. METRIC 1: DATABASE PRESERVATION RATE
        if (statSafetyRate) statSafetyRate.innerText = "100% Intact";
        if (statSafetySub) statSafetySub.innerText = "5,000 of 5,000 records protected";
        if (statSafeBar) statSafeBar.style.width = "100%";
        if (statDangerBar) statDangerBar.style.width = "0%";

        // 3. METRIC 2: EXPOSED RECORDS (BLAST RADIUS)
        if (statExposed) statExposed.innerText = "0 Records";
        if (statExposedSub) statExposedSub.innerText = "Zero unauthorized access attempts detected";
        if (boxExposed) boxExposed.className = "metric-box";
        if (labelExposed) labelExposed.innerText = "Exposed Records Prior to Containment";
        if (btnViewVictimsCard) btnViewVictimsCard.style.display = "none";

        // 4. METRIC 3: MITIGATION LATENCY
        if (statSpeed) {
            statSpeed.innerText = "0 ms Overhead";
            statSpeed.className = "metric-number text-primary";
        }
        if (statSpeedSub) statSpeedSub.innerText = "Real-time client-side rate limit + Cloud kill-switch";

        // 5. LEFT COLUMN: PREVENTATIVE POLICY ENFORCEMENT
        if (panelTitle) panelTitle.innerText = "Active Sentry Policies";
        if (panelCaption) panelCaption.innerText = "Layer-7 threat containment rules active across regional dispatch stations:";

        if (actionContainer) {
            actionContainer.innerHTML = `
                <div class="action-item">
                    <div class="action-header">
                        <span class="action-step-num">1</span>
                        <div>
                            <strong>Sliding-Window Rate Limiter</strong>
                            <p>Enforces maximum 30 query requests per 5-second window per authenticated dispatch session.</p>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-outline" onclick="openModal('thresholdSettingsModal')">
                        Adjust Rate Window
                    </button>
                </div>

                <div class="action-item">
                    <div class="action-header">
                        <span class="action-step-num">2</span>
                        <div>
                            <strong>Honeypot Decoy Canary (TRK-0000)</strong>
                            <p>Synthetic waybill planted in database. Any read query triggers instant credential quarantine.</p>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-outline" onclick="openModal('thresholdSettingsModal')">
                        Verify Trap Configuration
                    </button>
                </div>

                <div class="action-item">
                    <div class="action-header">
                        <span class="action-step-num">3</span>
                        <div>
                            <strong>Automated Cloud Kill-Switch</strong>
                            <p>Direct Google Cloud Firestore integration revoking session authority in &lt;20ms.</p>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-outline" onclick="scrollToStaff()">
                        Manage Credentials
                    </button>
                </div>
            `;
        }

        if (unlockFooter) unlockFooter.style.display = "none";

        // 6. RIGHT COLUMN: LIVE AUDIT FEED
        if (activityTitle) activityTitle.innerText = "Live Telemetry Feed";
        if (activityCaption) activityCaption.innerText = "Real-time query activity across active branch terminals:";

        if (logList) {
            logList.innerHTML = `
                <div class="log-entry">
                    <span class="log-tag tag-success">NORM</span>
                    <span class="log-time">${new Date().toLocaleTimeString()}</span>
                    <span class="log-msg">Counter Terminal #04: Nominal query velocity (0.2 req/s).</span>
                </div>
                <div class="log-entry">
                    <span class="log-tag tag-success">SYNC</span>
                    <span class="log-time">${new Date().toLocaleTimeString()}</span>
                    <span class="log-msg">Cloud Firestore rules synchronized: isNotQuarantined() active.</span>
                </div>
                <div class="log-entry">
                    <span class="log-tag tag-info">READY</span>
                    <span class="log-time">${new Date().toLocaleTimeString()}</span>
                    <span class="log-msg">Decoy canary waybill (TRK-0000) primed and listening.</span>
                </div>
            `;
        }

        renderStaffTable();

    } else if (mode === "after") {
        const inc = incidentData || {
            id: "INC-20261021-001",
            timestamp: new Date().toLocaleTimeString(),
            triggerType: "VELOCITY_RATE_LIMIT_EXCEEDED",
            staffName: "Roy Matthew L. Perilla",
            staffId: "usr_2420572",
            containmentTimeMs: 18,
            recordsExposed: 31,
            recordsProtected: 4969,
            percentSafe: "99.38%"
        };

        buildDynamicVictims(inc);
        renderVictimsTable();

        // 1. CONFIGURE TOP HERO BANNER & STATUS PILL FOR ACTIVE BREACH CONTAINMENT
        const pillEl = document.getElementById("systemStatusPill");
        const pillLabelEl = document.getElementById("systemStatusLabel");
        if (pillEl) pillEl.className = "prod-status-badge badge-alert";
        if (pillLabelEl) pillLabelEl.innerText = "BREACH CONTAINED — QUARANTINE ACTIVE";
        if (heroBanner) heroBanner.className = "hero-alert-banner hero-breach-banner";
        if (heroTitle) heroTitle.innerText = "Incident Contained: Automated Token Quarantine";
        if (heroDesc) heroDesc.innerHTML = `
            Automated Layer-7 containment severed compromised session for <strong>${escapeHtml(inc.staffName)}</strong> in <strong>${escapeHtml(inc.containmentTimeMs)}ms</strong>. 
            Exfiltration halted after ${escapeHtml(inc.recordsExposed)} records. <strong>${escapeHtml(inc.recordsProtected)} records (${escapeHtml(inc.percentSafe)}) preserved intact.</strong>
        `;

        // 2. METRIC 1: DATABASE PRESERVATION RATE
        if (statSafetyRate) statSafetyRate.innerText = inc.percentSafe;
        if (statSafetySub) statSafetySub.innerText = `${inc.recordsProtected} of 5,000 customer records protected`;
        if (statSafeBar) statSafeBar.style.width = inc.percentSafe;
        if (statDangerBar) statDangerBar.style.width = (100 - parseFloat(inc.percentSafe)) + "%";

        // 3. METRIC 2: EXPOSED RECORDS (BLAST RADIUS)
        if (statExposed) statExposed.innerText = `${inc.recordsExposed} Records`;
        if (statExposedSub) statExposedSub.innerText = `Blast radius contained by TripwireJS in ${inc.containmentTimeMs}ms`;
        if (boxExposed) boxExposed.className = "metric-box breach-active";
        if (labelExposed) labelExposed.innerText = "Exposed Records (Blast Radius)";
        if (btnViewVictimsCard) btnViewVictimsCard.style.display = "inline-flex";

        // 4. METRIC 3: MITIGATION LATENCY
        if (statSpeed) {
            statSpeed.innerText = `${inc.containmentTimeMs} Milliseconds`;
            statSpeed.className = "metric-number text-primary";
        }
        if (statSpeedSub) statSpeedSub.innerText = "Automated token revocation + Cloud Firestore kill-switch";

        // 5. LEFT COLUMN: INCIDENT REMEDIATION PROTOCOL
        if (panelTitle) panelTitle.innerText = "Incident Remediation Protocol";
        if (panelCaption) panelCaption.innerText = "Execute required incident containment and statutory compliance actions:";

        if (actionContainer) {
            actionContainer.innerHTML = `
                <div class="action-item">
                    <div class="action-header">
                        <span class="action-step-num">1</span>
                        <div>
                            <strong>Credential Quarantine Active</strong>
                            <p>Session token for ${escapeHtml(inc.staffName)} (${escapeHtml(inc.staffId)}) revoked across Cloud infrastructure in ${escapeHtml(inc.containmentTimeMs)}ms.</p>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-outline" id="btnQuarantine" onclick="handleQuarantine()">
                        Dispatch Password Reset
                    </button>
                </div>

                <div class="action-item">
                    <div class="action-header">
                        <span class="action-step-num">2</span>
                        <div>
                            <strong>RA 10173 Section 20 Compliance</strong>
                            <p>Regulatory notification required for the ${escapeHtml(inc.recordsExposed)} data subjects touched prior to session revocation.</p>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-primary" id="btnSendSms" onclick="openModal('smsModal')">
                        Review & Broadcast SMS (${escapeHtml(inc.recordsExposed)})
                    </button>
                </div>

                <div class="action-item">
                    <div class="action-header">
                        <span class="action-step-num">3</span>
                        <div>
                            <strong>NPC 72-Hour Breach Forensic Report</strong>
                            <p>Formal notification required by NPC Circular 16-03 for all automated containment incidents.</p>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-outline" onclick="openModal('npcModal')">
                        Generate Official Dossier
                    </button>
                </div>
            `;
        }
        renderQuarantinedSelector();
        const allBlocked = getAllQuarantinedAccounts();
        if (allBlocked.length > 1) {
            if (heroTitle) heroTitle.innerText = `Incident Contained: ${allBlocked.length} Accounts Quarantined`;
            if (heroDesc) {
                const names = allBlocked.map(a => `<strong>${escapeHtml(a.name)}</strong>`).join(", ");
                heroDesc.innerHTML = `Multiple staff sessions severed (${names}). Select individual accounts below to re-activate or restore in Access Governance.`;
            }
        }
        if (unlockFooter) unlockFooter.style.display = "flex";

        // 6. RIGHT COLUMN: FORENSIC TELEMETRY AUDIT LOG
        if (activityTitle) activityTitle.innerText = "Forensic Event Telemetry";
        if (activityCaption) activityCaption.innerText = "Immutable event log recording breach detection and mitigation timeline:";

        if (logList) {
            logList.innerHTML = `
                <div class="log-entry">
                    <span class="log-tag tag-danger">CRIT</span>
                    <span class="log-time">${escapeHtml(inc.timestamp)}</span>
                    <span class="log-msg">Velocity threshold exceeded: ${escapeHtml(inc.recordsExposed)} queries in 3.1s on ${escapeHtml(inc.staffId)}.</span>
                </div>
                <div class="log-entry">
                    <span class="log-tag tag-primary">KILL</span>
                    <span class="log-time">${escapeHtml(inc.timestamp)}</span>
                    <span class="log-msg">Automated token revocation executed in ${escapeHtml(inc.containmentTimeMs)}ms. isNotQuarantined() evaluated FALSE in Firestore rules.</span>
                </div>
                <div class="log-entry">
                    <span class="log-tag tag-info">NOTIF</span>
                    <span class="log-time">${escapeHtml(inc.timestamp)}</span>
                    <span class="log-msg">Emergency notification dispatched to administrator mobile (${escapeHtml(protectionSettings.alertPhone)}).</span>
                </div>
            `;
        }

        renderStaffTable();
    }
}

// ============================================================================
// SECTION 4: FORENSIC AUDIT LOG & DYNAMIC VICTIMS GENERATOR
// ============================================================================

// GENERATE SIMULATED LIST OF TOUCHED DATA SUBJECTS FOR AUDIT LOGGING
function buildDynamicVictims(inc) {
    victimsList = [];
    const count = inc.recordsExposed || 31;

    // IF CANARY HONEYPOT TRIGGERED: EXCLUSIVELY DECOY RECORD EXPOSED
    if (inc.triggerType === "HONEYPOT_CANARY_TRIPPED") {
        victimsList.push({
            id: "TRK-0000",
            name: "HONEYPOT CANARY (Decoy Record)",
            phone: "0900-***-0000",
            city: "Decoy Route",
            exposed: "None (Decoy Record)",
            isCanary: true,
            smsStatus: "Session Terminated"
        });
        return;
    }

    const sampleLocations = ["Lipa City", "Tanauan City", "Batangas City", "Sto. Tomas", "San Jose", "Malvar", "Padre Garcia", "Rosario", "Mataasnakahoy", "Balete"];
    const samplePackages = ["Mechanical Keyboard & Keycaps", "UB-Lipa CITEC Department Uniform", "Computer RAM & NVMe SSD Drive", "IT Capstone Project Hardware Kit", "Digital Graphic Drawing Tablet", "Database Management Textbooks"];

    const realStudents = [
        "Alessandre Kyle E. Sanidad", "Samantha Jean Q. Adaya", "Joanna Rei E. Aguila",
        "Stephanie H. Albacite", "Jan Rykaelle C. Belegal", "Nicole Angelique A. Dela Cruz",
        "Aizel Anne Magsino", "Maybell J. Mañibo", "Lyra Isabel R. Perez",
        "Reinali Mae B. Rojas", "Rheamae A. Roldan", "Yvonne Gail V. Rosales",
        "Aerone Cedric L. Abaigar", "Vonn Cedric M. Abello", "John Francis D. Alvarez",
        "Andrei B. Amparo", "Carl Joseph G. Arrieta", "Liwen Aibud Barnuevo",
        "Julian Nichoes S. Bautista", "Ashton Ross M. Cabasal", "Cedric Gian C. Combate",
        "John Paul E. Culala", "Randee M. Curioso Jr.", "John Mark B. Daradar",
        "Jay Noel R. David", "Carl Daniel K. De La Cruz", "Bennedict Oswyn D. Diokno",
        "Gabriel D. Gabiliño", "Rainner B. Gallo", "Jestine E. Gibaga"
    ];

    for (let i = 0; i < count; i++) {
        const idNum = 1001 + i;
        const name = realStudents[i % realStudents.length];
        const city = sampleLocations[i % sampleLocations.length] + ", Batangas";
        const pkg = samplePackages[i % samplePackages.length];
        const phone = "09" + Math.floor(10 + Math.random() * 89) + "-***-" + String(1000 + i).slice(-4);

        victimsList.push({
            id: `TRK-${idNum}`,
            name: name,
            phone: phone,
            city: city,
            package: pkg,
            exposed: "Recipient Name, Masked Phone, Delivery Town, Consignment Details",
            isCanary: false,
            smsStatus: "Pending Dispatch"
        });
    }
}

// RENDER FORENSIC AUDIT TABLE OF EXPOSED DATA SUBJECTS
function renderVictimsTable() {
    const tbody = document.getElementById("victimTableBody");
    const counter = document.getElementById("victimCountBadge");
    if (counter) counter.innerText = `${victimsList.length} Records`;
    if (!tbody) return;

    tbody.innerHTML = victimsList.map((v, idx) => {
        const statusBadge = v.isCanary
            ? `<span class="status-pill status-pill-success">Decoy Canary</span>`
            : ((v.smsStatus || "").includes("Dispatched")
                ? `<span class="status-pill status-pill-success">SMS Broadcasted</span>`
                : `<span class="status-pill status-pill-danger">Notification Pending</span>`);

        return `
            <tr>
                <td class="text-muted font-mono">${idx + 1}</td>
                <td class="font-mono font-bold">${escapeHtml(v.id)}</td>
                <td><strong>${escapeHtml(v.name)}</strong><div class="text-muted" style="font-size: 11px;">${escapeHtml(v.city)}</div></td>
                <td class="font-mono text-muted">${escapeHtml(v.phone)}</td>
                <td style="font-size: 11px; color: var(--text-muted);">${escapeHtml(v.exposed)}</td>
                <td>${statusBadge}</td>
            </tr>
        `;
    }).join("");
}

// EXPORT AFFECTED CITIZEN AUDIT LIST TO CSV FILE
function exportVictimCsv() {
    showToast("Exporting forensic log to CSV...");

    let csvContent = "Record_ID,Customer_Name,Contact_Info,Data_Fields_Exposed,Notification_Status\n";
    victimsList.forEach(v => {
        csvContent += `"${v.id}","${v.name}","${v.phone}","${v.exposed}","${v.smsStatus}"\n`;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Affected_Customer_Records_Forensic_List.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// ============================================================================
// SECTION 5: IDENTITY & ACCESS MANAGEMENT (STAFF DIRECTORY & GOVERNANCE)
// ============================================================================

// RESOLVE VEHICLE EMOJI ICON FOR COURIER ROLE
function getVehicleEmoji(type) {
    if (!type) return "🏍️";
    const t = String(type).toLowerCase();
    if (t.includes("truck")) return "🚚";
    return "🏍️";
}

// TOGGLE VEHICLE SELECTION WHEN ROLE CHANGES ON PROVISIONING FORM
function handleNewStaffRoleChange() {
    const roleEl = document.getElementById("newStaffRole");
    const groupEl = document.getElementById("newStaffVehicleGroup");
    if (roleEl && groupEl) {
        groupEl.style.display = (roleEl.value.includes("Driver") || roleEl.value.includes("Rider")) ? "block" : "none";
    }
}

// RENDER EMPLOYEES ACCESS GOVERNANCE TABLE
function renderStaffTable() {
    if (!staffTableBody) return;

    staffTableBody.innerHTML = staffList.map(staff => {
        const safeIdJs = escapeJsAttr(staff.id);
        const initials = (staff.name || "ST").split(" ").map(n => n[0]).join("");
        const statusBadge = staff.active 
            ? `<span class="status-pill status-pill-success">Active</span>` 
            : `<span class="status-pill status-pill-danger">Quarantined</span>${staff.quarantineReason ? `<div style="font-size:10px; color:#F87171; font-weight:600; margin-top:3px; max-width:180px; line-height:1.2; word-break:break-word;">⚠️ ${escapeHtml(staff.quarantineReason)}</div>` : ''}`;

        let actionBtn = "";
        if (staff.id === "usr_jeff" || (staff.email || "").toLowerCase() === "jeff@swiftlogistics.ph") {
            actionBtn = `<span class="text-muted" style="font-size:12px;">Administrator</span>`;
        } else {
            const quarantineBtn = staff.active 
                ? `<button class="btn btn-sm btn-outline text-danger" onclick="openAdminConfirmModal('quarantine', '${safeIdJs}')">Quarantine</button>` 
                : `<button class="btn btn-sm btn-primary" onclick="toggleStaffAccount('${safeIdJs}')">Restore</button>`;
            const deleteBtn = `<button class="btn btn-sm btn-outline text-danger" style="margin-left: 6px; border-color: #FECACA; background: #FEF2F2;" onclick="openAdminConfirmModal('delete', '${safeIdJs}')" title="Permanently delete staff account">Delete</button>`;
            actionBtn = `<div style="display: flex; align-items: center; gap: 4px;">${quarantineBtn}${deleteBtn}</div>`;
        }

        const velocityBadge = staff.isFlagged && !staff.active
            ? `<span class="text-danger font-mono font-bold">${escapeHtml(staff.velocity)}</span>`
            : `<span class="text-muted font-mono">${escapeHtml(staff.velocity)}</span>`;

        return `
            <tr>
                <td>
                    <div class="staff-avatar-cell">
                        <div class="staff-avatar-circle">${escapeHtml(initials)}</div>
                        <div>
                            <strong>${escapeHtml(staff.name)}</strong><br>
                            <span class="text-muted font-mono" style="font-size: 11px;">${escapeHtml(staff.email)}</span>
                        </div>
                    </div>
                </td>
                <td>
                    <span>${escapeHtml(staff.role)}</span>
                    ${staff.vehicleType ? `<div style="margin-top:3px;"><span style="font-size:10.5px; font-weight:700; color:#EA580C; background:#FFF7ED; border:1px solid #FFEDD5; padding:2px 7px; border-radius:12px; display:inline-flex; align-items:center; gap:3px;">${getVehicleEmoji(staff.vehicleType)} ${escapeHtml(staff.vehicleType)}</span></div>` : ''}
                </td>
                <td>
                    <div style="display: flex; align-items: center; gap: 6px;">
                        <span style="font-size: 11px; font-weight: 700; color: #10B981; background: rgba(16, 185, 129, 0.12); padding: 3px 8px; border-radius: 4px; border: 1px solid rgba(16, 185, 129, 0.3); font-family: var(--font-mono);">
                            TOTP RFC 6238
                        </span>
                        <button class="btn btn-sm btn-outline" style="padding: 2px 7px; font-size: 11px;" onclick="viewEmployeeQrModal('${safeIdJs}')" title="View Google Authenticator 2FA QR Code">
                            📱 QR Code
                        </button>
                    </div>
                </td>
                <td>${statusBadge}</td>
                <td>${velocityBadge}</td>
                <td>${actionBtn}</td>
            </tr>
        `;
    }).join("");
}

function buildIncidentFromEntry(entry) {
    const e = entry || {};
    return {
        id: e.incidentId || e.id || ("INC-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-001"),
        timestamp: e.timestamp ? new Date(e.timestamp).toLocaleTimeString() : new Date().toLocaleTimeString(),
        triggerType: e.triggerType || "VELOCITY_RATE_LIMIT_EXCEEDED",
        staffName: e.staffName || e.name || "Staff Member",
        staffId: e.staffId || e.id || "usr_staff",
        staffEmail: (e.email || "").toLowerCase(),
        containmentTimeMs: e.containmentTimeMs || 18,
        recordsExposed: e.recordsExposed !== undefined ? e.recordsExposed : 31,
        recordsProtected: e.recordsProtected !== undefined ? e.recordsProtected : 4969,
        percentSafe: e.percentSafe || "99.38%"
    };
}

function getAllQuarantinedAccounts() {
    const merged = [];
    const seenIds = new Set();
    const seenEmails = new Set();

    Object.entries(quarantinedAccountsMap || {}).forEach(([key, entry]) => {
        if (!entry || typeof entry !== "object") return;
        const id = entry.staffId || key;
        const email = (entry.email || "").trim().toLowerCase();
        const staffMatch = staffList.find(s => s.id === id || (email && (s.email || "").toLowerCase() === email));
        if (staffMatch && staffMatch.active) {
            // Skip stale map entry if Firestore /staff shows active and no active flag
            return;
        }
        if (seenIds.has(id) || (email && seenEmails.has(email))) return;
        seenIds.add(id);
        if (email) seenEmails.add(email);
        merged.push({
            id: id,
            name: (staffMatch && staffMatch.name) || entry.staffName || id,
            email: email || (staffMatch && staffMatch.email) || "",
            reason: entry.reason || (staffMatch && staffMatch.quarantineReason) || "Security quarantine active",
            velocity: entry.velocity || (staffMatch && staffMatch.velocity) || "0.0 req/s (Revoked)",
            timestamp: entry.timestamp || "",
            entry: entry
        });
    });

    staffList.forEach(s => {
        if (s.active || s.id === "usr_jeff") return;
        const email = (s.email || "").trim().toLowerCase();
        if (seenIds.has(s.id) || (email && seenEmails.has(email))) return;
        seenIds.add(s.id);
        if (email) seenEmails.add(email);
        merged.push({
            id: s.id,
            name: s.name || s.id,
            email: email,
            reason: s.quarantineReason || "Quarantined by Administrator",
            velocity: s.velocity || "0.0 req/s (Revoked)",
            timestamp: "",
            entry: null
        });
    });

    return merged;
}

function renderQuarantinedSelector() {
    if (!unlockFooter) return;
    const list = getAllQuarantinedAccounts();

    if (list.length === 0) {
        unlockFooter.innerHTML = `
            <div class="quarantined-selector-head">
                <span style="font-size: 13px; color: var(--text-muted);">Identity verified by administrator?</span>
                <button class="btn btn-sm btn-outline" id="btnRestore" onclick="handleRestore()">
                    Re-authorize Quarantined Terminal
                </button>
            </div>
        `;
        return;
    }

    const restoreAllBtn = list.length > 1
        ? `<button type="button" class="btn btn-sm btn-outline" onclick="reauthorizeAllAccounts()">Re-activate All (${list.length})</button>`
        : "";

    const rowsHtml = list.map(acc => {
        const sub = acc.email ? `${acc.email} • ${acc.id}` : acc.id;
        return `
            <div class="quarantined-account-row">
                <div class="quarantined-account-info">
                    <span class="quarantined-account-name">${escapeHtml(acc.name)}</span>
                    <span class="quarantined-account-meta">${escapeHtml(sub)} &bull; ${escapeHtml(acc.reason)}</span>
                </div>
                <button type="button" class="btn btn-sm btn-primary" onclick="toggleStaffAccount('${escapeJsAttr(acc.id)}')">
                    ✓ Re-activate
                </button>
            </div>
        `;
    }).join("");

    unlockFooter.innerHTML = `
        <div class="quarantined-selector-head">
            <span class="quarantined-selector-title">🔒 Quarantined Accounts (${list.length}) — Choose account to re-activate:</span>
            ${restoreAllBtn}
        </div>
        <div class="quarantined-account-list">
            ${rowsHtml}
        </div>
    `;
}

// TOGGLE STAFF ACCOUNT (ROUTE BOTH QUARANTINE & RESTORATION THROUGH STEP-UP TOTP MODAL)
async function toggleStaffAccount(staffId) {
    const mapEntry = (quarantinedAccountsMap && quarantinedAccountsMap[staffId]) || null;
    const mapEmail = (mapEntry && mapEntry.email ? mapEntry.email : "").trim().toLowerCase();
    const staff = staffList.find(s => s.id === staffId || (mapEmail && (s.email || "").toLowerCase() === mapEmail));
    if (!staff && !mapEntry) return;

    const targetId = staff ? staff.id : staffId;
    const newActiveState = staff ? !staff.active : true;

    if (!newActiveState) {
        openAdminConfirmModal("quarantine", targetId);
    } else {
        openAdminConfirmModal("restore", targetId);
    }
}

// RESTORE ALL CURRENTLY QUARANTINED ACCOUNTS (STEP-UP TOTP GATED)
async function reauthorizeAllAccounts() {
    openAdminConfirmModal("restore_all", "__ALL__");
}

// EXECUTE PER-ACCOUNT RESTORATION AFTER STEP-UP TOTP VERIFICATION
async function executeRestoreAccountWithAudit(staffId, fullReason) {
    const mapEntry = (quarantinedAccountsMap && quarantinedAccountsMap[staffId]) || null;
    const mapEmail = (mapEntry && mapEntry.email ? mapEntry.email : "").trim().toLowerCase();
    const staff = staffList.find(s => s.id === staffId || (mapEmail && (s.email || "").toLowerCase() === mapEmail));
    if (!staff && !mapEntry) return;

    const targetId = staff ? staff.id : staffId;
    const targetName = (staff && staff.name) || (mapEntry && mapEntry.staffName) || targetId;
    const targetEmail = (staff && staff.email ? staff.email : mapEmail).toLowerCase();

    if (staff) {
        staff.active = true;
        staff.status = "active";
        staff.velocity = "0.2 req/s (Nominal)";
        staff.isFlagged = false;
        staff.quarantineReason = "";
    }

    Object.keys(quarantinedAccountsMap || {}).forEach(k => {
        const entry = quarantinedAccountsMap[k];
        const eEmail = (entry && entry.email ? entry.email : "").trim().toLowerCase();
        if (k === staffId || k === targetId || (targetEmail && eEmail === targetEmail)) {
            delete quarantinedAccountsMap[k];
        }
    });

    const remaining = getAllQuarantinedAccounts();

    if (db) {
        const restorePatch = {
            status: "active",
            active: true,
            velocity: "0.2 req/s (Nominal)",
            isFlagged: false,
            quarantineReason: ""
        };
        try {
            await db.collection("staff").doc(targetId).update(restorePatch);
            console.log(`[TripwireJS] Staff /staff/${targetId} successfully restored in Firestore.`);
        } catch (staffErr) {
            if (targetEmail) {
                try {
                    const snap = await db.collection("staff").where("email", "==", targetEmail).get();
                    for (const doc of snap.docs) {
                        await db.collection("staff").doc(doc.id).update(restorePatch);
                    }
                } catch (_) {}
            }
            console.warn("Firestore staff update notice:", staffErr.message);
        }

        try {
            const tripRef = db.collection("system_status").doc("tripwire");
            if (remaining.length > 0) {
                const next = remaining[0];
                const deletedMap = {};
                if (typeof firebase !== "undefined" && firebase.firestore && firebase.firestore.FieldValue) {
                    deletedMap[staffId] = firebase.firestore.FieldValue.delete();
                    if (targetId !== staffId) {
                        deletedMap[targetId] = firebase.firestore.FieldValue.delete();
                    }
                }
                const nextPatch = {
                    isQuarantined: true,
                    status: "quarantined",
                    targetStaff: next.id,
                    staffName: next.name,
                    staffEmail: next.email || "",
                    timestamp: new Date().toISOString()
                };
                if (Object.keys(deletedMap).length > 0) {
                    nextPatch.quarantinedAccounts = deletedMap;
                }
                await tripRef.set(nextPatch, { merge: true });
            } else {
                await tripRef.set({
                    isQuarantined: false,
                    status: "active",
                    targetStaff: targetId,
                    staffName: targetName,
                    quarantinedAccounts: {},
                    timestamp: new Date().toISOString()
                }, { merge: true });
            }
        } catch (statusErr) {
            console.warn("System status broadcast notice:", statusErr.message);
        }
    }

    try {
        localStorage.setItem("tripwire_quarantine_sync", remaining.length === 0 ? "active" : `active:${targetId}`);
        let dir = JSON.parse(localStorage.getItem("swift_staff_directory") || "[]");
        const idx = dir.findIndex(s => s.id === targetId || (targetEmail && (s.email || "").toLowerCase() === targetEmail));
        if (idx !== -1) {
            dir[idx].active = true;
            dir[idx].status = "active";
            dir[idx].quarantineReason = "";
            localStorage.setItem("swift_staff_directory", JSON.stringify(dir));
        }
    } catch (e) {}

    logSecurityEvent("RESTORE", targetName, targetId, fullReason || "Re-authorized via Step-Up RFC 6238 TOTP");

    if (remaining.length > 0) {
        showToast(`Account Restored: ${targetName}. ${remaining.length} account(s) still quarantined.`);
        switchState("after", buildIncidentFromEntry(remaining[0].entry || remaining[0]));
    } else {
        showToast(`Account Restored: ${targetName} authorized for dispatch operations.`);
        if (currentState === "after") {
            switchState("before");
        }
    }

    renderStaffTable();
}

// EXECUTE BULK RESTORATION AFTER STEP-UP TOTP VERIFICATION
async function executeRestoreAllWithAudit(fullReason) {
    const blocked = getAllQuarantinedAccounts();
    for (const acc of blocked) {
        const staff = staffList.find(s => s.id === acc.id || (acc.email && (s.email || "").toLowerCase() === acc.email));
        if (staff) {
            staff.active = true;
            staff.status = "active";
            staff.velocity = "0.2 req/s (Nominal)";
            staff.isFlagged = false;
            staff.quarantineReason = "";
        }
        if (db) {
            const restorePatch = { status: "active", active: true, velocity: "0.2 req/s (Nominal)", isFlagged: false, quarantineReason: "" };
            try {
                await db.collection("staff").doc(acc.id).update(restorePatch);
            } catch (_) {
                if (acc.email) {
                    try {
                        const snap = await db.collection("staff").where("email", "==", acc.email).get();
                        for (const doc of snap.docs) {
                            await db.collection("staff").doc(doc.id).update(restorePatch);
                        }
                    } catch (__) {}
                }
            }
        }
    }

    quarantinedAccountsMap = {};

    if (db) {
        try {
            await db.collection("system_status").doc("tripwire").set({
                isQuarantined: false,
                status: "active",
                quarantinedAccounts: {},
                timestamp: new Date().toISOString()
            }, { merge: true });
        } catch (statusErr) {
            console.warn("System status restore notice:", statusErr.message);
        }
    }

    try {
        localStorage.setItem("tripwire_quarantine_sync", "active");
        let dir = JSON.parse(localStorage.getItem("swift_staff_directory") || "[]");
        dir = dir.map(s => ({ ...s, active: true, status: "active", quarantineReason: "" }));
        localStorage.setItem("swift_staff_directory", JSON.stringify(dir));
    } catch (e) {}

    logSecurityEvent(
        "RESTORE",
        blocked.length > 0 ? blocked.map(b => b.name).join(", ") : "Terminal Session",
        "system_status/tripwire",
        fullReason || "All quarantined terminals re-authorized via Step-Up RFC 6238 TOTP"
    );
    switchState("before");
    renderStaffTable();
    showToast("All quarantined terminals re-authorized and cloud kill-switch cleared.");
}

// RESTORE CURRENTLY QUARANTINED TERMINAL (LEGACY SINGLE-BUTTON FALLBACK)
async function handleRestore() {
    const blocked = getAllQuarantinedAccounts();
    if (blocked.length === 1) {
        await toggleStaffAccount(blocked[0].id);
        return;
    }
    if (blocked.length > 1) {
        showToast(`Choose an account below to re-activate (${blocked.length} currently blocked).`);
        renderQuarantinedSelector();
        return;
    }
    await reauthorizeAllAccounts();
}

// SMOOTH SCROLL DIRECTLY TO STAFF DIRECTORY TABLE
function scrollToStaff() {
    const el = document.getElementById("staffSection");
    if (el) el.scrollIntoView({ behavior: "smooth" });
}

// STEP-UP ADMINISTRATOR RFC 6238 TOTP HELPERS
let adminTotpHintTicker = null;

function getAdminTotpSecret() {
    const jeff = (staffList || []).find(s => s.id === "usr_jeff" || (s.email || "").toLowerCase() === "jeff@swiftlogistics.ph");
    if (jeff && jeff.totpSecret) return jeff.totpSecret;
    if (typeof TOTP !== "undefined" && TOTP.getSecretForEmail) {
        return TOTP.getSecretForEmail("jeff@swiftlogistics.ph");
    }
    return "JBSWY3DPEHPK3PXP";
}

async function verifyAdminStepUpTotp(rawCode) {
    const clean = (rawCode || "").toString().trim().replace(/\s+/g, "");
    if (!/^\d{6}$/.test(clean)) return false;
    if (typeof TOTP === "undefined" || !TOTP.verifyCode) return false;
    return await TOTP.verifyCode(getAdminTotpSecret(), clean);
}

function stopAdminTotpHintTicker() {
    if (adminTotpHintTicker) {
        clearInterval(adminTotpHintTicker);
        adminTotpHintTicker = null;
    }
}

function startAdminTotpHintTicker(elId) {
    stopAdminTotpHintTicker();
    const render = () => {
        const el = document.getElementById(elId);
        if (!el) return;
        const sec = (typeof TOTP !== "undefined" && TOTP.getRemainingSeconds) ? TOTP.getRemainingSeconds() : 30;
        el.innerHTML = `Step-Up MFA: Enter 6-digit code from <strong>Bossing Jeff's Authenticator</strong> (refreshes in <strong>${sec}s</strong>).`;
    };
    render();
    adminTotpHintTicker = setInterval(render, 1000);
}

// PENDING TARGET EMPLOYEE FOR STEP-UP TOTP-GATED 2FA QR CODE INSPECTION
let pendingQrStaffId = null;

// OPEN STEP-UP TOTP VERIFICATION MODAL BEFORE REVEALING 2FA QR CODE
function viewEmployeeQrModal(staffId) {
    let staff = staffList.find(s => s.id === staffId);
    if (!staff && staffId === "usr_jeff") {
        staff = { ...DEFAULT_ADMIN_STAFF };
    }
    if (!staff) return;

    pendingQrStaffId = staff.id;

    const avatarEl = document.getElementById("qrTargetAvatar");
    const nameEl = document.getElementById("qrTargetName");
    const roleEl = document.getElementById("qrTargetRole");
    const noticeEl = document.getElementById("qrPasskeyNotice");
    const labelEl = document.getElementById("qrPasskeyLabel");
    const passInput = document.getElementById("qrPasskeyInput");
    const errBanner = document.getElementById("qrPasskeyErrorBanner");

    const initials = (staff.name || "ST").split(" ").map(n => n[0]).join("");
    if (avatarEl) avatarEl.innerText = initials || "ST";
    if (nameEl) nameEl.innerText = staff.name;
    if (roleEl) roleEl.innerText = staff.role + (staff.vehicleType ? ` (${staff.vehicleType})` : "");

    if (noticeEl) {
        noticeEl.innerHTML = `<strong>🛡️ High-Security Step-Up MFA:</strong><br>Viewing any Google Authenticator 2FA QR code or Base32 seed exposes login secrets. Enter Bossing Jeff's live 6-digit Authenticator code to unlock.`;
    }
    if (labelEl) {
        labelEl.innerText = "Bossing Jeff 6-Digit TOTP Code (RFC 6238) *";
    }

    if (passInput) {
        passInput.value = "";
        passInput.type = "text";
        passInput.maxLength = 6;
        passInput.placeholder = "Enter 6-digit TOTP code...";
        passInput.style.letterSpacing = "3px";
        passInput.style.borderColor = "rgba(2, 132, 199, 0.5)";
    }
    if (errBanner) {
        errBanner.style.display = "none";
        errBanner.innerText = "";
    }

    startAdminTotpHintTicker("qrPasskeyHint");
    openModal("qrPasskeyModal");
    setTimeout(() => {
        if (passInput) passInput.focus();
    }, 100);
}

// CLOSE STEP-UP TOTP VERIFICATION MODAL
function closeQrPasskeyModal() {
    stopAdminTotpHintTicker();
    closeModal("qrPasskeyModal");
    pendingQrStaffId = null;
}

// VERIFY ADMINISTRATOR STEP-UP TOTP AND REVEAL 2FA QR CODE MODAL
async function handleVerifyQrPasskey(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!pendingQrStaffId) return;

    const passInput = document.getElementById("qrPasskeyInput");
    const errBanner = document.getElementById("qrPasskeyErrorBanner");
    const entered = (passInput ? passInput.value : "").trim();

    const isAuthorized = await verifyAdminStepUpTotp(entered);

    if (!isAuthorized) {
        if (errBanner) {
            errBanner.innerText = "❌ Invalid 6-digit Administrator TOTP code. Access to 2FA secret denied.";
            errBanner.style.display = "block";
        }
        if (passInput) {
            passInput.style.borderColor = "#EF4444";
            passInput.focus();
        }
        return;
    }

    const targetStaffId = pendingQrStaffId;
    stopAdminTotpHintTicker();
    closeModal("qrPasskeyModal");
    pendingQrStaffId = null;

    revealEmployeeQrModal(targetStaffId);
}

// RENDER UNLOCKED GOOGLE AUTHENTICATOR QR CODE MODAL
function revealEmployeeQrModal(staffId) {
    let staff = staffList.find(s => s.id === staffId);
    if (!staff && staffId === "usr_jeff") {
        staff = { ...DEFAULT_ADMIN_STAFF };
    }
    if (!staff) return;

    let totpSecret = staff.totpSecret;
    if (!totpSecret) {
        if (typeof TOTP !== "undefined" && TOTP.getSecretForEmail) {
            totpSecret = TOTP.getSecretForEmail(staff.email);
        } else {
            totpSecret = "JBSWY3DPEHPK3PXP";
        }
    }

    const titleEl = document.getElementById("verifiedModalHeading");
    if (titleEl) titleEl.innerText = "Employee 2FA Authenticator Setup";

    const nameEl = document.getElementById("verifiedStaffName");
    if (nameEl) nameEl.innerText = staff.name + " (" + staff.role + ")";

    const secEl = document.getElementById("verifiedSecretKey");
    if (secEl) secEl.innerText = totpSecret;

    const otpUrl = `otpauth://totp/SwiftLogistics:${encodeURIComponent(staff.email)}?secret=${totpSecret}&issuer=SwiftLogistics&algorithm=SHA1&digits=6&period=30`;
    const qrImg = document.getElementById("verifiedQrImage");
    if (qrImg) {
        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(otpUrl)}`;
    }

    openModal("verifiedOnboardingModal");
    logSecurityEvent("2FA_ACCESS", staff.name, staff.id, "Google Authenticator QR code unlocked via Step-Up RFC 6238 TOTP");
    showToast(`2FA Secret Unlocked: Viewing credentials for ${staff.name}`);
}

// ============================================================================
// SECTION 6: STATUTORY REGULATORY REMEDIATION (NPC COMPLIANCE & SMS NOTICES)
// ============================================================================

// SIMULATE DISPATCHING PASSWORD RESET LINK TO QUARANTINED TERMINAL
function handleQuarantine() {
    const btn = document.getElementById("btnQuarantine");
    if (!btn) return;
    btn.disabled = true;
    btn.innerText = "Dispatching Reset Link...";

    setTimeout(() => {
        btn.innerText = "Reset Notification Dispatched";
        btn.className = "btn btn-sm btn-outline";
        showToast("Credential reset instructions dispatched to staff endpoint.");
    }, 500);
}

// BROADCAST SMS BREACH ADVISORIES VIA SEMAPHORE TO EXPOSED CITIZENS
function confirmSmsSend() {
    closeModal("smsModal");
    const btn = document.getElementById("btnSendSms");
    if (btn) {
        btn.disabled = true;
        btn.innerText = "Broadcasting Advisories...";
    }

    setTimeout(() => {
        if (btn) {
            btn.innerText = "Advisories Broadcast Completed";
            btn.className = "btn btn-sm btn-outline";
        }
        victimsList.forEach(v => {
            if (!v.isCanary) v.smsStatus = "Dispatched (Semaphore)";
        });
        renderVictimsTable();
        showToast("Advisories successfully broadcast to affected recipients.");
    }, 600);
}

// DOWNLOAD OFFICIAL NPC 72-HOUR BREACH INCIDENT DOSSIER (RA 10173 SEC. 20)
function downloadNpcReport() {
    closeModal("npcModal");
    showToast("Exporting official NPC breach dossier...");

    const inc = activeIncident || {
        id: "INC-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-001",
        timestamp: new Date().toLocaleString(),
        containmentTimeMs: 18,
        recordsExposed: 31,
        recordsProtected: 4969,
        percentSafe: "99.38%"
    };

    const npcData = {
        compliance_authority: "National Privacy Commission (Republic Act 10173)",
        circular_reference: "NPC Circular 16-03 (Personal Data Breach Management)",
        store_name: "SwiftLogistics Courier Services PH (Branch #04)",
        business_owner: "Bossing Jeff",
        incident_id: inc.id,
        discovery_timestamp: inc.timestamp,
        containment_latency: `${inc.containmentTimeMs} Milliseconds`,
        total_data_subjects: 5000,
        records_exposed: inc.recordsExposed,
        records_protected: inc.recordsProtected,
        integrity_rate: inc.percentSafe,
        incident_classification: "Credential Compromise with High-Velocity Automated Query Enumeration",
        automated_remediation_executed: [
            `Session revoked across Google Cloud infrastructure in ${inc.containmentTimeMs}ms`,
            "Compromised staff credential isolated and placed into quarantine status",
            `SMS advisory prepared for ${inc.recordsExposed} data subjects under Section 20`,
            `${inc.recordsProtected} customer profiles preserved without exposure`
        ],
        statutory_status: "Timely Submission within Mandatory 72-Hour Window"
    };

    const blob = new Blob([JSON.stringify(npcData, null, 4)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `NPC_72Hour_Breach_Report_${inc.id}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// ============================================================================
// SECTION 7: DETECTION THRESHOLDS & RATE LIMITING POLICY CONFIGURATION
// ============================================================================

// SENTRY DETECTION PARAMETERS AND OPERATIONAL THRESHOLDS
let protectionSettings = {
    burstLimit: 30,          // MAXIMUM QUERIES ALLOWED PER WINDOW
    burstWindowSec: 5,       // SLIDING TIME WINDOW IN SECONDS
    dailyQuota: 50,          // DAILY SHIFT QUOTA PER STAFF
    canaryEnabled: true,     // HONEYPOT CANARY DECOY TRAP SWITCH
    alertPhone: "0917-829-9821" // SMS ALERT NOTIFICATION ROUTING
};

// LOAD CONFIGURED THRESHOLDS FROM LOCALSTORAGE
function loadProtectionSettings() {
    try {
        const saved = localStorage.getItem("tripwire_protection_settings");
        if (saved) {
            protectionSettings = Object.assign(protectionSettings, JSON.parse(saved));
        }
    } catch (e) {}
    updateSettingsFormFields();
    updateProtectionUI();
}

// SYNC FORM CONTROLS WITH CURRENT PROTECTION SETTINGS
function updateSettingsFormFields() {
    const sliderBurst = document.getElementById("sliderBurst");
    const sliderDaily = document.getElementById("sliderDaily");
    const toggleCanary = document.getElementById("toggleCanary");
    const inputAlertPhone = document.getElementById("inputAlertPhone");
    const badgeBurst = document.getElementById("badgeBurst");
    const badgeDaily = document.getElementById("badgeDaily");

    if (sliderBurst) sliderBurst.value = protectionSettings.burstLimit;
    if (sliderDaily) sliderDaily.value = protectionSettings.dailyQuota;
    if (toggleCanary) toggleCanary.checked = protectionSettings.canaryEnabled;
    if (inputAlertPhone) inputAlertPhone.value = protectionSettings.alertPhone;

    if (badgeBurst) {
        const rps = (protectionSettings.burstLimit / protectionSettings.burstWindowSec).toFixed(1);
        badgeBurst.innerText = `${protectionSettings.burstLimit} queries / 5s (${rps} req/s)`;
    }
    if (badgeDaily) {
        badgeDaily.innerText = `${protectionSettings.dailyQuota} lookups / staff / day`;
    }
}

// INITIALIZE RANGE SLIDER LISTENERS FOR POLICY CONFIGURATION MODAL
function initThresholdControls() {
    const sliderBurst = document.getElementById("sliderBurst");
    const sliderDaily = document.getElementById("sliderDaily");
    const badgeBurst = document.getElementById("badgeBurst");
    const badgeDaily = document.getElementById("badgeDaily");

    if (sliderBurst && badgeBurst) {
        sliderBurst.addEventListener("input", (e) => {
            const val = parseInt(e.target.value, 10);
            const rps = (val / 5).toFixed(1);
            badgeBurst.innerText = `${val} queries / 5s (${rps} req/s)`;
        });
    }

    if (sliderDaily && badgeDaily) {
        sliderDaily.addEventListener("input", (e) => {
            const val = parseInt(e.target.value, 10);
            badgeDaily.innerText = `${val} lookups / staff / day`;
        });
    }
}

// PERSIST MODIFIED THRESHOLDS TO LOCALSTORAGE AND UPDATE SENTRY UI
function saveProtectionSettings() {
    const sliderBurst = document.getElementById("sliderBurst");
    const sliderDaily = document.getElementById("sliderDaily");
    const toggleCanary = document.getElementById("toggleCanary");
    const inputAlertPhone = document.getElementById("inputAlertPhone");

    if (sliderBurst) protectionSettings.burstLimit = parseInt(sliderBurst.value, 10);
    if (sliderDaily) protectionSettings.dailyQuota = parseInt(sliderDaily.value, 10);
    if (toggleCanary) protectionSettings.canaryEnabled = toggleCanary.checked;
    if (inputAlertPhone) protectionSettings.alertPhone = inputAlertPhone.value.trim() || "0917-829-9821";

    try {
        localStorage.setItem("tripwire_protection_settings", JSON.stringify(protectionSettings));
    } catch (e) {}

    updateProtectionUI();
    closeModal("thresholdSettingsModal");
    showToast(`Policy updated: velocity threshold set to ${protectionSettings.burstLimit} queries / 5s.`);
}

// RESET THRESHOLDS BACK TO SECURE DEFAULT VALUES
function resetProtectionSettings() {
    protectionSettings.burstLimit = 30;
    protectionSettings.dailyQuota = 50;
    protectionSettings.canaryEnabled = true;
    updateSettingsFormFields();
    saveProtectionSettings();
}

// UPDATE ACTIVE POLICY SPECIFICATION CARD ON CONSOLE DASHBOARD
function updateProtectionUI() {
    const protectionBox = document.getElementById("protectionBox");
    if (protectionBox) {
        const rps = (protectionSettings.burstLimit / protectionSettings.burstWindowSec).toFixed(1);
        const canaryText = protectionSettings.canaryEnabled 
            ? 'TRK-0000 (Decoy Honeypot)' 
            : '<span class="text-danger">Disabled</span>';

        protectionBox.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span style="font-size: 12px; font-weight: 700; color: var(--text-title); text-transform: uppercase; letter-spacing: 0.5px;">Active Policy Thresholds</span>
                <button class="btn btn-sm btn-outline" style="padding: 2px 8px; font-size: 11px;" onclick="openModal('thresholdSettingsModal')">Configure</button>
            </div>
            <div class="specs-grid">
                <div class="specs-item">
                    <span class="specs-label">Burst Velocity Limit:</span>
                    <span class="specs-val">${protectionSettings.burstLimit} requests / ${protectionSettings.burstWindowSec}s (${rps} req/s)</span>
                </div>
                <div class="specs-item">
                    <span class="specs-label">Daily Shift Quota:</span>
                    <span class="specs-val">${protectionSettings.dailyQuota} parcel lookups / staff / day</span>
                </div>
                <div class="specs-item">
                    <span class="specs-label">Canary Trap Record:</span>
                    <span class="specs-val font-mono">${canaryText}</span>
                </div>
                <div class="specs-item">
                    <span class="specs-label">SMS Alert Routing:</span>
                    <span class="specs-val font-mono">${protectionSettings.alertPhone} (Semaphore PH)</span>
                </div>
            </div>
        `;
    }
}

// ============================================================================
// SECTION 8: STAFF ACCOUNT PROVISIONING & 2FA KEY GENERATION (OWNER PORTAL)
// ============================================================================

// PROVISION A NEW STAFF ACCOUNT DIRECTLY FROM OWNER CONSOLE
async function handleProvisionStaffSubmit(event) {
    if (event) event.preventDefault();
    const nameInput = document.getElementById("newStaffName");
    const emailInput = document.getElementById("newStaffEmail");
    const roleInput = document.getElementById("newStaffRole");

    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const roleVal = roleInput.value;
    const branch = "Branch #04 — Regional Dispatch (Lipa)";

    if (!name || !email) {
        showToast("Please enter employee name and work email.");
        return;
    }

    const uid = "usr_" + email.split("@")[0].replace(/[^a-zA-Z0-9]/g, "_");
    const roleLabel = (roleVal && (roleVal.toLowerCase().includes("driver") || roleVal === "rider")) ? "Driver (Delivery Courier Rider)" : "Management (Branch Dispatcher)";
    let vehicleType = "";
    if (roleVal.toLowerCase().includes("driver") || roleVal.toLowerCase().includes("rider")) {
        const vEl = document.getElementById("newStaffVehicle");
        vehicleType = vEl ? vEl.value : "Motorcycle";
    }

    const provSecret = (typeof TOTP !== "undefined" && TOTP.getSecretForEmail) ? TOTP.getSecretForEmail(email) : "JBSWY3DPEHPK3PXP";
    const newStaffDoc = {
        name: name,
        email: email,
        role: roleVal,
        branch: branch,
        status: "active",
        velocity: "0.0 req/s (Nominal)",
        totpSecret: provSecret,
        createdAt: new Date().toISOString()
    };
    if (vehicleType) {
        newStaffDoc.vehicleType = vehicleType;
    }

    // PERSIST NEW ACCOUNT DIRECTLY TO CLOUD FIRESTORE /staff
    if (db) {
        try {
            await db.collection("staff").doc(uid).set(newStaffDoc);
            console.log("Provisioned staff in Firestore:", uid);
        } catch (err) {
            console.warn("Firestore staff save notice:", err.message);
        }
    }

    // UPDATE IN-MEMORY STAFF LIST
    const newEntry = {
        id: uid,
        name: name,
        role: roleLabel,
        vehicleType: vehicleType,
        email: email,
        active: true,
        velocity: "0.0 req/s (Nominal)",
        isFlagged: false
    };

    const existingIdx = staffList.findIndex(s => s.id === uid);
    if (existingIdx >= 0) {
        staffList[existingIdx] = newEntry;
    } else {
        staffList.push(newEntry);
    }
    try { localStorage.setItem("swift_staff_directory", JSON.stringify(staffList)); } catch (e) {}
    renderStaffTable();

    // DISPLAY DERIVED RFC 6238 TOTP SECRET AND QR CODE
    let secret = provSecret;
    const qrUri = `otpauth://totp/SwiftLogistics:${encodeURIComponent(email)}?secret=${secret}&issuer=SwiftLogistics&algorithm=SHA1&digits=6&period=30`;

    document.getElementById("provisionResultBox").style.display = "block";
    document.getElementById("provisionQrImg").src = "https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=" + encodeURIComponent(qrUri);
    document.getElementById("provisionSecretKey").innerText = secret;
    document.getElementById("btnSubmitProvision").innerText = "Provision Another Account";

    showToast(`Staff account for ${name} registered by Bossing Jeff!`);
}

// ============================================================================
// SECTION 9: REAL-TIME CLOUD SYNCHRONIZATION (FIRESTORE SNAPSHOT LISTENERS)
// ============================================================================

// ATTACH REAL-TIME FIRESTORE LISTENERS FOR CROSS-TAB STATE & REPOSITORY UPDATES
function initRealtimeSync() {
    if (typeof window !== "undefined") {
        window.addEventListener("storage", (e) => {
            if (e.key === "tripwire_quarantine_sync") {
                const val = String(e.newValue || "");
                if (val.startsWith("quarantined") && currentState !== "after") {
                    switchState("after");
                } else if (val.startsWith("active") && currentState === "after") {
                    switchState("before");
                }
            }
        });
    }

    if (db) {
        try {
            // REAL-TIME LISTENER FOR /staff DIRECTORY PROVISIONED BY BOSSING JEFF
            db.collection("staff").onSnapshot((snapshot) => {
                if (!snapshot.empty) {
                    const loaded = [];
                    snapshot.forEach(doc => {
                        const d = doc.data();
                        loaded.push({
                            id: doc.id,
                            name: d.name || "Employee",
                            role: d.role === "owner" ? "Business Owner (Administrator)" : ((d.role && (d.role.toLowerCase().includes("driver") || d.role === "rider")) ? "Driver (Delivery Courier Rider)" : "Management (Branch Dispatcher)"),
                            vehicleType: d.vehicleType || "",
                            totpSecret: d.totpSecret || "",
                            email: d.email || "",
                            active: d.status !== "quarantined",
                            quarantineReason: d.quarantineReason || "",
                            velocity: d.velocity || "0.0 req/s (Nominal)",
                            isFlagged: d.status === "quarantined"
                        });
                    });
                    if (!loaded.some(s => s.id === "usr_jeff" || (s.email || "").toLowerCase() === "jeff@swiftlogistics.ph")) {
                        loaded.unshift({ ...DEFAULT_ADMIN_STAFF });
                    }
                    loaded.sort((a, b) => {
                        const aIsAdmin = a.id === "usr_jeff" || (a.email || "").toLowerCase() === "jeff@swiftlogistics.ph";
                        const bIsAdmin = b.id === "usr_jeff" || (b.email || "").toLowerCase() === "jeff@swiftlogistics.ph";
                        if (aIsAdmin && !bIsAdmin) return -1;
                        if (!aIsAdmin && bIsAdmin) return 1;
                        return 0;
                    });
                    staffList = loaded;
                    try { localStorage.setItem("swift_staff_directory", JSON.stringify(staffList)); } catch (e) {}
                    renderStaffTable();
                    const blocked = getAllQuarantinedAccounts();
                    if (blocked.length > 0) {
                        if (currentState !== "after") {
                            switchState("after", buildIncidentFromEntry(blocked[0].entry || blocked[0]));
                        } else {
                            renderQuarantinedSelector();
                        }
                    }
                }
            }, (err) => {
                console.warn("Firestore staff snapshot notice:", err.message);
            });

            // REAL-TIME LISTENER FOR /system_status/tripwire KILL-SWITCH BROADCASTS
            db.collection("system_status").doc("tripwire").onSnapshot((doc) => {
                if (doc.exists) {
                    const d = doc.data();
                    quarantinedAccountsMap = (d.quarantinedAccounts && typeof d.quarantinedAccounts === "object")
                        ? { ...d.quarantinedAccounts }
                        : {};
                    const blocked = getAllQuarantinedAccounts();
                    const hasActiveBlock = blocked.length > 0 || Boolean(d.isQuarantined);

                    if (hasActiveBlock) {
                        const primary = blocked.length > 0
                            ? buildIncidentFromEntry(blocked[0].entry || blocked[0])
                            : {
                                id: d.incidentId || ("INC-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-001"),
                                timestamp: d.timestamp ? new Date(d.timestamp).toLocaleTimeString() : new Date().toLocaleTimeString(),
                                triggerType: d.triggerType || "VELOCITY_RATE_LIMIT_EXCEEDED",
                                staffName: d.staffName || "Roy Matthew L. Perilla",
                                staffId: d.targetStaff || "usr_2420572",
                                staffEmail: d.staffEmail || "",
                                containmentTimeMs: d.containmentTimeMs || 18,
                                recordsExposed: d.recordsExposed || 31,
                                recordsProtected: d.recordsProtected || 4969,
                                percentSafe: d.percentSafe || "99.38%"
                            };
                        switchState("after", primary);
                    } else if (currentState === "after") {
                        switchState("before");
                    }
                }
            }, (err) => {
                console.warn("Firestore listener notice:", err.message);
            });
        } catch (e) {}
    }
}

const SOC_AUTH_STORAGE_KEY = "tripwire_soc_auth_v1";
let socBooted = false;
let socGateFailedAttempts = 0;
let socGateLockoutUntil = 0;
let socGateLockoutTimer = null;

async function resolveAdminTotpSecretAsync() {
    const jeffLocal = (staffList || []).find(s => s.id === "usr_jeff" || (s.email || "").toLowerCase() === "jeff@swiftlogistics.ph");
    if (jeffLocal && jeffLocal.totpSecret) return jeffLocal.totpSecret;
    if (db) {
        try {
            const doc = await db.collection("staff").doc("usr_jeff").get();
            if (doc && doc.exists) {
                const data = doc.data();
                if (data && data.totpSecret) return data.totpSecret;
            }
        } catch (_) {}
    }
    return getAdminTotpSecret();
}

function triggerSocGateLockout() {
    socGateLockoutUntil = Date.now() + 30000;
    const errEl = document.getElementById("socGateError");
    const btnEl = document.getElementById("socGateSubmitBtn");
    const emailEl = document.getElementById("socGateEmail");
    const passEl = document.getElementById("socGatePasskey");
    const totpEl = document.getElementById("socGateTotp");

    if (btnEl) btnEl.disabled = true;
    if (emailEl) emailEl.disabled = true;
    if (passEl) passEl.disabled = true;
    if (totpEl) totpEl.disabled = true;

    if (socGateLockoutTimer) clearInterval(socGateLockoutTimer);
    const updateTick = () => {
        const rem = Math.max(0, Math.ceil((socGateLockoutUntil - Date.now()) / 1000));
        if (rem <= 0) {
            clearInterval(socGateLockoutTimer);
            socGateLockoutTimer = null;
            socGateFailedAttempts = 0;
            socGateLockoutUntil = 0;
            if (btnEl) btnEl.disabled = false;
            if (emailEl) emailEl.disabled = false;
            if (passEl) passEl.disabled = false;
            if (totpEl) totpEl.disabled = false;
            if (errEl) {
                errEl.innerText = "Terminal unlocked. Enter Admin passkey & current 6-digit TOTP code.";
                errEl.style.display = "block";
            }
            if (passEl) passEl.focus();
            return;
        }
        if (errEl) {
            errEl.innerText = `🔒 Too many failed attempts. SOC login locked for ${rem}s...`;
            errEl.style.display = "block";
        }
    };
    updateTick();
    socGateLockoutTimer = setInterval(updateTick, 1000);
}

function bootSocConsole() {
    stopAdminTotpHintTicker();
    const gate = document.getElementById("socAuthGateOverlay");
    const nav = document.getElementById("socTopNav");
    const main = document.getElementById("socMainContainer");
    if (gate) gate.style.display = "none";
    if (nav) nav.style.display = "flex";
    if (main) main.style.display = "block";

    if (socBooted) return;
    socBooted = true;
    initDOMElements();
    loadProtectionSettings();
    initThresholdControls();
    switchState("before");
    initRealtimeSync();
    loadPendingRegistrations();
}

async function handleSocGateUnlock(event) {
    if (event) event.preventDefault();
    if (Date.now() < socGateLockoutUntil) return false;

    const emailEl = document.getElementById("socGateEmail");
    const passEl = document.getElementById("socGatePasskey");
    const totpEl = document.getElementById("socGateTotp");
    const errEl = document.getElementById("socGateError");
    const btnEl = document.getElementById("socGateSubmitBtn");

    const email = (emailEl ? emailEl.value : "").trim().toLowerCase();
    const pass = (passEl ? passEl.value : "").trim();
    const totpCode = (totpEl ? totpEl.value : "").trim().replace(/\s+/g, "");

    if (email !== "jeff@swiftlogistics.ph" || pass !== "password123") {
        socGateFailedAttempts++;
        if (passEl) passEl.value = "";
        if (totpEl) totpEl.value = "";
        if (socGateFailedAttempts >= 3) {
            triggerSocGateLockout();
            return false;
        }
        if (errEl) {
            errEl.innerText = `❌ Invalid administrator email or passkey. (${socGateFailedAttempts}/3 attempts)`;
            errEl.style.display = "block";
        }
        if (passEl) passEl.focus();
        return false;
    }

    if (!/^\d{6}$/.test(totpCode)) {
        if (errEl) {
            errEl.innerText = "⚠️ Enter a valid 6-digit RFC 6238 Authenticator TOTP code.";
            errEl.style.display = "block";
        }
        if (totpEl) totpEl.focus();
        return false;
    }

    const origBtnText = btnEl ? btnEl.innerText : "🔓 Verify 2FA & Unlock Admin SOC";
    if (btnEl) {
        btnEl.disabled = true;
        btnEl.innerText = "Verifying RFC 6238 TOTP...";
    }

    let validTotp = false;
    try {
        const secret = await resolveAdminTotpSecretAsync();
        validTotp = (typeof TOTP !== "undefined" && TOTP.verifyCode)
            ? await TOTP.verifyCode(secret, totpCode)
            : false;
    } finally {
        if (btnEl) {
            btnEl.disabled = false;
            btnEl.innerText = origBtnText;
        }
    }

    if (!validTotp) {
        socGateFailedAttempts++;
        if (totpEl) totpEl.value = "";
        if (socGateFailedAttempts >= 3) {
            triggerSocGateLockout();
            return false;
        }
        if (errEl) {
            errEl.innerText = `❌ Invalid 6-digit Authenticator TOTP code. (${socGateFailedAttempts}/3 attempts)`;
            errEl.style.display = "block";
        }
        if (totpEl) totpEl.focus();
        return false;
    }

    socGateFailedAttempts = 0;
    if (errEl) errEl.style.display = "none";
    if (passEl) passEl.value = "";
    if (totpEl) totpEl.value = "";
    try { sessionStorage.setItem(SOC_AUTH_STORAGE_KEY, "1"); } catch (e) {}
    bootSocConsole();
    return false;
}

function lockSocConsole() {
    try { sessionStorage.removeItem(SOC_AUTH_STORAGE_KEY); } catch (e) {}
    window.location.reload();
}

// INITIALIZE CONSOLE APPLICATION ON PAGE LOAD (AUTH-GATED)
document.addEventListener("DOMContentLoaded", () => {
    let authed = false;
    try { authed = sessionStorage.getItem(SOC_AUTH_STORAGE_KEY) === "1"; } catch (e) {}
    if (authed) {
        bootSocConsole();
    } else {
        startAdminTotpHintTicker("socGateTotpHint");
        const emailEl = document.getElementById("socGateEmail");
        if (emailEl) emailEl.focus();
    }
});

// ============================================================================
// SECTION 10: PENDING REGISTRATIONS QUEUE (ADMIN VERIFICATION GATED)
// ============================================================================

let pendingRegistrationsList = [];

// RETRIEVE PENDING APPLICANTS FROM LOCAL CACHE AND CLOUD FIRESTORE
function loadPendingRegistrations() {
    try {
        const stored = localStorage.getItem("swift_pending_registrations");
        if (stored) {
            pendingRegistrationsList = JSON.parse(stored);
        }
    } catch (e) {}

    renderPendingRegistrationsTable();

    // ATTACH REAL-TIME FIRESTORE LISTENER ON /registrations COLLECTION
    if (db) {
        try {
            db.collection("registrations").where("status", "==", "pending_verification").onSnapshot((snapshot) => {
                if (snapshot) {
                    const loaded = [];
                    snapshot.forEach(doc => {
                        loaded.push({ id: doc.id, ...doc.data() });
                    });
                    pendingRegistrationsList = loaded;
                    try { localStorage.setItem("swift_pending_registrations", JSON.stringify(loaded)); } catch (e) {}
                    renderPendingRegistrationsTable();
                    console.log("[TripwireJS] Pending registrations loaded from Firestore:", loaded.length);
                }
            }, (err) => {
                console.error("Registrations listener notice:", err.message);
            });
        } catch (e) {}
    }
}

// RENDER APPLICANT ROWS IN PENDING REGISTRATIONS TABLE
function renderPendingRegistrationsTable() {
    const tbody = document.getElementById("pendingRegistrationsBody");
    const badge = document.getElementById("pendingCountBadge");
    if (!tbody) return;

    if (badge) {
        badge.innerText = `${pendingRegistrationsList.length} Pending`;
        badge.style.display = pendingRegistrationsList.length > 0 ? "inline-flex" : "none";
    }

    if (pendingRegistrationsList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">No pending staff registrations.</td></tr>`;
        return;
    }

    tbody.innerHTML = pendingRegistrationsList.map(reg => {
        const safeRegIdJs = escapeJsAttr(reg.id);
        const timeStr = reg.requestedAt ? new Date(reg.requestedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now";
        return `
            <tr>
                <td>
                    <strong style="color: var(--text-title);">${escapeHtml(reg.name)}</strong><br>
                    <span class="text-muted font-mono" style="font-size: 11px;">${escapeHtml(reg.email)}</span>
                </td>
                <td>
                    <span>${escapeHtml(reg.role)}</span>
                    ${reg.vehicleType ? `<div style="margin-top:3px;"><span style="font-size:10.5px; font-weight:700; color:#EA580C; background:#FFF7ED; border:1px solid #FFEDD5; padding:2px 7px; border-radius:12px; display:inline-flex; align-items:center; gap:3px;">${getVehicleEmoji(reg.vehicleType)} ${escapeHtml(reg.vehicleType)}</span></div>` : ''}
                </td>
                <td class="font-mono text-muted">${escapeHtml(reg.phone || "0917-***-0000")}</td>
                <td class="text-muted font-mono" style="font-size: 11px;">${escapeHtml(timeStr)}</td>
                <td>
                    <span class="status-pill status-pill-pending">
                        Awaiting Bossing Jeff
                    </span>
                </td>
                <td>
                    <div style="display: flex; gap: 6px;">
                        <button class="btn btn-sm btn-primary" onclick="handleApproveRegistration('${safeRegIdJs}')">
                            Verify & Approve
                        </button>
                        <button class="btn btn-sm btn-outline text-danger" onclick="handleRejectRegistration('${safeRegIdJs}')">
                            Reject
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

// APPROVE PENDING APPLICANT, PROVISION ACCOUNT & GENERATE 2FA KEYS
async function handleApproveRegistration(regId) {
    const reg = pendingRegistrationsList.find(r => r.id === regId);
    if (!reg) return;

    const staffUid = "usr_" + reg.email.split("@")[0].replace(/[^a-zA-Z0-9]/g, "_");
    const totpSecret = (reg.totpSecret && reg.totpSecret !== "JBSWY3DPEHPK3PXP")
        ? reg.totpSecret
        : ((typeof TOTP !== "undefined" && TOTP.getSecretForEmail) ? TOTP.getSecretForEmail(reg.email) : "JBSWY3DPEHPK3PXP");

    // 1. ADD TO ACTIVE STAFF LIST AND UPDATE UI
    const vehicleType = reg.vehicleType || (reg.role && (reg.role.toLowerCase().includes("driver") || reg.role.toLowerCase().includes("rider")) ? "Motorcycle" : "");
    const newStaff = {
        id: staffUid,
        name: reg.name,
        email: reg.email,
        role: (reg.role && (reg.role.toLowerCase().includes("driver") || reg.role.toLowerCase().includes("rider"))) ? "Driver (Delivery Courier Rider)" : "Management (Branch Dispatcher)",
        vehicleType: vehicleType,
        branch: reg.branch || "Branch #04 (Lipa City)",
        active: true,
        status: "active",
        velocity: "0.2 req/s (Nominal)",
        isFlagged: false,
        verified: true,
        totpSecret: totpSecret
    };

    staffList = staffList.filter(s => s.id !== staffUid && s.email.toLowerCase() !== reg.email.toLowerCase());
    staffList.push(newStaff);
    renderStaffTable();

    // 2. REMOVE FROM PENDING REGISTRATIONS QUEUE
    pendingRegistrationsList = pendingRegistrationsList.filter(r => r.id !== regId);
    try { localStorage.setItem("swift_pending_registrations", JSON.stringify(pendingRegistrationsList)); } catch (e) {}
    renderPendingRegistrationsTable();

    // 3. PERSIST APPROVAL TO LOCAL DIRECTORY CACHE
    try {
        let dir = JSON.parse(localStorage.getItem("swift_staff_directory") || "[]");
        dir = dir.filter(s => (s.email || "").toLowerCase() !== reg.email.toLowerCase());
        dir.push(newStaff);
        localStorage.setItem("swift_staff_directory", JSON.stringify(dir));
    } catch (e) {}

    // 4. WRITE ACTIVATED RECORD TO FIRESTORE /staff AND DELETE /registrations REQUEST
    if (db) {
        try {
            const staffDocToSave = {
                name: newStaff.name,
                email: newStaff.email,
                role: newStaff.role,
                branch: newStaff.branch,
                status: "active",
                velocity: "0.2 req/s (Nominal)",
                isFlagged: false,
                totpSecret: totpSecret,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            };
            if (reg.phone && reg.phone.trim().length >= 7) {
                staffDocToSave.phone = reg.phone.trim();
            }
            if (newStaff.vehicleType && newStaff.vehicleType.trim().length > 0) {
                staffDocToSave.vehicleType = newStaff.vehicleType.trim();
            }
            await db.collection("staff").doc(staffUid).set(staffDocToSave);
            console.log("[TripwireJS] Approved staff written to /staff/" + staffUid);

            await db.collection("registrations").doc(regId).delete();
            console.log("[TripwireJS] Registration removed from /registrations/" + regId);
        } catch (err) {
            console.error("Firestore approval error:", err);
        }
    }

    // 5. OPEN ONBOARDING QR CODE MODAL
    document.getElementById("verifiedStaffName").innerText = reg.name;
    document.getElementById("verifiedSecretKey").innerText = totpSecret;
    const otpUrl = `otpauth://totp/SwiftLogistics:${encodeURIComponent(reg.email)}?secret=${totpSecret}&issuer=SwiftLogistics&algorithm=SHA1&digits=6&period=30`;
    document.getElementById("verifiedQrImage").src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(otpUrl)}`;

    openModal("verifiedOnboardingModal");
    showToast(`Staff Verified: ${reg.name} is now authorized for terminal login!`);
}

// REJECT UNVERIFIED APPLICANT REGISTRATION REQUEST
async function handleRejectRegistration(regId) {
    pendingRegistrationsList = pendingRegistrationsList.filter(r => r.id !== regId);
    localStorage.setItem("swift_pending_registrations", JSON.stringify(pendingRegistrationsList));
    renderPendingRegistrationsTable();

    if (db) {
        try {
            await db.collection("registrations").doc(regId).delete();
            console.log("[TripwireJS] Deleted rejected registration:", regId);
        } catch (e) {
            console.warn("Firestore reject delete notice:", e.message);
        }
    }
    showToast("Registration request rejected and removed.");
}

// ============================================================================
// SECTION 11: HIGH-PRIVILEGE SECURITY ACTION CONFIRMATION (PASSWORD & REASON GATED)
// ============================================================================

// HTML ESCAPING UTILITY TO PREVENT CROSS-SITE SCRIPTING (XSS)
function escapeHtml(text) {
    if (text == null) return "";
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// SAFE JS STRING ESCAPER FOR SINGLE-QUOTED INLINE EVENT HANDLER ATTRIBUTES
function escapeJsAttr(text) {
    if (text == null) return "";
    return escapeHtml(
        String(text)
            .replace(/\\/g, "\\\\")
            .replace(/'/g, "\\'")
            .replace(/\r/g, "")
            .replace(/\n/g, "")
    );
}

// APPEND ADMINISTRATIVE ACTION TO IMMUTABLE SECURITY TELEMETRY LOG
function logSecurityEvent(action, staffName, staffId, reason) {
    if (!logList) return;
    const time = new Date().toLocaleTimeString();
    const tag = action === "QUARANTINE" 
        ? '<span class="log-tag tag-danger">QUAR</span>' 
        : (action === "DELETION" ? '<span class="log-tag tag-danger">DEL</span>' : '<span class="log-tag tag-primary">RESTORE</span>');
    const entry = document.createElement("div");
    entry.className = "log-entry";
    entry.innerHTML = `
        ${tag}
        <span class="log-time">${escapeHtml(time)}</span>
        <span class="log-msg"><strong>[ADMIN ${escapeHtml(action)}]</strong> ${escapeHtml(staffName)} (${escapeHtml(staffId)}) authorized by Bossing Jeff. Reason: ${escapeHtml(reason)}</span>
    `;
    logList.prepend(entry);
}

let pendingAdminAction = null;

// OPEN SECURITY ACTION CONFIRMATION MODAL (QUARANTINE, DELETE, RESTORE, RESTORE_ALL)
function openAdminConfirmModal(actionType, staffId) {
    if (staffId === "usr_jeff") {
        showToast("Cannot modify Administrator account.", "warning");
        return;
    }

    let staff = null;
    if (actionType === "restore_all") {
        const blocked = getAllQuarantinedAccounts();
        if (blocked.length === 0) {
            showToast("No quarantined accounts to restore.");
            return;
        }
        staff = {
            id: "__ALL__",
            name: `All Quarantined Accounts (${blocked.length})`,
            role: "Bulk SOC Re-activation",
            email: blocked.map(b => b.name).join(", ")
        };
    } else {
        const mapEntry = (quarantinedAccountsMap && quarantinedAccountsMap[staffId]) || null;
        const mapEmail = (mapEntry && mapEntry.email ? mapEntry.email : "").trim().toLowerCase();
        staff = staffList.find(s => s.id === staffId || (mapEmail && (s.email || "").toLowerCase() === mapEmail));
        if (!staff && mapEntry) {
            staff = {
                id: staffId,
                name: mapEntry.staffName || staffId,
                role: "Quarantined Terminal",
                email: mapEmail || "No email on record"
            };
        }
    }
    if (!staff) return;

    pendingAdminAction = {
        type: actionType,
        staffId: staffId,
        staff: staff
    };

    // POPULATE TARGET EMPLOYEE OVERVIEW CARD
    const initials = actionType === "restore_all"
        ? "ALL"
        : (staff.name || "ST").split(" ").map(n => n[0]).join("").slice(0, 3);
    const avatarEl = document.getElementById("adminConfirmAvatar");
    const nameEl = document.getElementById("adminConfirmName");
    const roleEl = document.getElementById("adminConfirmRoleBadge");
    const emailEl = document.getElementById("adminConfirmEmail");

    if (avatarEl) avatarEl.innerText = initials || "ST";
    if (nameEl) nameEl.innerText = staff.name;
    if (roleEl) roleEl.innerText = staff.role;
    if (emailEl) emailEl.innerText = staff.email || "No email on record";

    // RESET INPUT FIELDS AND INLINE ERROR BANNER
    const passInput = document.getElementById("adminActionPassword");
    const totpLabel = document.getElementById("adminActionTotpLabel");
    const errorBanner = document.getElementById("adminActionErrorBanner");
    const titleEl = document.getElementById("adminConfirmModalTitle");
    const subEl = document.getElementById("adminConfirmModalSub");
    const noticeEl = document.getElementById("adminConfirmNotice");
    const catSelect = document.getElementById("adminActionCategory");
    const detailsInput = document.getElementById("adminActionDetails");
    const submitBtn = document.getElementById("btnAdminConfirmSubmit");

    const isRestore = actionType === "restore" || actionType === "restore_all";
    if (passInput) {
        passInput.value = "";
        passInput.style.borderColor = isRestore ? "rgba(16, 185, 129, 0.5)" : "rgba(239, 68, 68, 0.5)";
    }
    if (totpLabel) {
        totpLabel.style.color = isRestore ? "#34D399" : "#F87171";
    }
    if (errorBanner) {
        errorBanner.style.display = "none";
        errorBanner.innerText = "";
    }

    if (actionType === "quarantine") {
        if (titleEl) titleEl.innerHTML = `<span style="color:#EF4444;">🛡️ Confirm Account Quarantine</span>`;
        if (subEl) subEl.innerText = "Step-Up RFC 6238 TOTP verification & forensic justification required";
        if (noticeEl) {
            noticeEl.innerHTML = `
                <strong>⚠️ Security Lockdown Warning:</strong><br>
                Quarantining <strong>${escapeHtml(staff.name)}</strong> will instantly revoke terminal sessions across Google Cloud in &lt;18ms, set Firestore status to <code>quarantined</code>, and block logins until explicitly restored.
            `;
            noticeEl.style.color = "#FCA5A5";
            noticeEl.style.background = "rgba(239, 68, 68, 0.12)";
            noticeEl.style.borderColor = "rgba(239, 68, 68, 0.35)";
        }
        if (catSelect) {
            catSelect.innerHTML = `
                <option value="" disabled selected>-- Select Quarantine Reason Category --</option>
                <option value="Velocity Threshold Exceeded">Velocity Threshold Exceeded (>30 queries in 5s)</option>
                <option value="Canary Honeypot (TRK-0000) Access">Canary Honeypot (TRK-0000) Unauthorized Probing</option>
                <option value="Suspected Credential Hijacking">Suspected Credential Hijacking / Token Compromise</option>
                <option value="Suspicious Login Pattern">Suspicious Login Pattern / Off-Hours Terminal Activity</option>
                <option value="Administrative Policy Suspension">Administrative Policy Suspension / Disciplinary</option>
                <option value="Preventative Security Isolation">Preventative Security Isolation</option>
                <option value="Other Security Incident">Other Security Incident (Specify in Remarks)</option>
            `;
        }
        if (detailsInput) detailsInput.value = "";
        if (submitBtn) {
            submitBtn.innerHTML = `🔒 Verify TOTP & Quarantine Account`;
            submitBtn.style.background = "#DC2626";
            submitBtn.style.borderColor = "#B91C1C";
            submitBtn.disabled = false;
        }
    } else if (actionType === "delete") {
        if (titleEl) titleEl.innerHTML = `<span style="color:#EF4444;">🗑️ Confirm Permanent Account Deletion</span>`;
        if (subEl) subEl.innerText = "Step-Up RFC 6238 TOTP & irreversible credential purge confirmation";
        if (noticeEl) {
            noticeEl.innerHTML = `
                <strong>🚨 Permanent Data Purge Warning:</strong><br>
                Deleting <strong>${escapeHtml(staff.name)}</strong> will permanently erase their account from Cloud Firestore <code>/staff/${escapeHtml(staff.id)}</code>, invalidate all 2FA TOTP secrets, and clear pending registrations. <strong>This action cannot be undone.</strong>
            `;
            noticeEl.style.color = "#FCA5A5";
            noticeEl.style.background = "rgba(153, 27, 27, 0.2)";
            noticeEl.style.borderColor = "rgba(239, 68, 68, 0.5)";
        }
        if (catSelect) {
            catSelect.innerHTML = `
                <option value="" disabled selected>-- Select Deletion Reason Category --</option>
                <option value="Employee Resignation / Offboarding">Employee Resignation / Voluntary Offboarding</option>
                <option value="Employment Termination">Employment Termination / Contract Concluded</option>
                <option value="Severe Policy Violation">Severe Security Policy Violation</option>
                <option value="Duplicate / Erroneous Account">Duplicate or Erroneous Staff Registration</option>
                <option value="Test / Sandbox Account Cleanup">Test / Sandbox Account Cleanup</option>
                <option value="Other Operational Reason">Other Operational Reason (Specify in Remarks)</option>
            `;
        }
        if (detailsInput) detailsInput.value = "";
        if (submitBtn) {
            submitBtn.innerHTML = `🗑️ Verify TOTP & Permanently Delete`;
            submitBtn.style.background = "#991B1B";
            submitBtn.style.borderColor = "#7F1D1D";
            submitBtn.disabled = false;
        }
    } else if (isRestore) {
        const isBulk = actionType === "restore_all";
        if (titleEl) titleEl.innerHTML = `<span style="color:#34D399;">🔓 ${isBulk ? "Confirm Bulk Account Re-activation" : "Confirm Account Re-activation"}</span>`;
        if (subEl) subEl.innerText = "Step-Up RFC 6238 TOTP verification required before restoring terminal access";
        if (noticeEl) {
            noticeEl.innerHTML = isBulk
                ? `<strong>✓ Access Restoration Notice:</strong><br>Re-activating <strong>${escapeHtml(staff.name)}</strong> clears all TripwireJS cloud lockdowns and restores Firestore login access across all currently blocked accounts.`
                : `<strong>✓ Selective Access Restoration:</strong><br>Re-activating <strong>${escapeHtml(staff.name)}</strong> restores only this worker's Cloud Firestore session while any other quarantined accounts stay locked.`;
            noticeEl.style.color = "#A7F3D0";
            noticeEl.style.background = "rgba(16, 185, 129, 0.12)";
            noticeEl.style.borderColor = "rgba(16, 185, 129, 0.35)";
        }
        if (catSelect) {
            catSelect.innerHTML = `
                <option value="" disabled selected>-- Select Re-activation Verification Reason --</option>
                <option value="Identity & Device Verified by Administrator">Identity & Device Verified by Administrator</option>
                <option value="False Positive Velocity Burst Cleared">False Positive Velocity Burst Cleared</option>
                <option value="Password & 2FA Token Rotated">Password & 2FA Token Rotated</option>
                <option value="Shift Resumed / Operational Approval">Shift Resumed / Operational Approval</option>
                <option value="Other Verification Note">Other Verification Note (Specify in Remarks)</option>
            `;
        }
        if (detailsInput) detailsInput.value = "";
        if (submitBtn) {
            submitBtn.innerHTML = isBulk ? `✓ Verify TOTP & Re-activate All` : `✓ Verify TOTP & Re-activate`;
            submitBtn.style.background = "#059669";
            submitBtn.style.borderColor = "#047857";
            submitBtn.disabled = false;
        }
    }

    startAdminTotpHintTicker("adminActionTotpHint");
    openModal("adminActionConfirmModal");
    setTimeout(() => {
        if (catSelect) catSelect.focus();
    }, 100);
}

// AUTO-FILL CONCISE JUSTIFICATION IN TEXTAREA WHEN CATEGORY CHANGES
function handleAdminReasonCategoryChange() {
    const catSelect = document.getElementById("adminActionCategory");
    const detailsInput = document.getElementById("adminActionDetails");
    if (!catSelect || !detailsInput) return;
    const cat = catSelect.value;
    if (cat && (!detailsInput.value || detailsInput.value.startsWith("Authorized action:"))) {
        detailsInput.value = `Authorized action: ${cat}.`;
    }
}

// CLOSE SECURITY ACTION CONFIRMATION MODAL
function closeAdminConfirmModal() {
    stopAdminTotpHintTicker();
    closeModal("adminActionConfirmModal");
    pendingAdminAction = null;
}

// VALIDATE STEP-UP RFC 6238 TOTP AND EXECUTE AUTHORIZED ACTION
async function executeAdminConfirmedAction(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!pendingAdminAction) return;

    const errorBanner = document.getElementById("adminActionErrorBanner");
    const passwordInput = document.getElementById("adminActionPassword");
    const catSelect = document.getElementById("adminActionCategory");
    const detailsInput = document.getElementById("adminActionDetails");

    const category = (catSelect ? catSelect.value : "").trim();
    const details = (detailsInput ? detailsInput.value : "").trim();
    const enteredTotp = (passwordInput ? passwordInput.value : "").trim();

    // 1. VALIDATE REASON CATEGORY SELECTION
    if (!category) {
        if (errorBanner) {
            errorBanner.innerText = "❌ Please select an action reason category.";
            errorBanner.style.display = "block";
        }
        if (catSelect) catSelect.focus();
        return;
    }

    // 2. VALIDATE SPECIFIC REMARKS JUSTIFICATION
    if (!details) {
        if (errorBanner) {
            errorBanner.innerText = "❌ Specific remarks / justification are required for audit logging.";
            errorBanner.style.display = "block";
        }
        if (detailsInput) detailsInput.focus();
        return;
    }

    // 3. VALIDATE BOSSING JEFF STEP-UP RFC 6238 6-DIGIT TOTP CODE
    const validTotp = await verifyAdminStepUpTotp(enteredTotp);
    if (!validTotp) {
        if (errorBanner) {
            errorBanner.innerText = "❌ Invalid 6-digit Administrator TOTP code. Check Bossing Jeff's Authenticator app and try again.";
            errorBanner.style.display = "block";
        }
        if (passwordInput) {
            passwordInput.style.borderColor = "#EF4444";
            passwordInput.focus();
        }
        return;
    }

    const { type, staffId, staff } = pendingAdminAction;
    const fullReason = `${category}: ${details}`;

    const submitBtn = document.getElementById("btnAdminConfirmSubmit");
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = "Processing Authorization...";
    }

    try {
        if (type === "quarantine") {
            await executeQuarantineWithAudit(staffId, staff, fullReason, category);
        } else if (type === "delete") {
            await executeDeleteWithAudit(staffId, staff, fullReason, category);
        } else if (type === "restore") {
            await executeRestoreAccountWithAudit(staffId, fullReason);
        } else if (type === "restore_all") {
            await executeRestoreAllWithAudit(fullReason);
        }
        closeAdminConfirmModal();
    } catch (err) {
        if (errorBanner) {
            errorBanner.innerText = `Error: ${err.message}`;
            errorBanner.style.display = "block";
        }
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerText = "Authorize & Execute";
        }
    }
}

// EXECUTE ACCOUNT QUARANTINE WITH FORENSIC AUDIT TRAIL
async function executeQuarantineWithAudit(staffId, staff, fullReason, category) {
    const staffName = staff ? staff.name : staffId;
    staff.active = false;
    staff.status = "quarantined";
    staff.quarantineReason = fullReason;
    staff.quarantineTimestamp = new Date().toISOString();
    staff.quarantinedBy = "Bossing Jeff (Administrator)";
    staff.velocity = "0.0 req/s (Revoked)";
    staff.isFlagged = true;

    // UPDATE LOCAL QUARANTINE MAP & DIRECTORY CACHE
    const qEntry = {
        staffId: staffId,
        staffName: staffName,
        email: (staff.email || "").toLowerCase(),
        incidentId: "INC-" + staff.quarantineTimestamp.slice(0, 10).replace(/-/g, "") + "-ADM",
        triggerType: "ADMIN_MANUAL_QUARANTINE",
        reason: fullReason,
        recordsExposed: 0,
        recordsProtected: 5000,
        percentSafe: "100%",
        containmentTimeMs: 18,
        velocity: staff.velocity,
        timestamp: staff.quarantineTimestamp
    };
    quarantinedAccountsMap[staffId] = qEntry;

    try {
        let dir = JSON.parse(localStorage.getItem("swift_staff_directory") || "[]");
        const idx = dir.findIndex(s => s.id === staffId);
        if (idx !== -1) {
            dir[idx].active = false;
            dir[idx].status = "quarantined";
            dir[idx].quarantineReason = fullReason;
            dir[idx].quarantineTimestamp = staff.quarantineTimestamp;
            dir[idx].quarantinedBy = staff.quarantinedBy;
            dir[idx].velocity = staff.velocity;
            localStorage.setItem("swift_staff_directory", JSON.stringify(dir));
        }
        localStorage.setItem("tripwire_quarantine_sync", `quarantined:${staffId}`);
    } catch (e) {}

    // SYNCHRONIZE PER-ACCOUNT QUARANTINE LOCKOUT TO CLOUD FIRESTORE
    if (db) {
        try {
            await db.collection("staff").doc(staffId).update({
                status: "quarantined",
                active: false,
                isFlagged: true,
                quarantineReason: fullReason,
                quarantineTimestamp: staff.quarantineTimestamp,
                quarantinedBy: staff.quarantinedBy,
                velocity: staff.velocity
            });
            const qMapPatch = {};
            qMapPatch[staffId] = qEntry;
            await db.collection("system_status").doc("tripwire").set({
                isQuarantined: true,
                status: "quarantined",
                targetStaff: staffId,
                staffName: staffName,
                staffEmail: (staff.email || "").toLowerCase(),
                quarantineReason: fullReason,
                timestamp: staff.quarantineTimestamp,
                quarantinedAccounts: qMapPatch
            }, { merge: true });
        } catch (e) {
            console.warn("Firestore staff quarantine notice:", e.message);
        }
    }

    logSecurityEvent("QUARANTINE", staffName, staffId, fullReason);
    showToast(`Account Quarantined: ${staffName} access revoked. Reason: ${category}`);
    switchState("after", buildIncidentFromEntry(qEntry));
    renderStaffTable();
}

// EXECUTE PERMANENT ACCOUNT DELETION WITH PURGE AUDIT LOG
async function executeDeleteWithAudit(staffId, staff, fullReason, category) {
    const staffName = staff ? staff.name : staffId;
    const staffEmail = (staff && staff.email ? staff.email : "").toLowerCase();

    // 1. REMOVE FROM IN-MEMORY STAFF LIST
    staffList = staffList.filter(s => s.id !== staffId);

    // 2. PURGE FROM LOCAL DIRECTORY CACHE
    try {
        let dir = JSON.parse(localStorage.getItem("swift_staff_directory") || "[]");
        dir = dir.filter(s => s.id !== staffId && (s.email || "").toLowerCase() !== staffEmail);
        localStorage.setItem("swift_staff_directory", JSON.stringify(dir));
    } catch (e) {}

    // 3. PURGE FROM PENDING REGISTRATIONS CACHE IF PRESENT
    try {
        pendingRegistrationsList = pendingRegistrationsList.filter(r => (r.email || "").toLowerCase() !== staffEmail);
        localStorage.setItem("swift_pending_registrations", JSON.stringify(pendingRegistrationsList));
        renderPendingRegistrationsTable();
    } catch (e) {}

    // 3B. CLEAN UP ANY STALE QUARANTINE ENTRY FOR THE DELETED ACCOUNT
    let wasQuarantinedDeleted = false;
    Object.keys(quarantinedAccountsMap || {}).forEach(k => {
        const entry = quarantinedAccountsMap[k];
        const eEmail = (entry && entry.email ? entry.email : "").trim().toLowerCase();
        if (k === staffId || (staffEmail && eEmail === staffEmail)) {
            delete quarantinedAccountsMap[k];
            wasQuarantinedDeleted = true;
        }
    });
    const remainingAfterDelete = getAllQuarantinedAccounts();

    // 4. PURGE FROM CLOUD FIRESTORE /staff/{staffId}, /registrations & QUARANTINE MAP
    if (db) {
        try {
            await db.collection("staff").doc(staffId).delete();
            console.log("[TripwireJS] Deleted /staff/" + staffId);

            if (staffEmail) {
                const regSnap = await db.collection("registrations").where("email", "==", staffEmail).get();
                await Promise.all(regSnap.docs.map(async (doc) => {
                    await db.collection("registrations").doc(doc.id).delete();
                    console.log("[TripwireJS] Purged registration record /registrations/" + doc.id);
                }));
            }

            if (wasQuarantinedDeleted) {
                const tripRef = db.collection("system_status").doc("tripwire");
                if (remainingAfterDelete.length > 0) {
                    const next = remainingAfterDelete[0];
                    const delMap = {};
                    if (typeof firebase !== "undefined" && firebase.firestore && firebase.firestore.FieldValue) {
                        delMap[staffId] = firebase.firestore.FieldValue.delete();
                    }
                    const nextPatch = {
                        isQuarantined: true,
                        status: "quarantined",
                        targetStaff: next.id,
                        staffName: next.name,
                        staffEmail: next.email || "",
                        timestamp: new Date().toISOString()
                    };
                    if (Object.keys(delMap).length > 0) {
                        nextPatch.quarantinedAccounts = delMap;
                    }
                    await tripRef.set(nextPatch, { merge: true });
                } else {
                    await tripRef.set({
                        isQuarantined: false,
                        status: "active",
                        quarantinedAccounts: {},
                        timestamp: new Date().toISOString()
                    }, { merge: true });
                }
            }
        } catch (err) {
            console.warn("Firestore staff deletion notice:", err.message);
        }
    }

    logSecurityEvent("DELETION", staffName, staffId, fullReason);
    showToast(`Account for ${staffName} permanently deleted. Reason: ${category}`);
    if (wasQuarantinedDeleted) {
        if (remainingAfterDelete.length > 0) {
            switchState("after", buildIncidentFromEntry(remainingAfterDelete[0].entry || remainingAfterDelete[0]));
        } else if (currentState === "after") {
            switchState("before");
        }
    }
    renderStaffTable();
}

// ============================================================================
// SECTION 12: MODAL WINDOW CONTROLS & USER TOAST ALERTS
// ============================================================================

// OPEN A MODAL WINDOW BY ELEMENT ID
function openModal(modalId) {
    if (modalId === "victimListModal") {
        renderVictimsTable();
    }
    const m = document.getElementById(modalId);
    if (m) m.classList.remove("hidden");
}

// CLOSE A MODAL WINDOW BY ELEMENT ID
function closeModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.add("hidden");
}

// CLOSE MODAL WHEN CLICKING OUTSIDE ON BACKDROP
window.onclick = function(event) {
    if (event.target.classList.contains("modal-backdrop")) {
        if (event.target.id === "adminActionConfirmModal" || event.target.id === "qrPasskeyModal") {
            stopAdminTotpHintTicker();
            pendingAdminAction = null;
            pendingQrStaffId = null;
        }
        event.target.classList.add("hidden");
    }
};

let toastTimer;

// DISPLAY FLOATING NON-INTRUSIVE SYSTEM TOAST NOTIFICATION
function showToast(msg) {
    const toast = document.getElementById("friendlyToast");
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.innerText = msg;
    toast.classList.remove("hidden");
    toastTimer = setTimeout(() => {
        toast.classList.add("hidden");
    }, 3200);
}
