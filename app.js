// English Premier League 2026/2027 Dashboard Logic
document.addEventListener("DOMContentLoaded", () => {
    // Check if PL_DATA is loaded
    if (typeof PL_DATA === 'undefined') {
        console.error("PL_DATA is not defined. Make sure data.js is loaded first.");
        return;
    }

    // --- State Management ---
    let activeTeamId = 1; // Default to Arsenal (ID 1)
    let activePositionFilter = 'all';
    let teamSearchQuery = "";
    let playerSearchQuery = "";
    let selectedPlayers = []; // Maximum 2 players
    let currentTheme = localStorage.getItem("theme") || "dark";

    // --- DOM Elements ---
    const root = document.documentElement;
    const teamListEl = document.getElementById("teamList");
    const teamSearchInput = document.getElementById("teamSearchInput");
    const playerSearchInput = document.getElementById("playerSearchInput");
    const positionFilters = document.getElementById("positionFilters");
    const rosterGridEl = document.getElementById("rosterGrid");
    
    // Hero Elements
    const clubBadge = document.getElementById("clubBadge");
    const clubName = document.getElementById("clubName");
    const clubNickname = document.getElementById("clubNickname");
    const clubFounded = document.getElementById("clubFounded");
    const clubManager = document.getElementById("clubManager");
    const clubStadium = document.getElementById("clubStadium");
    const clubCapacity = document.getElementById("clubCapacity");
    const heroBanner = document.getElementById("heroBanner");

    // Theme Toggle
    const themeToggleBtn = document.getElementById("themeToggleBtn");
    
    // Mobile Elements
    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    // Comparison Elements
    const compareBanner = document.getElementById("compareBanner");
    const compareTriggerBtn = document.getElementById("compareTriggerBtn");
    const compareModal = document.getElementById("compareModal");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const compareHeaderLeft = document.getElementById("compareHeaderLeft");
    const compareHeaderRight = document.getElementById("compareHeaderRight");
    const compareStatsMatrix = document.getElementById("compareStatsMatrix");

    // --- Helper Colors/HEX Conversion ---
    function hexToRgb(hex) {
        // Expand shorthand form (e.g. "03F") to full form (e.g. "0033FF")
        const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
        hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
        
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 255, g: 255, b: 255 };
    }

    // --- Set Active Theme ---
    function applyTheme(theme) {
        document.body.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
        const icon = themeToggleBtn.querySelector("i");
        if (theme === "light") {
            icon.className = "fa-solid fa-sun";
            themeToggleBtn.style.color = "#FF8C00";
        } else {
            icon.className = "fa-solid fa-moon";
            themeToggleBtn.style.color = "#ffffff";
        }
    }

    applyTheme(currentTheme);

    themeToggleBtn.addEventListener("click", () => {
        currentTheme = currentTheme === "dark" ? "light" : "dark";
        applyTheme(currentTheme);
    });

    // Mobile Sidebar Toggle
    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        const icon = menuToggle.querySelector("i");
        if (sidebar.classList.contains("open")) {
            icon.className = "fa-solid fa-xmark";
        } else {
            icon.className = "fa-solid fa-bars";
        }
    });

    // Close mobile sidebar on clicking outside
    document.addEventListener("click", (e) => {
        if (window.innerWidth <= 1024) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target) && sidebar.classList.contains("open")) {
                sidebar.classList.remove("open");
                menuToggle.querySelector("i").className = "fa-solid fa-bars";
            }
        }
    });

    // --- Render Team List ---
    function renderTeamList() {
        teamListEl.innerHTML = "";
        const filteredTeams = PL_DATA.teams.filter(t => 
            t.name.toLowerCase().includes(teamSearchQuery.toLowerCase()) || 
            t.thai_name.toLowerCase().includes(teamSearchQuery.toLowerCase())
        );

        if (filteredTeams.length === 0) {
            teamListEl.innerHTML = `<div style="padding: 16px; font-size: 0.85rem; color: var(--text-muted); text-align: center;">ไม่พบข้อมูลสโมสร</div>`;
            return;
        }

        filteredTeams.forEach(team => {
            const teamItem = document.createElement("div");
            teamItem.className = `team-item ${team.id === activeTeamId ? "active" : ""}`;
            teamItem.innerHTML = `
                <img class="team-badge-small" src="${team.badge_url}" alt="${team.name}" onerror="this.src='https://resources.premierleague.com/premierleague/badges/t_default.png'">
                <div class="team-names">
                    <span class="team-en-name">${team.name}</span>
                    <span class="team-th-name">${team.thai_name}</span>
                </div>
            `;

            teamItem.addEventListener("click", () => {
                // Change Active Team
                activeTeamId = team.id;
                document.querySelectorAll(".team-item").forEach(el => el.classList.remove("active"));
                teamItem.classList.add("active");
                
                // Reset player search and position filter
                playerSearchInput.value = "";
                playerSearchQuery = "";
                activePositionFilter = "all";
                document.querySelectorAll(".tab-btn").forEach(el => el.classList.remove("active"));
                document.querySelector("[data-position='all']").classList.add("active");

                // Update details
                setActiveTeam(team);

                // Close mobile sidebar if open
                if (sidebar.classList.contains("open")) {
                    sidebar.classList.remove("open");
                    menuToggle.querySelector("i").className = "fa-solid fa-bars";
                }
            });

            teamListEl.appendChild(teamItem);
        });
    }

    teamSearchInput.addEventListener("input", (e) => {
        teamSearchQuery = e.target.value;
        renderTeamList();
    });

    // --- Set Active Team Detail ---
    function setActiveTeam(team) {
        // Update Info details in DOM
        clubBadge.src = team.badge_url;
        clubBadge.alt = team.name;
        clubName.textContent = team.thai_name;
        clubNickname.textContent = team.nickname;
        clubFounded.innerHTML = `<i class="fa-solid fa-calendar-days"></i> ก่อตั้ง: ${team.founded}`;
        clubManager.textContent = team.manager;
        clubStadium.textContent = team.stadium;
        clubCapacity.textContent = team.capacity.toLocaleString() + " ที่นั่ง";
        
        const clubManagerImg = document.getElementById("clubManagerImg");
        const clubStadiumImg = document.getElementById("clubStadiumImg");
        clubManagerImg.src = team.manager_image_url || 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png';
        clubStadiumImg.src = team.stadium_image_url || 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/No_image_available.svg/600px-No_image_available.svg.png';

        // Update Theme Accent Color Variables
        const rgb = hexToRgb(team.primary_color);
        root.style.setProperty("--team-color", team.primary_color);
        root.style.setProperty("--team-color-rgb", `${rgb.r}, ${rgb.g}, ${rgb.b}`);
        root.style.setProperty("--team-color-secondary", team.secondary_color);

        // Render Roster
        renderRoster();
    }

    // --- Render Roster (Players) ---
    function renderRoster() {
        rosterGridEl.innerHTML = "";
        
        // Filter players for selected team
        let filteredPlayers = PL_DATA.players.filter(p => p.team_id === activeTeamId);
        
        // Filter by position
        if (activePositionFilter !== 'all') {
            filteredPlayers = filteredPlayers.filter(p => p.position_id === parseInt(activePositionFilter));
        }

        // Filter by search query
        if (playerSearchQuery.trim() !== "") {
            filteredPlayers = filteredPlayers.filter(p => 
                p.first_name.toLowerCase().includes(playerSearchQuery.toLowerCase()) ||
                p.second_name.toLowerCase().includes(playerSearchQuery.toLowerCase()) ||
                p.web_name.toLowerCase().includes(playerSearchQuery.toLowerCase())
            );
        }

        if (filteredPlayers.length === 0) {
            rosterGridEl.innerHTML = `
                <div style="grid-column: 1 / -1; padding: 48px; text-align: center; color: var(--text-secondary);">
                    <i class="fa-solid fa-circle-info" style="font-size: 2.5rem; margin-bottom: 16px; color: var(--text-muted);"></i>
                    <p style="font-size: 1rem;">ไม่พบรายชื่อนักเตะตามที่คุณค้นหา</p>
                </div>
            `;
            return;
        }

        // Sort by position first (GK, DEF, MID, FWD), then by total points descending
        filteredPlayers.sort((a, b) => {
            if (a.position_id !== b.position_id) {
                return a.position_id - b.position_id;
            }
            return b.points - a.points;
        });

        filteredPlayers.forEach(player => {
            const card = document.createElement("div");
            card.className = "player-card";
            
            // Check if player is already selected for comparison
            const isChecked = selectedPlayers.some(p => p.id === player.id);
            
            // Render photo or placeholder initials
            let photoHTML = "";
            if (player.photo_url) {
                // We use standard onerror fallback in case the CDN image isn't loaded
                const initials = (player.first_name[0] || "") + (player.second_name[0] || "");
                photoHTML = `
                    <img class="player-photo" src="${player.photo_url}" alt="${player.web_name}" 
                         onload="this.style.opacity = 1" style="opacity: 0; transition: opacity 0.3s;"
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <div class="player-avatar-placeholder" style="display: none;">${initials}</div>
                `;
            }

            card.innerHTML = `
                <div class="player-card-header">
                    <span class="position-badge">${player.position_name}</span>
                    <span class="player-number">#${player.id % 99 + 1}</span>
                </div>
                <div class="player-img-container">
                    ${photoHTML}
                </div>
                <div class="player-info">
                    <h3 class="player-fullname" title="${player.first_name} ${player.second_name}">${player.web_name}</h3>
                    <div class="player-fpl-stats">
                        <span class="player-price">${player.price}</span>
                        <span class="player-points">แต้ม: <span>${player.points}</span></span>
                    </div>
                </div>
                <!-- Compare Action Checkbox -->
                <div class="compare-checkbox ${isChecked ? "checked" : ""}" data-player-id="${player.id}">
                    <i class="fa-solid fa-check"></i>
                </div>
            `;

            // Toggle compare state on clicking card/checkbox
            card.addEventListener("click", (e) => {
                // If user clicks directly on compare checkbox or anywhere on card
                const checkbox = card.querySelector(".compare-checkbox");
                toggleComparePlayer(player, checkbox);
            });

            rosterGridEl.appendChild(card);
        });
    }

    // --- Handle Position Tabs Click ---
    positionFilters.addEventListener("click", (e) => {
        const btn = e.target.closest(".tab-btn");
        if (!btn) return;
        
        document.querySelectorAll(".tab-btn").forEach(el => el.classList.remove("active"));
        btn.classList.add("active");
        
        activePositionFilter = btn.dataset.position;
        renderRoster();
    });

    // --- Handle Player Search input ---
    playerSearchInput.addEventListener("input", (e) => {
        playerSearchQuery = e.target.value;
        renderRoster();
    });

    // --- Player Comparison Logic ---
    function toggleComparePlayer(player, checkboxEl) {
        const index = selectedPlayers.findIndex(p => p.id === player.id);
        
        if (index > -1) {
            // Already selected, remove it
            selectedPlayers.splice(index, 1);
            checkboxEl.classList.remove("checked");
        } else {
            // Add to selection if limit of 2 is not exceeded
            if (selectedPlayers.length >= 2) {
                alert("คุณสามารถเปรียบเทียบผู้เล่นได้สูงสุด 2 คนเท่านั้น");
                return;
            }
            selectedPlayers.push(player);
            checkboxEl.classList.add("checked");
        }

        updateCompareBanner();
    }

    function updateCompareBanner() {
        if (selectedPlayers.length > 0) {
            compareBanner.classList.add("show");
            
            // Slot 1
            const slot0 = document.getElementById("slot-0");
            if (selectedPlayers[0]) {
                const team = PL_DATA.teams.find(t => t.id === selectedPlayers[0].team_id);
                slot0.innerHTML = `
                    <span>${selectedPlayers[0].web_name} (${team ? team.short_name : ''})</span>
                    <i class="fa-solid fa-xmark compare-slot-remove" data-index="0"></i>
                `;
                slot0.classList.add("compare-slot-active");
            } else {
                slot0.innerHTML = "ว่าง";
                slot0.classList.remove("compare-slot-active");
            }

            // Slot 2
            const slot1 = document.getElementById("slot-1");
            if (selectedPlayers[1]) {
                const team = PL_DATA.teams.find(t => t.id === selectedPlayers[1].team_id);
                slot1.innerHTML = `
                    <span>${selectedPlayers[1].web_name} (${team ? team.short_name : ''})</span>
                    <i class="fa-solid fa-xmark compare-slot-remove" data-index="1"></i>
                `;
                slot1.classList.add("compare-slot-active");
            } else {
                slot1.innerHTML = "ว่าง";
                slot1.classList.remove("compare-slot-active");
            }

            // Button state
            if (selectedPlayers.length === 2) {
                compareTriggerBtn.disabled = false;
                compareTriggerBtn.style.opacity = 1;
                compareTriggerBtn.style.cursor = "pointer";
            } else {
                compareTriggerBtn.disabled = true;
                compareTriggerBtn.style.opacity = 0.5;
                compareTriggerBtn.style.cursor = "not-allowed";
            }

        } else {
            compareBanner.classList.remove("show");
        }
    }

    // Remove player from slot listener
    compareBanner.addEventListener("click", (e) => {
        const removeBtn = e.target.closest(".compare-slot-remove");
        if (!removeBtn) return;
        
        const idx = parseInt(removeBtn.dataset.index);
        const removedPlayer = selectedPlayers[idx];
        selectedPlayers.splice(idx, 1);
        
        // Sync checkboxes in Roster
        renderRoster();
        updateCompareBanner();
    });

    // --- Open Compare Modal ---
    compareTriggerBtn.addEventListener("click", () => {
        if (selectedPlayers.length !== 2) return;
        
        const p1 = selectedPlayers[0];
        const p2 = selectedPlayers[1];
        
        const t1 = PL_DATA.teams.find(t => t.id === p1.team_id);
        const t2 = PL_DATA.teams.find(t => t.id === p2.team_id);

        // Populate Left Header
        compareHeaderLeft.querySelector("img").src = p1.photo_url;
        compareHeaderLeft.querySelector(".compare-player-name").textContent = p1.web_name;
        compareHeaderLeft.querySelector(".compare-player-team").innerHTML = `
            <span style="color: ${t1 ? t1.primary_color : 'inherit'}">${t1 ? t1.thai_name : ''}</span> (${p1.position_name})
        `;

        // Populate Right Header
        compareHeaderRight.querySelector("img").src = p2.photo_url;
        compareHeaderRight.querySelector(".compare-player-name").textContent = p2.web_name;
        compareHeaderRight.querySelector(".compare-player-team").innerHTML = `
            <span style="color: ${t2 ? t2.primary_color : 'inherit'}">${t2 ? t2.thai_name : ''}</span> (${p2.position_name})
        `;

        // Define Stats to Compare
        const stats = [
            { label: "ราคา FPL (ล้านปอนด์)", key: "price_raw", prefix: "£", suffix: "m" },
            { label: "คะแนนสะสมรวม (แต้ม)", key: "points", prefix: "", suffix: "" },
            { label: "เปอร์เซ็นต์การเลือก (%)", key: "selected_percent", prefix: "", suffix: "%" },
            { label: "ฟอร์มปัจจุบัน (เฉลี่ย)", key: "form", prefix: "", suffix: "" },
            { label: "ประตูที่ทำได้", key: "goals", prefix: "", suffix: "" },
            { label: "แอสซิสต์", key: "assists", prefix: "", suffix: "" },
            { label: "คลีนชีต", key: "clean_sheets", prefix: "", suffix: "" }
        ];

        compareStatsMatrix.innerHTML = "";

        stats.forEach(stat => {
            let val1 = parseFloat(p1[stat.key]) || 0;
            let val2 = parseFloat(p2[stat.key]) || 0;
            
            // Format for display
            let displayVal1 = stat.prefix + p1[stat.key] + stat.suffix;
            let displayVal2 = stat.prefix + p2[stat.key] + stat.suffix;
            
            // Calculate bars width percentage
            let total = val1 + val2;
            let percent1 = 50;
            let percent2 = 50;
            
            if (total > 0) {
                percent1 = (val1 / total) * 100;
                percent2 = (val2 / total) * 100;
            } else if (val1 === 0 && val2 === 0) {
                percent1 = 0;
                percent2 = 0;
            }

            const row = document.createElement("div");
            row.className = "stat-row-compare";
            row.innerHTML = `
                <div class="stat-val-left" style="color: ${val1 > val2 ? 'var(--pl-green)' : 'inherit'}">${displayVal1}</div>
                <div class="stat-label-compare">${stat.label}</div>
                <div class="stat-val-right" style="color: ${val2 > val1 ? 'var(--pl-green)' : 'inherit'}">${displayVal2}</div>
                <div class="stat-bar-container">
                    <div class="bar-left" style="width: ${percent1}%; background-color: ${t1 ? t1.primary_color : 'var(--pl-cyan)'};"></div>
                    <div class="bar-right" style="width: ${percent2}%; background-color: ${t2 ? t2.primary_color : 'var(--pl-pink)'};"></div>
                </div>
            `;
            compareStatsMatrix.appendChild(row);
        });

        // Show Modal
        compareModal.classList.add("show");
    });

    // Close Modal Logic
    function closeModal() {
        compareModal.classList.remove("show");
    }

    closeModalBtn.addEventListener("click", closeModal);
    compareModal.addEventListener("click", (e) => {
        if (e.target === compareModal) closeModal();
    });

    // Escape Key to Close modal
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && compareModal.classList.contains("show")) {
            closeModal();
        }
    });

    // ==========================================================================
    // Match Simulator & Squad Battle Logic
    // ==========================================================================

    const switchRosterBtn = document.getElementById("switchRosterBtn");
    const switchSimulatorBtn = document.getElementById("switchSimulatorBtn");
    const rosterSection = document.getElementById("rosterSection");
    const heroSection = document.getElementById("heroBanner");
    const controlsSection = document.querySelector(".controls-bar");
    const simulatorSection = document.getElementById("simulatorView");

    switchRosterBtn.addEventListener("click", () => {
        switchRosterBtn.classList.add("active");
        switchSimulatorBtn.classList.remove("active");
        rosterSection.style.display = "block";
        heroSection.style.display = "flex";
        controlsSection.style.display = "flex";
        simulatorSection.style.display = "none";
    });

    switchSimulatorBtn.addEventListener("click", () => {
        switchRosterBtn.classList.remove("active");
        switchSimulatorBtn.classList.add("active");
        rosterSection.style.display = "none";
        heroSection.style.display = "none";
        controlsSection.style.display = "none";
        simulatorSection.style.display = "block";
        initSimulator();
    });

    // Simulator State
    let simTeamA = null;
    let simTeamB = null;
    let simFormationA = "4-3-3";
    let simFormationB = "4-3-3";
    let simLineupA = Array(11).fill(null);
    let simLineupB = Array(11).fill(null);
    let activeSlotTeam = null; // "A" or "B"
    let activeSlotIdx = null;
    let activeSelectPosition = "";

    const formationLayouts = {
        "4-3-3": {
            positions: ["GKP", "DEF", "DEF", "DEF", "DEF", "MID", "MID", "MID", "FWD", "FWD", "FWD"],
            coords: [
                { t: 88, l: 50 }, // GK
                { t: 68, l: 15 }, { t: 68, l: 38 }, { t: 68, l: 62 }, { t: 68, l: 85 }, // DEF
                { t: 45, l: 25 }, { t: 45, l: 50 }, { t: 45, l: 75 }, // MID
                { t: 20, l: 20 }, { t: 18, l: 50 }, { t: 20, l: 80 }  // FWD
            ]
        },
        "4-4-2": {
            positions: ["GKP", "DEF", "DEF", "DEF", "DEF", "MID", "MID", "MID", "MID", "FWD", "FWD"],
            coords: [
                { t: 88, l: 50 }, // GK
                { t: 68, l: 15 }, { t: 68, l: 38 }, { t: 68, l: 62 }, { t: 68, l: 85 }, // DEF
                { t: 45, l: 15 }, { t: 45, l: 38 }, { t: 45, l: 62 }, { t: 45, l: 85 }, // MID
                { t: 20, l: 35 }, { t: 20, l: 65 }  // FWD
            ]
        },
        "3-5-2": {
            positions: ["GKP", "DEF", "DEF", "DEF", "MID", "MID", "MID", "MID", "MID", "FWD", "FWD"],
            coords: [
                { t: 88, l: 50 }, // GK
                { t: 68, l: 25 }, { t: 68, l: 50 }, { t: 68, l: 75 }, // DEF
                { t: 45, l: 15 }, { t: 45, l: 33 }, { t: 45, l: 50 }, { t: 45, l: 67 }, { t: 45, l: 85 }, // MID
                { t: 20, l: 35 }, { t: 20, l: 65 }  // FWD
            ]
        },
        "5-3-2": {
            positions: ["GKP", "DEF", "DEF", "DEF", "DEF", "DEF", "MID", "MID", "MID", "FWD", "FWD"],
            coords: [
                { t: 88, l: 50 }, // GK
                { t: 68, l: 10 }, { t: 68, l: 30 }, { t: 68, l: 50 }, { t: 68, l: 70 }, { t: 68, l: 90 }, // DEF
                { t: 45, l: 25 }, { t: 45, l: 50 }, { t: 45, l: 75 }, // MID
                { t: 20, l: 35 }, { t: 20, l: 65 }  // FWD
            ]
        }
    };

    function initSimulator() {
        const simTeamASelect = document.getElementById("simTeamASelect");
        const simTeamBSelect = document.getElementById("simTeamBSelect");

        if (simTeamASelect.children.length === 0) {
            PL_DATA.teams.forEach(t => {
                const optA = new Option(t.name, t.id);
                const optB = new Option(t.name, t.id);
                simTeamASelect.add(optA);
                simTeamBSelect.add(optB);
            });
            
            simTeamASelect.value = 1; // Arsenal
            simTeamBSelect.value = 6; // Chelsea (Wait, Chelsea's ID is 6)
            
            simTeamASelect.addEventListener("change", (e) => {
                simTeamA = PL_DATA.teams.find(t => t.id === parseInt(e.target.value));
                resetLineup("A");
                renderTacticalPitch("A");
                updateStrengthBars();
            });
            simTeamBSelect.addEventListener("change", (e) => {
                simTeamB = PL_DATA.teams.find(t => t.id === parseInt(e.target.value));
                resetLineup("B");
                renderTacticalPitch("B");
                updateStrengthBars();
            });

            document.getElementById("simFormationASelect").addEventListener("change", (e) => {
                simFormationA = e.target.value;
                resetLineup("A");
                renderTacticalPitch("A");
                updateStrengthBars();
            });
            document.getElementById("simFormationBSelect").addEventListener("change", (e) => {
                simFormationB = e.target.value;
                resetLineup("B");
                renderTacticalPitch("B");
                updateStrengthBars();
            });

            document.getElementById("simResetBtn").addEventListener("click", () => {
                resetLineup("A");
                resetLineup("B");
                renderTacticalPitch("A");
                renderTacticalPitch("B");
                updateStrengthBars();
            });
            
            document.getElementById("simAutoFillA").addEventListener("click", () => autoFillLineup("A"));
            document.getElementById("simAutoFillB").addEventListener("click", () => autoFillLineup("B"));

            const simPlayerSearchInput = document.getElementById("simPlayerSearchInput");
            simPlayerSearchInput.addEventListener("input", (e) => {
                renderModalPlayerList(e.target.value);
            });

            document.getElementById("closeSelectModalBtn").addEventListener("click", () => {
                document.getElementById("playerSelectModal").classList.remove("show");
            });

            // --- Live Admin Panel Event Bindings ---
            const clockBtn = document.getElementById("adminClockToggle");
            clockBtn.addEventListener("click", () => {
                if (adminInterval) {
                    clearInterval(adminInterval);
                    adminInterval = null;
                    clockBtn.innerHTML = '<i class="fa-solid fa-play"></i> เริ่มเวลา';
                    logEvent(adminMinutes, '<i class="fa-solid fa-pause" style="color: #ffffff;"></i>', `<i>หยุดเวลาชั่วคราว ที่นาทีที่ ${adminMinutes}' ${String(adminSeconds).padStart(2, '0')}"</i>`);
                } else {
                    clockBtn.innerHTML = '<i class="fa-solid fa-pause"></i> หยุดเวลา';
                    logEvent(adminMinutes, '<i class="fa-solid fa-play" style="color: var(--live-green);"></i>', "<i>เริ่มเดินเวลาต่อ</i>");
                    adminInterval = setInterval(() => {
                        adminSeconds += 1;
                        if (adminSeconds >= 60) {
                            adminSeconds = 0;
                            adminMinutes += 1;
                        }
                        if (adminMinutes > 95) {
                            clearInterval(adminInterval);
                            adminInterval = null;
                            clockBtn.innerHTML = '<i class="fa-solid fa-play"></i> เริ่มเวลา';
                            logEvent(adminMinutes, '<i class="fa-solid fa-hourglass-end" style="color: #ffffff;"></i>', "จบเกมการแข่งขัน!");
                        }
                        updateAdminStatsDisplay();
                    }, 1000); // 1 real second = 1 match second (smooth feedback!)
                }
            });

            document.getElementById("adminClockAdd1").addEventListener("click", () => {
                adminMinutes = Math.min(adminMinutes + 1, 99);
                updateAdminStatsDisplay();
            });

            document.getElementById("adminClockAdd5").addEventListener("click", () => {
                adminMinutes = Math.min(adminMinutes + 5, 99);
                updateAdminStatsDisplay();
            });

            document.getElementById("adminClockReset").addEventListener("click", () => {
                if (adminInterval) {
                    clearInterval(adminInterval);
                    adminInterval = null;
                }
                adminMinutes = 0;
                adminSeconds = 0;
                document.getElementById("adminClockInput").value = 0;
                clockBtn.innerHTML = '<i class="fa-solid fa-play"></i> เริ่มเวลา';
                updateAdminStatsDisplay();
            });

            // Manual clock input sync
            document.getElementById("adminClockSyncBtn").addEventListener("click", () => {
                const clockInput = document.getElementById("adminClockInput");
                const targetMin = parseInt(clockInput.value);
                if (!isNaN(targetMin) && targetMin >= 0 && targetMin <= 99) {
                    adminMinutes = targetMin;
                    adminSeconds = 0;
                    updateAdminStatsDisplay();
                    logEvent(adminMinutes, '<i class="fa-solid fa-clock" style="color: var(--live-green);"></i>', `<i>ปรับเวลาการแข่งขันเป็นนาทีที่ ${adminMinutes}' 00"</i>`);
                }
            });

            // Score changes
            document.getElementById("adminScoreIncA").addEventListener("click", () => {
                adminScoreA++;
                updateAdminStatsDisplay();
            });
            document.getElementById("adminScoreDecA").addEventListener("click", () => {
                adminScoreA = Math.max(0, adminScoreA - 1);
                updateAdminStatsDisplay();
            });
            document.getElementById("adminScoreIncB").addEventListener("click", () => {
                adminScoreB++;
                updateAdminStatsDisplay();
            });
            document.getElementById("adminScoreDecB").addEventListener("click", () => {
                adminScoreB = Math.max(0, adminScoreB - 1);
                updateAdminStatsDisplay();
            });

            // Stats changes
            document.getElementById("adminPossSlider").addEventListener("input", (e) => {
                adminPoss = parseInt(e.target.value);
                document.getElementById("adminPossVal").textContent = `${adminPoss}%`;
                updateAdminStatsDisplay();
            });

            document.getElementById("adminShotIncA").addEventListener("click", () => {
                adminShotsA++;
                updateAdminStatsDisplay();
            });
            document.getElementById("adminShotIncB").addEventListener("click", () => {
                adminShotsB++;
                updateAdminStatsDisplay();
            });
            document.getElementById("adminSaveIncA").addEventListener("click", () => {
                adminSavesA++;
                updateAdminStatsDisplay();
            });
            document.getElementById("adminSaveIncB").addEventListener("click", () => {
                adminSavesB++;
                updateAdminStatsDisplay();
            });
            document.getElementById("adminFoulIncA").addEventListener("click", () => {
                adminFoulsA++;
                updateAdminStatsDisplay();
            });
            document.getElementById("adminFoulIncB").addEventListener("click", () => {
                adminFoulsB++;
                updateAdminStatsDisplay();
            });

            // Yellow Cards H+/A+
            document.getElementById("adminYellowIncA").addEventListener("click", () => {
                adminYellowA++;
                updateAdminStatsDisplay();
                const secStr = String(adminSeconds).padStart(2, '0');
                logEvent(`${adminMinutes}' ${secStr}"`, '<i class="fa-solid fa-square" style="color: #facc15;"></i>', `<b>ใบเหลือง:</b> สำหรับทีมเหย้า (${simTeamA.name})`);
            });
            document.getElementById("adminYellowIncB").addEventListener("click", () => {
                adminYellowB++;
                updateAdminStatsDisplay();
                const secStr = String(adminSeconds).padStart(2, '0');
                logEvent(`${adminMinutes}' ${secStr}"`, '<i class="fa-solid fa-square" style="color: #facc15;"></i>', `<b>ใบเหลือง:</b> สำหรับทีมเยือน (${simTeamB.name})`);
            });

            // Red Cards H+/A+
            document.getElementById("adminRedIncA").addEventListener("click", () => {
                adminRedA++;
                updateAdminStatsDisplay();
                const secStr = String(adminSeconds).padStart(2, '0');
                logEvent(`${adminMinutes}' ${secStr}"`, '<i class="fa-solid fa-square" style="color: #ef4444;"></i>', `<b>ใบแดง!</b> สำหรับทีมเหย้า (${simTeamA.name})`);
            });
            document.getElementById("adminRedIncB").addEventListener("click", () => {
                adminRedB++;
                updateAdminStatsDisplay();
                const secStr = String(adminSeconds).padStart(2, '0');
                logEvent(`${adminMinutes}' ${secStr}"`, '<i class="fa-solid fa-square" style="color: #ef4444;"></i>', `<b>ใบแดง!</b> สำหรับทีมเยือน (${simTeamB.name})`);
            });

            // Goal Modals Triggers
            document.getElementById("adminQuickGoalA").addEventListener("click", () => openGoalModal("A"));
            document.getElementById("adminQuickGoalB").addEventListener("click", () => openGoalModal("B"));

            // Commentary Send
            const sendCommentary = () => {
                const input = document.getElementById("adminCommentaryInput");
                const val = input.value.trim();
                if (!val) return;
                logEvent(adminMinutes, '<i class="fa-solid fa-bullhorn" style="color: var(--pl-green);"></i>', val);
                input.value = "";
            };
            document.getElementById("adminCommentarySend").addEventListener("click", sendCommentary);
            document.getElementById("adminCommentaryInput").addEventListener("keydown", (e) => {
                if (e.key === "Enter") sendCommentary();
            });
        }

        if (!simTeamA) {
            simTeamA = PL_DATA.teams.find(t => t.id === parseInt(simTeamASelect.value));
        }
        if (!simTeamB) {
            simTeamB = PL_DATA.teams.find(t => t.id === parseInt(simTeamBSelect.value));
        }

        renderTacticalPitch("A");
        renderTacticalPitch("B");
        updateStrengthBars();
    }

    function resetLineup(teamKey) {
        if (teamKey === "A") {
            simLineupA = Array(11).fill(null);
        } else {
            simLineupB = Array(11).fill(null);
        }
    }

    function autoFillLineup(teamKey) {
        const team = teamKey === "A" ? simTeamA : simTeamB;
        const formation = teamKey === "A" ? simFormationA : simFormationB;
        const lineup = teamKey === "A" ? simLineupA : simLineupB;
        const layout = formationLayouts[formation];

        const teamPlayers = PL_DATA.players.filter(p => p.team_id === team.id);

        const gkps = teamPlayers.filter(p => p.position_short === "GKP").sort((a,b) => b.points - a.points);
        const defs = teamPlayers.filter(p => p.position_short === "DEF").sort((a,b) => b.points - a.points);
        const mids = teamPlayers.filter(p => p.position_short === "MID").sort((a,b) => b.points - a.points);
        const fwds = teamPlayers.filter(p => p.position_short === "FWD").sort((a,b) => b.points - a.points);

        let gkUsed = 0, defUsed = 0, midUsed = 0, fwdUsed = 0;

        layout.positions.forEach((pos, idx) => {
            if (pos === "GKP" && gkps[gkUsed]) {
                lineup[idx] = gkps[gkUsed++];
            } else if (pos === "DEF" && defs[defUsed]) {
                lineup[idx] = defs[defUsed++];
            } else if (pos === "MID" && mids[midUsed]) {
                lineup[idx] = mids[midUsed++];
            } else if (pos === "FWD" && fwds[fwdUsed]) {
                lineup[idx] = fwds[fwdUsed++];
            }
        });

        renderTacticalPitch(teamKey);
        updateStrengthBars();
    }

    function renderTacticalPitch(teamKey) {
        const pitchSlots = document.getElementById(teamKey === "A" ? "pitchSlotsA" : "pitchSlotsB");
        pitchSlots.innerHTML = "";

        const formation = teamKey === "A" ? simFormationA : simFormationB;
        const lineup = teamKey === "A" ? simLineupA : simLineupB;
        const layout = formationLayouts[formation];

        layout.positions.forEach((pos, idx) => {
            const coords = layout.coords[idx];
            const player = lineup[idx];

            const slotEl = document.createElement("div");
            slotEl.className = "pitch-player-slot";
            slotEl.style.top = `${coords.t}%`;
            slotEl.style.left = `${coords.l}%`;

            const activeTeam = teamKey === "A" ? simTeamA : simTeamB;
            const teamColor = activeTeam ? activeTeam.primary_color : "#ffffff";

            let innerHTML = "";
            if (player) {
                const initials = (player.web_name[0] || "") + (player.web_name[1] || "").toUpperCase();
                const photo = player.photo_url ? `<img src="${player.photo_url}" alt="${player.web_name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">` : "";
                innerHTML = `
                    <div class="slot-circle" style="border-color: ${teamColor};">
                        ${photo}
                        <div class="slot-initials" style="display: ${player.photo_url ? 'none' : 'flex'}">${initials}</div>
                    </div>
                    <div class="slot-rating-badge">${player.points}</div>
                    <span class="slot-label">${player.web_name}</span>
                `;
            } else {
                innerHTML = `
                    <div class="slot-circle" style="border-style: dashed; border-color: rgba(255,255,255,0.3);">
                        <span class="slot-pos-badge">${pos}</span>
                    </div>
                    <span class="slot-label">เลือกผู้เล่น</span>
                `;
            }

            slotEl.innerHTML = innerHTML;

            slotEl.addEventListener("click", () => {
                openPlayerSelection(teamKey, idx, pos);
            });

            pitchSlots.appendChild(slotEl);
        });
    }

    function openPlayerSelection(teamKey, slotIdx, posShort) {
        activeSlotTeam = teamKey;
        activeSlotIdx = slotIdx;
        activeSelectPosition = posShort;
        
        document.getElementById("simPlayerSearchInput").value = "";
        
        const thaiPosName = posShort === "GKP" ? "ผู้รักษาประตู (GK)" : posShort === "DEF" ? "กองหลัง (DEF)" : posShort === "MID" ? "กองกลาง (MID)" : "กองหน้า (FWD)";
        document.getElementById("selectModalTitle").textContent = `เลือกผู้เล่นตำแหน่ง ${thaiPosName}`;

        renderModalPlayerList();
        document.getElementById("playerSelectModal").classList.add("show");
    }

    function renderModalPlayerList(searchVal = "") {
        const listEl = document.getElementById("modalPlayerList");
        listEl.innerHTML = "";

        const activeTeam = activeSlotTeam === "A" ? simTeamA : simTeamB;
        const lineup = activeSlotTeam === "A" ? simLineupA : simLineupB;

        const excludedIds = lineup.filter(p => p !== null).map(p => p.id);

        const teamPlayers = PL_DATA.players.filter(p => 
            p.team_id === activeTeam.id && 
            p.position_short === activeSelectPosition &&
            !excludedIds.includes(p.id)
        );

        const filtered = teamPlayers.filter(p => 
            p.second_name.toLowerCase().includes(searchVal.toLowerCase()) || 
            p.web_name.toLowerCase().includes(searchVal.toLowerCase())
        );

        if (filtered.length === 0) {
            listEl.innerHTML = `<div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 0.85rem;">ไม่พบรายชื่อผู้เล่นที่สามารถเลือกได้</div>`;
            return;
        }

        filtered.sort((a, b) => b.points - a.points);

        filtered.forEach(player => {
            const row = document.createElement("div");
            row.className = "select-player-row";
            
            const initials = (player.web_name[0] || "") + (player.web_name[1] || "").toUpperCase();
            const photo = player.photo_url ? `<img src="${player.photo_url}" alt="${player.web_name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">` : "";

            row.innerHTML = `
                <div class="select-player-avatar">
                    ${photo}
                    <div style="display: ${player.photo_url ? 'none' : 'flex'}">${initials}</div>
                </div>
                <div class="select-player-info">
                    <div class="select-player-name">${player.web_name}</div>
                    <div class="select-player-sub">${player.price} | FPL points: ${player.points}</div>
                </div>
                <div class="select-player-rating">${player.points}</div>
            `;

            row.addEventListener("click", () => {
                if (activeSlotTeam === "A") {
                    simLineupA[activeSlotIdx] = player;
                } else {
                    simLineupB[activeSlotIdx] = player;
                }
                renderTacticalPitch(activeSlotTeam);
                updateStrengthBars();
                document.getElementById("playerSelectModal").classList.remove("show");
            });

            listEl.appendChild(row);
        });
    }

    function updateStrengthBars() {
        const calcStrength = (lineup, posShort) => {
            let sum = 0;
            let count = 0;
            lineup.forEach(p => {
                if (p && p.position_short === posShort) {
                    sum += p.points || 0;
                    count++;
                }
            });
            return count > 0 ? (sum / count) : 10;
        };

        const gkStrA = calcStrength(simLineupA, "GKP");
        const gkStrB = calcStrength(simLineupB, "GKP");
        const defStrA = calcStrength(simLineupA, "DEF");
        const defStrB = calcStrength(simLineupB, "DEF");
        const midStrA = calcStrength(simLineupA, "MID");
        const midStrB = calcStrength(simLineupB, "MID");
        const fwdStrA = calcStrength(simLineupA, "FWD");
        const fwdStrB = calcStrength(simLineupB, "FWD");

        const setBar = (leftId, rightId, valA, valB) => {
            const total = valA + valB;
            const pctA = total > 0 ? Math.round((valA / total) * 100) : 50;
            const pctB = 100 - pctA;
            
            const elA = document.getElementById(leftId);
            const elB = document.getElementById(rightId);
            elA.style.width = `${pctA}%`;
            elA.textContent = `${pctA}% (${Math.round(valA)})`;
            elB.style.width = `${pctB}%`;
            elB.textContent = `(${Math.round(valB)}) ${pctB}%`;
        };

        setBar("gkBarA", "gkBarB", gkStrA, gkStrB);
        setBar("defBarA", "defBarB", defStrA, defStrB);
        setBar("midBarA", "midBarB", midStrA, midStrB);
        setBar("fwdBarA", "fwdBarB", fwdStrA, fwdStrB);
    }

    // Admin Timer & Scores States
    let adminInterval = null;
    let adminMinutes = 0;
    let adminSeconds = 0;
    let adminScoreA = 0;
    let adminScoreB = 0;
    let adminPoss = 50;
    let adminShotsA = 0, adminShotsB = 0;
    let adminSavesA = 0, adminSavesB = 0;
    let adminFoulsA = 0, adminFoulsB = 0;
    let adminYellowA = 0, adminYellowB = 0;
    let adminRedA = 0, adminRedB = 0;

    document.getElementById("startSimulationBtn").addEventListener("click", () => {
        const countA = simLineupA.filter(p => p !== null).length;
        const countB = simLineupB.filter(p => p !== null).length;

        if (countA < 5 || countB < 5) {
            alert("กรุณาจัดทัพผู้เล่นอย่างน้อยฝั่งละ 5 คนก่อนทำการจำลองการแข่งขัน!");
            return;
        }

        const mode = document.querySelector('input[name="simMode"]:checked').value;
        const modalContent = document.querySelector(".sim-match-content");
        const simMatchColumns = document.getElementById("simMatchColumns");
        const adminConsole = document.getElementById("matchSimAdminConsole");

        if (mode === "admin") {
            // Live Admin Mode
            modalContent.classList.add("admin-active");
            if (simMatchColumns) simMatchColumns.classList.add("admin-active");
            adminConsole.style.display = "flex";
            initLiveAdminMatch();
        } else {
            // Auto Sim Mode
            modalContent.classList.remove("admin-active");
            if (simMatchColumns) simMatchColumns.classList.remove("admin-active");
            adminConsole.style.display = "none";
            runMatchSimulation();
        }
    });

    function initLiveAdminMatch() {
        const modal = document.getElementById("matchSimModal");
        const ticker = document.getElementById("commentaryTicker");
        const postStats = document.getElementById("postMatchStats");
        const closeBtn = document.getElementById("closeMatchSimBtn");
        
        adminMinutes = 0;
        adminSeconds = 0;
        adminScoreA = 0;
        adminScoreB = 0;
        adminPoss = 50;
        adminShotsA = 0; adminShotsB = 0;
        adminSavesA = 0; adminSavesB = 0;
        adminFoulsA = 0; adminFoulsB = 0;
        adminYellowA = 0; adminYellowB = 0;
        adminRedA = 0; adminRedB = 0;
        
        if (adminInterval) {
            clearInterval(adminInterval);
            adminInterval = null;
        }

        document.getElementById("scoreLogoA").src = simTeamA.badge_url;
        document.getElementById("scoreNameA").textContent = simTeamA.name;
        document.getElementById("scoreLogoB").src = simTeamB.badge_url;
        document.getElementById("scoreNameB").textContent = simTeamB.name;
        
        document.getElementById("scoreValA").textContent = "0";
        document.getElementById("scoreValB").textContent = "0";
        document.getElementById("matchClock").textContent = "0' 00\"";

        document.getElementById("adminPossSlider").value = 50;
        document.getElementById("adminPossVal").textContent = "50%";
        document.getElementById("adminCommentaryInput").value = "";

        postStats.style.display = "block";
        updateAdminStatsDisplay();

        ticker.innerHTML = '<div class="ticker-event"><span class="event-time">0\' 00"</span><span class="event-icon"><i class="fa-solid fa-circle-play" style="color: var(--pl-green);"></i></span><span class="event-text">ยินดีต้อนรับเข้าสู่ห้องรายงานสด! เริ่มต้นการพากย์เกมของคุณได้เลย</span></div>';
        
        closeBtn.disabled = false;
        closeBtn.textContent = "จบการรายงาน / ปิด";
        closeBtn.onclick = () => {
            if (adminInterval) {
                clearInterval(adminInterval);
                adminInterval = null;
            }
            modal.classList.remove("show");
        };

        const clockBtn = document.getElementById("adminClockToggle");
        clockBtn.innerHTML = '<i class="fa-solid fa-play"></i> เริ่มเวลา';

        modal.classList.add("show");
    }

    function updateAdminStatsDisplay() {
        document.getElementById("scoreValA").textContent = adminScoreA;
        document.getElementById("scoreValB").textContent = adminScoreB;
        
        const secStr = String(adminSeconds).padStart(2, '0');
        document.getElementById("matchClock").textContent = `${adminMinutes}' ${secStr}"`;
        
        document.getElementById("statA_poss").textContent = `${adminPoss}%`;
        document.getElementById("statB_poss").textContent = `${100 - adminPoss}%`;
        
        document.getElementById("statA_shots").textContent = adminShotsA;
        document.getElementById("statB_shots").textContent = adminShotsB;
        
        document.getElementById("statA_saves").textContent = adminSavesA;
        document.getElementById("statB_saves").textContent = adminSavesB;
        
        document.getElementById("statA_fouls").textContent = adminFoulsA;
        document.getElementById("statB_fouls").textContent = adminFoulsB;
        
        document.getElementById("statA_yellow").textContent = adminYellowA;
        document.getElementById("statB_yellow").textContent = adminYellowB;
        
        document.getElementById("statA_red").textContent = adminRedA;
        document.getElementById("statB_red").textContent = adminRedB;
    }

    function runMatchSimulation() {
        const modal = document.getElementById("matchSimModal");
        const ticker = document.getElementById("commentaryTicker");
        const postStats = document.getElementById("postMatchStats");
        const closeBtn = document.getElementById("closeMatchSimBtn");
        
        ticker.innerHTML = "";
        postStats.style.display = "none";
        closeBtn.disabled = true;
        closeBtn.textContent = "กำลังจำลองการแข่งขัน...";

        document.getElementById("scoreLogoA").src = simTeamA.badge_url;
        document.getElementById("scoreNameA").textContent = simTeamA.name;
        document.getElementById("scoreLogoB").src = simTeamB.badge_url;
        document.getElementById("scoreNameB").textContent = simTeamB.name;
        
        document.getElementById("scoreValA").textContent = "0";
        document.getElementById("scoreValB").textContent = "0";
        document.getElementById("matchClock").textContent = "0'";

        modal.classList.add("show");

        const sumPoints = (lineup) => lineup.reduce((acc, p) => acc + (p ? p.points : 0), 0);
        const ratingA = sumPoints(simLineupA);
        const ratingB = sumPoints(simLineupB);

        const getPosPlayers = (lineup, posShort) => lineup.filter(p => p && p.position_short === posShort);
        const midsA = getPosPlayers(simLineupA, "MID");
        const midsB = getPosPlayers(simLineupB, "MID");
        const fwdsA = getPosPlayers(simLineupA, "FWD");
        const fwdsB = getPosPlayers(simLineupB, "FWD");
        const gkA = getPosPlayers(simLineupA, "GKP")[0];
        const gkB = getPosPlayers(simLineupB, "GKP")[0];

        let scoreA = 0;
        let scoreB = 0;
        let minutes = 0;
        
        let shotCountA = 0;
        let shotCountB = 0;
        let saveCountA = 0;
        let saveCountB = 0;
        let foulCountA = 0;
        let foulCountB = 0;

        const timer = setInterval(() => {
            minutes += 3;
            if (minutes > 90) {
                clearInterval(timer);
                postStats.style.display = "block";
                
                const totalRating = ratingA + ratingB;
                const possA = totalRating > 0 ? Math.round((ratingA / totalRating) * 100) : 50;
                document.getElementById("statA_poss").textContent = `${possA}%`;
                document.getElementById("statB_poss").textContent = `${100 - possA}%`;
                
                document.getElementById("statA_shots").textContent = shotCountA;
                document.getElementById("statB_shots").textContent = shotCountB;
                document.getElementById("statA_saves").textContent = saveCountA;
                document.getElementById("statB_saves").textContent = saveCountB;
                document.getElementById("statA_fouls").textContent = foulCountA;
                document.getElementById("statB_fouls").textContent = foulCountB;

                logEvent(90, '<i class="fa-solid fa-hourglass-end" style="color: #ffffff;"></i>', "หมดเวลาการแข่งขัน! จบเกมด้วยสกอร์ " + scoreA + " - " + scoreB);
                
                closeBtn.disabled = false;
                closeBtn.textContent = "ปิดหน้านี้";
                closeBtn.onclick = () => modal.classList.remove("show");
                return;
            }

            document.getElementById("matchClock").textContent = `${minutes}'`;

            if (Math.random() < 0.35) {
                const probA = ratingA / (ratingA + ratingB);
                const isTeamA = Math.random() < probA;
                const activeTeam = isTeamA ? simTeamA : simTeamB;
                const activeLineup = isTeamA ? simLineupA : simLineupB;
                const oppGK = isTeamA ? gkB : gkA;
                
                const rand = Math.random();
                if (rand < 0.25) {
                    if (isTeamA) foulCountA++; else foulCountB++;
                    const fouls = ["เข้าสกัดรุนแรงสะดุดขาคู่ต่อสู้", "ทำฟาวล์ทางยุทธวิธีกลางสนาม", "ผลักผู้เล่นฝั่งตรงข้ามล้มลง"];
                    const randomFoul = fouls[Math.floor(Math.random() * fouls.length)];
                    logEvent(minutes, '<i class="fa-solid fa-circle-exclamation" style="color: #facc15;"></i>', `ผู้เล่นของ ${activeTeam.name} ${randomFoul}`);
                } else {
                    if (isTeamA) shotCountA++; else shotCountB++;
                    
                    const attackRating = isTeamA ? 
                        (fwdsA.reduce((s, p) => s + p.points, 0) + midsA.reduce((s, p) => s + p.points, 0) / 2) :
                        (fwdsB.reduce((s, p) => s + p.points, 0) + midsB.reduce((s, p) => s + p.points, 0) / 2);
                    const gkRating = oppGK ? oppGK.points : 20;
                    
                    const goalProb = attackRating / (attackRating + gkRating * 2.5);
                    
                    if (Math.random() < goalProb) {
                        if (isTeamA) {
                            scoreA++;
                            document.getElementById("scoreValA").textContent = scoreA;
                        } else {
                            scoreB++;
                            document.getElementById("scoreValB").textContent = scoreB;
                        }
                        
                        const attackingPlayers = activeLineup.filter(p => p && (p.position_short === "FWD" || p.position_short === "MID"));
                        const scorer = attackingPlayers.length > 0 ? 
                            attackingPlayers[Math.floor(Math.random() * attackingPlayers.length)] : 
                            { web_name: "ทีมงานแดนหน้า" };

                        logEvent(minutes, '<i class="fa-solid fa-futbol goal"></i>', `<b>ประตู!</b> ${activeTeam.name} ได้ประตูขยับสกอร์ จากการยิงของ <b>${scorer.web_name}</b>!`);
                    } else {
                        if (isTeamA) saveCountB++; else saveCountA++;
                        const gkName = oppGK ? oppGK.web_name : "ผู้รักษาประตู";
                        logEvent(minutes, '<i class="fa-solid fa-shield-halved" style="color: var(--pl-cyan);"></i>', `${activeTeam.name} มีโอกาสสับไกยิง แต่ถูก <b>${gkName}</b> บินเซฟไว้ได้อย่างสุดสวย!`);
                    }
                }
            }
        }, 100);
    }

    function logEvent(timeLabel, iconHTML, text) {
        const ticker = document.getElementById("commentaryTicker");
        const item = document.createElement("div");
        item.className = "ticker-event";
        
        let timeDisplay = timeLabel;
        if (typeof timeLabel === 'number') {
            timeDisplay = `${timeLabel}'`;
        } else if (typeof timeLabel === 'string' && !timeLabel.includes("'")) {
            timeDisplay = `${timeLabel}'`;
        }

        item.innerHTML = `
            <span class="event-time">${timeDisplay}</span>
            <span class="event-icon">${iconHTML}</span>
            <span class="event-text">${text}</span>
        `;
        ticker.appendChild(item);
        ticker.scrollTop = ticker.scrollHeight;
    }

    // ==========================================================================
    // Searchable Goal, Assist, and Card Modals Controller Logic
    // ==========================================================================
    let activeGoalTeamKey = null;
    let activeCardTeamKey = null;
    let selectedScorer = null;
    let selectedAssist = null;
    let selectedCardPlayer = null;

    function renderLineupGrid(lineup, containerId, onSelectCallback, showNoAssistOption = false) {
        const container = document.getElementById(containerId);
        container.innerHTML = "";

        const activePlayers = lineup.filter(p => p !== null);

        if (showNoAssistOption) {
            const noAssistCard = document.createElement("div");
            noAssistCard.className = "player-select-card special selected";
            noAssistCard.innerHTML = `
                <div class="player-select-avatar" style="background: rgba(255,255,255,0.05); border-style: dashed; border-color: var(--text-muted);">
                    <i class="fa-solid fa-ban" style="font-size: 0.85rem; color: var(--text-muted); margin-top: 10px;"></i>
                </div>
                <div class="player-select-name" style="color: var(--text-secondary); margin-top: 4px;">ไม่มีคนส่ง</div>
            `;
            noAssistCard.addEventListener("click", () => {
                container.querySelectorAll(".player-select-card").forEach(c => c.classList.remove("selected"));
                noAssistCard.classList.add("selected");
                onSelectCallback("none");
            });
            container.appendChild(noAssistCard);
        }

        activePlayers.forEach((player, idx) => {
            const card = document.createElement("div");
            // If No Assist option is present, select it. Else select first player.
            const isDefault = (!showNoAssistOption && idx === 0);
            card.className = `player-select-card${isDefault ? " selected" : ""}`;
            if (isDefault) {
                onSelectCallback(player);
            }

            const photoUrl = player.photo_url || "";
            const hasPhoto = photoUrl !== "";
            const avatarHTML = hasPhoto ? 
                `<img src="${photoUrl}" alt="${player.web_name}">` : 
                `<span style="margin-top: 10px; display: block; font-size: 0.72rem;">${player.web_name.slice(0, 2).toUpperCase()}</span>`;

            card.innerHTML = `
                <div class="player-select-avatar">${avatarHTML}</div>
                <div class="player-select-name">${player.web_name}</div>
            `;

            card.addEventListener("click", () => {
                container.querySelectorAll(".player-select-card").forEach(c => c.classList.remove("selected"));
                card.classList.add("selected");
                onSelectCallback(player);
            });
            container.appendChild(card);
        });
    }

    function openGoalModal(teamKey) {
        activeGoalTeamKey = teamKey;
        const modal = document.getElementById("adminGoalModal");
        
        selectedScorer = null;
        selectedAssist = "none"; // default to none

        const lineup = teamKey === "A" ? simLineupA : simLineupB;
        
        renderLineupGrid(lineup, "goalScorersGrid", (player) => {
            selectedScorer = player;
        }, false);

        renderLineupGrid(lineup, "goalAssistsGrid", (player) => {
            selectedAssist = player;
        }, true);
        
        modal.classList.add("show");
    }

    document.getElementById("closeGoalModalBtn").addEventListener("click", () => {
        document.getElementById("adminGoalModal").classList.remove("show");
    });

    document.getElementById("adminGoalSubmitBtn").addEventListener("click", () => {
        if (!selectedScorer) {
            alert("กรุณาเลือกคนทำประตู!");
            return;
        }

        const scorerName = selectedScorer.web_name;

        let assistText = "";
        if (selectedAssist && selectedAssist !== "none") {
            assistText = ` (แอสซิสต์โดย: <b>${selectedAssist.web_name}</b>)`;
        } else {
            assistText = " (ไม่มีคนจ่ายแอสซิสต์)";
        }

        if (activeGoalTeamKey === "A") {
            adminScoreA++;
        } else {
            adminScoreB++;
        }

        updateAdminStatsDisplay();

        const team = activeGoalTeamKey === "A" ? simTeamA : simTeamB;
        const secStr = String(adminSeconds).padStart(2, '0');
        const timeStr = `${adminMinutes}' ${secStr}"`;
        
        logEvent(timeStr, '<i class="fa-solid fa-futbol goal"></i>', `<b>ประตู!</b> ${team.name} ได้ประตูขยับสกอร์ จากการทำประตูของ <b>${scorerName}</b>${assistText}!`);

        document.getElementById("adminGoalModal").classList.remove("show");
    });

    // Cards Modal
    function openCardModal(teamKey) {
        activeCardTeamKey = teamKey;
        const modal = document.getElementById("adminCardModal");
        
        selectedCardPlayer = null;
        const lineup = teamKey === "A" ? simLineupA : simLineupB;

        renderLineupGrid(lineup, "cardPlayersGrid", (player) => {
            selectedCardPlayer = player;
        }, false);

        modal.classList.add("show");
    }

    document.getElementById("closeCardModalBtn").addEventListener("click", () => {
        document.getElementById("adminCardModal").classList.remove("show");
    });

    document.getElementById("adminCardSubmitBtn").addEventListener("click", () => {
        if (!selectedCardPlayer) {
            alert("กรุณาเลือกผู้เล่นที่ถูกคาดโทษ!");
            return;
        }

        const playerName = selectedCardPlayer.web_name;
        const cardType = document.querySelector('input[name="adminCardType"]:checked').value;
        const secStr = String(adminSeconds).padStart(2, '0');
        const timeStr = `${adminMinutes}' ${secStr}"`;

        if (cardType === "yellow") {
            logEvent(timeStr, '<i class="fa-solid fa-square" style="color: #facc15;"></i>', `<b>ใบเหลือง:</b> คาดโทษผู้เล่น <b>${playerName}</b> (${activeCardTeamKey === "A" ? simTeamA.name : simTeamB.name})`);
        } else {
            logEvent(timeStr, '<i class="fa-solid fa-square" style="color: #ef4444;"></i>', `<b>ใบแดง!</b> ไล่ออกจากสนาม <b>${playerName}</b> (${activeCardTeamKey === "A" ? simTeamA.name : simTeamB.name})`);
        }

        document.getElementById("adminCardModal").classList.remove("show");
    });

    // --- Initialize Application ---
    function init() {
        renderTeamList();
        
        const initialTeam = PL_DATA.teams.find(t => t.id === 1);
        if (initialTeam) {
            setActiveTeam(initialTeam);
        }
    }

    init();
});
