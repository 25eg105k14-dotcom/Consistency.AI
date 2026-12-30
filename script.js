        // 1. MOBILE NAV DRAWER & SCROLL PROGRESS BAR
        const navToggle = document.getElementById("navToggle");
        const navLinks = document.getElementById("navLinks");
        const scrollProgress = document.getElementById("scrollProgress");

        navToggle.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("open");
            navToggle.setAttribute("aria-expanded", String(isOpen));
        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("open");
                navToggle.setAttribute("aria-expanded", "false");
            });
        });

        window.addEventListener("scroll", () => {
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            const pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
            scrollProgress.style.width = `${pct}%`;
        }, { passive: true });

        // 1B. HERO FALLING LETTERS ("Achieve More.")
        (function initFallingHeadline() {
            const target = document.getElementById("fallingHeadline");
            if (!target) return;
            const phrase = "Achieve More.";

            function buildFallingLetters() {
                target.textContent = "";
                [...phrase].forEach((ch, idx) => {
                    if (ch === " ") {
                        const sp = document.createElement("span");
                        sp.className = "fall-space";
                        sp.innerHTML = "&nbsp;";
                        target.appendChild(sp);
                    } else {
                        const letter = document.createElement("span");
                        letter.className = "fall-letter";
                        letter.style.setProperty("--i", String(idx));
                        letter.textContent = ch;
                        target.appendChild(letter);
                    }
                });
            }

            buildFallingLetters();

            const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            if (!prefersReduced) {
                setInterval(() => {
                    buildFallingLetters();
                }, 6500);
            }
        })();

        // 2. HERO MOTIVATION VS DISCIPLINE ROLLING BALL ANIMATION
        (function initMotivationVsDiscipline() {
            const canvas = document.getElementById("disciplineCanvas");
            if (!canvas) return;
            const ctx = canvas.getContext("2d");
            const progressFill = document.getElementById("motionProgressFill");
            const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

            let phase = 0.25; // start mid-action so both trails are immediately visible

            function resizeCanvas() {
                const rect = canvas.getBoundingClientRect();
                const dpr = Math.min(window.devicePixelRatio || 1, 2);
                canvas.width = Math.max(300, Math.floor(rect.width * dpr));
                canvas.height = Math.max(260, Math.floor(rect.height * dpr));
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }

            resizeCanvas();
            window.addEventListener("resize", resizeCanvas);

            // Motivation curve: huge initial spike, then drops into weak fading ripples and stalls
            function motivationOffset(u, maxH) {
                if (u < 0.22) {
                    const s = u / 0.22;
                    return -Math.sin(s * Math.PI) * (maxH * 0.92);
                }
                const d = (u - 0.22) / 0.78;
                return Math.sin(d * Math.PI * 3.5) * (maxH * 0.26) * Math.exp(-3.2 * d);
            }

            // Discipline curve: frequent, rhythmic, relentless bouncing arcs above the baseline
            function disciplineOffset(u, maxH) {
                const bounces = 5;
                const local = (u * bounces) % 1;
                return -Math.sin(local * Math.PI) * (maxH * 0.56);
            }

            function drawRollingOrb(x, y, radius, angle) {
                ctx.save();
                ctx.translate(x, y);

                // Outer bloom aura
                const aura = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 2.5);
                aura.addColorStop(0, "rgba(79, 179, 240, 0.7)");
                aura.addColorStop(0.5, "rgba(168, 85, 247, 0.28)");
                aura.addColorStop(1, "rgba(37, 99, 235, 0)");
                ctx.fillStyle = aura;
                ctx.beginPath();
                ctx.arc(0, 0, radius * 2.5, 0, Math.PI * 2);
                ctx.fill();

                // Main iridescent sphere
                ctx.rotate(angle);
                const sphere = ctx.createLinearGradient(-radius, -radius, radius, radius);
                sphere.addColorStop(0, "#4FB3F0");
                sphere.addColorStop(0.45, "#A855F7");
                sphere.addColorStop(0.8, "#EC4899");
                sphere.addColorStop(1, "#FBBF24");

                ctx.fillStyle = sphere;
                ctx.beginPath();
                ctx.arc(0, 0, radius, 0, Math.PI * 2);
                ctx.fill();

                // Rolling equator band so spin is visibly continuous
                ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.ellipse(0, 0, radius * 0.92, radius * 0.34, 0.4, 0, Math.PI * 2);
                ctx.stroke();

                // Gloss highlight
                ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
                ctx.beginPath();
                ctx.arc(-radius * 0.32, -radius * 0.34, radius * 0.24, 0, Math.PI * 2);
                ctx.fill();

                ctx.restore();
            }

            function drawGlowLabel(text, x, y) {
                ctx.save();
                ctx.font = "700 22px 'Plus Jakarta Sans', sans-serif";
                ctx.textAlign = "center";
                ctx.shadowColor = "rgba(79, 179, 240, 0.85)";
                ctx.shadowBlur = 16;
                ctx.fillStyle = "#5EEAD4";
                ctx.fillText(text, x, y);
                ctx.restore();
            }

            function drawBaseline(y, width) {
                ctx.save();
                const grad = ctx.createLinearGradient(0, y, width, y);
                grad.addColorStop(0, "rgba(255,255,255,0.12)");
                grad.addColorStop(0.5, "rgba(255,255,255,0.72)");
                grad.addColorStop(1, "rgba(255,255,255,0.18)");
                ctx.strokeStyle = grad;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(18, y);
                ctx.lineTo(width - 18, y);
                ctx.stroke();
                ctx.restore();
            }

            function render() {
                const w = canvas.clientWidth;
                const h = canvas.clientHeight;
                ctx.clearRect(0, 0, w, h);

                const padX = 28;
                const trackW = w - padX * 2;
                const topY = h * 0.31;
                const botY = h * 0.72;
                const maxH = h * 0.19;

                // Baselines
                drawBaseline(topY, w);
                drawBaseline(botY, w);

                // Motivation slows down and stalls around 65% of the track
                const motU = Math.min(0.64, phase * 0.9);
                const discU = phase; // Discipline keeps rolling smoothly all the way across!

                // Draw Motivation trail
                ctx.save();
                const motGrad = ctx.createLinearGradient(padX, topY - maxH, padX + trackW * motU, topY + maxH * 0.4);
                motGrad.addColorStop(0, "#34D399");
                motGrad.addColorStop(0.32, "#4FB3F0");
                motGrad.addColorStop(1, "#A855F7");
                ctx.strokeStyle = motGrad;
                ctx.lineWidth = 2.4;
                ctx.shadowColor = "rgba(168, 85, 247, 0.7)";
                ctx.shadowBlur = 10;
                ctx.beginPath();
                const motSteps = 90;
                for (let i = 0; i <= motSteps; i++) {
                    const u = (i / motSteps) * motU;
                    const x = padX + u * trackW;
                    const y = topY + motivationOffset(u, maxH);
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
                ctx.restore();

                // Draw Discipline trail + contact sparks on every bounce
                ctx.save();
                const discGrad = ctx.createLinearGradient(padX, botY - maxH, padX + trackW * discU, botY);
                discGrad.addColorStop(0, "#2563EB");
                discGrad.addColorStop(0.5, "#4FB3F0");
                discGrad.addColorStop(1, "#5EEAD4");
                ctx.strokeStyle = discGrad;
                ctx.lineWidth = 2.6;
                ctx.shadowColor = "rgba(79, 179, 240, 0.85)";
                ctx.shadowBlur = 12;
                ctx.beginPath();
                const discSteps = 120;
                for (let i = 0; i <= discSteps; i++) {
                    const u = (i / discSteps) * discU;
                    const x = padX + u * trackW;
                    const y = botY + disciplineOffset(u, maxH);
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
                ctx.restore();

                // Contact glow flares along Discipline baseline bounces
                const totalBounces = 5;
                for (let b = 1; b < totalBounces; b++) {
                    const bounceU = b / totalBounces;
                    if (discU >= bounceU) {
                        const bx = padX + bounceU * trackW;
                        const age = Math.max(0, 1 - (discU - bounceU) * 3.5);
                        const spark = ctx.createRadialGradient(bx, botY, 1, bx, botY, 18 + age * 14);
                        spark.addColorStop(0, `rgba(165, 243, 252, ${0.45 + age * 0.5})`);
                        spark.addColorStop(1, "rgba(79, 179, 240, 0)");
                        ctx.fillStyle = spark;
                        ctx.beginPath();
                        ctx.arc(bx, botY, 18 + age * 14, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }

                // Labels
                drawGlowLabel("Motivation", w / 2, topY + maxH * 0.58);
                drawGlowLabel("Discipline", w / 2, botY + maxH * 0.56);

                // Motivation ball (stalls with tiny tremble)
                const motX = padX + motU * trackW;
                const motY = topY + motivationOffset(motU, maxH);
                drawRollingOrb(motX, motY, 11, motU * 8);

                // Discipline ball (rolls frequently & reflects on the track)
                const discX = padX + discU * trackW;
                const discY = botY + disciplineOffset(discU, maxH);
                const bounceHeight = Math.abs(botY - discY);

                // Floor reflection under Discipline ball
                ctx.save();
                ctx.globalAlpha = Math.max(0.08, 0.36 - bounceHeight / (maxH * 1.6));
                drawRollingOrb(discX, botY + Math.min(26, bounceHeight * 0.45 + 10), 9, -discU * 28);
                ctx.restore();

                // Main rolling Discipline ball
                drawRollingOrb(discX, discY, 12, discU * Math.PI * 10);

                progressFill.style.width = `${Math.round(phase * 100)}%`;

                if (!prefersReduced) {
                    phase += 0.0038;
                    if (phase > 1) phase = 0;
                    requestAnimationFrame(render);
                }
            }

            render();
        })();

        // 3. BRAIN WAVES + BEGINNER CODING & CONSISTENCY QUOTES
        (function initBrainWaveQuotes() {
            const brainQuotes = [
                {
                    text: '"Write one line of Python every day—your brain rewires through repetition."',
                    tag: "— Consistency.AI · Beginner Rule #1"
                },
                {
                    text: '"Every confident developer was once a beginner who refused to quit on Day 5."',
                    tag: "— Consistency.AI · Keep Going"
                },
                {
                    text: '"Small daily practice beats eight hours of last-minute cramming."',
                    tag: "— Consistency.AI · Daily Habit"
                },
                {
                    text: '"Consistency turns intimidating syntax into effortless muscle memory."',
                    tag: "— Consistency.AI · Days 1–84"
                },
                {
                    text: '"Never fear error messages—every bug you fix sharpens how you think."',
                    tag: "— Consistency.AI · Growth Mindset"
                },
                {
                    text: '"Show up Monday to Sunday, and Week 13 DSA will feel like a natural next step."',
                    tag: "— Consistency.AI · Compounding Progress"
                }
            ];

            const quoteEl = document.getElementById("quote");
            const tagEl = document.getElementById("quoteTag");
            const dotsWrap = document.getElementById("brainQuoteDots");
            const canvas = document.getElementById("brainWaveCanvas");
            const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

            let quoteIdx = 0;
            let waveBoost = 0;
            let quoteTimer = null;

            brainQuotes.forEach((_, i) => {
                const dot = document.createElement("button");
                dot.type = "button";
                dot.className = `brain-dot ${i === 0 ? "active" : ""}`;
                dot.setAttribute("aria-label", `Show quote ${i + 1}`);
                dot.addEventListener("click", () => {
                    showBrainQuote(i);
                    restartQuoteCycle();
                });
                dotsWrap.appendChild(dot);
            });

            function showBrainQuote(nextIdx) {
                quoteIdx = nextIdx;
                waveBoost = 1; // Trigger bright neural pulse inside the brain!

                dotsWrap.querySelectorAll(".brain-dot").forEach((d, i) => {
                    d.classList.toggle("active", i === quoteIdx);
                });

                if (prefersReduced) {
                    quoteEl.textContent = brainQuotes[quoteIdx].text;
                    tagEl.textContent = brainQuotes[quoteIdx].tag;
                    return;
                }

                quoteEl.classList.add("wave-out");
                setTimeout(() => {
                    quoteEl.classList.remove("wave-out");
                    quoteEl.classList.add("wave-in-prep");
                    quoteEl.textContent = brainQuotes[quoteIdx].text;
                    tagEl.textContent = brainQuotes[quoteIdx].tag;
                    void quoteEl.offsetWidth;
                    quoteEl.classList.remove("wave-in-prep");
                }, 420);
            }

            function restartQuoteCycle() {
                clearInterval(quoteTimer);
                quoteTimer = setInterval(() => {
                    showBrainQuote((quoteIdx + 1) % brainQuotes.length);
                }, 4600);
            }

            restartQuoteCycle();

            // Draw glowing neural sine waves pulsing inside the brain outline
            if (canvas) {
                const ctx = canvas.getContext("2d");
                let tick = 0;

                function resizeBrainCanvas() {
                    const rect = canvas.getBoundingClientRect();
                    const dpr = Math.min(window.devicePixelRatio || 1, 2);
                    canvas.width = Math.max(240, Math.floor(rect.width * dpr));
                    canvas.height = Math.max(180, Math.floor(rect.height * dpr));
                    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                }

                resizeBrainCanvas();
                window.addEventListener("resize", resizeBrainCanvas);

                const waves = [
                    { amp: 14, freq: 0.042, speed: 0.055, color: "#4FB3F0", yRatio: 0.42 },
                    { amp: 10, freq: 0.06, speed: -0.045, color: "#5EEAD4", yRatio: 0.52 },
                    { amp: 12, freq: 0.034, speed: 0.038, color: "#2563EB", yRatio: 0.62 }
                ];

                function drawBrainWaves() {
                    const w = canvas.clientWidth;
                    const h = canvas.clientHeight;
                    ctx.clearRect(0, 0, w, h);

                    // Clip waves cleanly inside the brain's oval region
                    ctx.save();
                    ctx.beginPath();
                    ctx.ellipse(w / 2, h / 2, w * 0.37, h * 0.38, 0, 0, Math.PI * 2);
                    ctx.clip();

                    // Subtle neural core glow when a new quote arrives
                    const coreGlow = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.38);
                    coreGlow.addColorStop(0, `rgba(79, 179, 240, ${0.14 + waveBoost * 0.25})`);
                    coreGlow.addColorStop(1, "rgba(37, 99, 235, 0)");
                    ctx.fillStyle = coreGlow;
                    ctx.fillRect(0, 0, w, h);

                    waves.forEach((wv, idx) => {
                        ctx.beginPath();
                        const dynamicAmp = wv.amp + waveBoost * 7;
                        for (let x = 0; x <= w; x += 3) {
                            const y = h * wv.yRatio + Math.sin(x * wv.freq + tick * wv.speed + idx * 1.4) * dynamicAmp;
                            if (x === 0) ctx.moveTo(x, y);
                            else ctx.lineTo(x, y);
                        }
                        ctx.strokeStyle = wv.color;
                        ctx.lineWidth = 2.2 + waveBoost * 0.8;
                        ctx.shadowColor = wv.color;
                        ctx.shadowBlur = 12;
                        ctx.stroke();
                    });

                    ctx.restore();
                    waveBoost = Math.max(0, waveBoost - 0.025);

                    if (!prefersReduced) {
                        tick += 1;
                        requestAnimationFrame(drawBrainWaves);
                    }
                }

                drawBrainWaves();
            }
        })();

        // 4. ANIMATED TWO-PERSON HUMAN CONVERSATION (DISCIPLINE & CONSISTENCY)
        (function initHumanConversation() {
            const chatStream = document.getElementById("chatStream");
            const speakerLearner = document.getElementById("speakerLearner");
            const speakerMentor = document.getElementById("speakerMentor");
            const turnLabel = document.getElementById("dialogueTurnLabel");
            const nextBtn = document.getElementById("dialogueNextBtn");
            const replayBtn = document.getElementById("dialogueReplayBtn");
            const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

            const dialogueScript = [
                {
                    who: "learner",
                    name: "Ananya",
                    text: "I tried learning coding twice before, but I always quit after Day 5. How do I stay consistent?"
                },
                {
                    who: "mentor",
                    name: "Vikram",
                    text: "That happens when you rely only on Day-1 hype. Consistency.AI builds daily discipline—just 45 focused minutes every day from Day 1 to Day 84."
                },
                {
                    who: "learner",
                    name: "Ananya",
                    text: "What if I get confused by Python syntax, loops, or functions?"
                },
                {
                    who: "mentor",
                    name: "Vikram",
                    text: "Monday through Friday you learn one clear concept and practice right away. By Week 12 you master Python—and Week 13+ launches you into DSA!"
                },
                {
                    who: "learner",
                    name: "Ananya",
                    text: "That sounds structured! What happens on weekends?"
                },
                {
                    who: "mentor",
                    name: "Vikram",
                    text: "Saturday is Interview Day with mock practice, and Sunday sharpens your Aptitude. Keep showing up daily and your skills compound automatically!"
                }
            ];

            let msgIndex = 0;
            let stepTimeout = null;
            let typingTimeout = null;

            function setSpeakerActive(who) {
                speakerLearner.classList.toggle("speaking", who === "learner");
                speakerMentor.classList.toggle("speaking", who === "mentor");
            }

            function appendMessage(entry) {
                const bubble = document.createElement("div");
                bubble.className = `chat-msg ${entry.who === "learner" ? "from-learner" : "from-mentor"}`;

                const meta = document.createElement("span");
                meta.className = "chat-meta";
                meta.textContent = entry.who === "learner" ? `${entry.name} · Beginner` : `${entry.name} · Mentor`;

                const body = document.createElement("span");
                body.textContent = entry.text;

                bubble.append(meta, body);
                chatStream.appendChild(bubble);

                // Keep the latest 4 messages visible for clean height
                while (chatStream.querySelectorAll(".chat-msg").length > 4) {
                    const firstMsg = chatStream.querySelector(".chat-msg");
                    if (firstMsg) firstMsg.remove();
                }
            }

            function showNextDialogue(immediate = false) {
                clearTimeout(stepTimeout);
                clearTimeout(typingTimeout);

                if (msgIndex >= dialogueScript.length) {
                    chatStream.innerHTML = "";
                    msgIndex = 0;
                }

                const entry = dialogueScript[msgIndex];
                setSpeakerActive(entry.who);
                turnLabel.textContent = `Live Mentor Chat · Line ${msgIndex + 1} of ${dialogueScript.length}`;

                const oldTyping = chatStream.querySelector(".typing-indicator");
                if (oldTyping) oldTyping.remove();

                if (immediate || prefersReduced) {
                    appendMessage(entry);
                    msgIndex++;
                    scheduleNext();
                    return;
                }

                const typing = document.createElement("div");
                typing.className = `typing-indicator ${entry.who === "mentor" ? "align-right" : ""}`;
                typing.innerHTML = `<span>${entry.name} is speaking</span><span class="typing-dots"><i></i><i></i><i></i></span>`;
                chatStream.appendChild(typing);

                typingTimeout = setTimeout(() => {
                    typing.remove();
                    appendMessage(entry);
                    msgIndex++;
                    scheduleNext();
                }, 850);
            }

            function scheduleNext() {
                clearTimeout(stepTimeout);
                if (prefersReduced) return;
                const delay = msgIndex >= dialogueScript.length ? 3600 : 2800;
                stepTimeout = setTimeout(() => showNextDialogue(false), delay);
            }

            nextBtn.addEventListener("click", () => {
                showNextDialogue(true);
            });

            replayBtn.addEventListener("click", () => {
                clearTimeout(stepTimeout);
                clearTimeout(typingTimeout);
                chatStream.innerHTML = "";
                msgIndex = 0;
                showNextDialogue(false);
            });

            // Start immediately with the first two messages so the section looks rich on arrival
            showNextDialogue(true);
        })();

        // 5. CURRICULUM: PHASE FILTER, 3D FLIP TO CODE, LIVE RUNNER & PROGRESS
        const weekOutputs = {
            1: "> Welcome Learner, Day 1!",
            2: "> Daily goal achieved!",
            3: "> Step 1 -> Keep going! (x3)",
            4: "> Consistency -> len: 11",
            5: "> ['Python', 'Logic', 'DSA']",
            6: "> Python Day 40",
            7: "> XP: 450",
            8: "> Python + DSA",
            9: "> Square root of 84: 9.17",
            10: "> Parsed: 100",
            11: "> Squares: [1, 4, 9, 16]",
            12: "> Python Block: True -> Next: DSA!"
        };

        const exploredWeeks = new Set();

        function updateWeekProgress() {
            const count = exploredWeeks.size;
            document.getElementById("weeksProgressText").textContent = `${count} / 12 Weeks`;
            document.getElementById("weeksProgressFill").style.width = `${(count / 12) * 100}%`;
        }

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                const filter = btn.dataset.filter;

                document.querySelectorAll(".week-card").forEach(card => {
                    const show = filter === "all" || card.dataset.phase === filter;
                    card.classList.toggle("is-hidden", !show);
                });
            });
        });

        document.querySelectorAll(".week-card").forEach(card => {
            const weekId = card.dataset.week;
            const flipBtn = card.querySelector(".flip-trigger");
            const backBtn = card.querySelector(".back-photo-btn");
            const runBtn = card.querySelector(".run-mini-btn");
            const toggleBtn = card.querySelector(".complete-toggle");

            flipBtn.addEventListener("click", () => {
                card.classList.add("flipped");
            });

            backBtn.addEventListener("click", () => {
                card.classList.remove("flipped");
            });

            runBtn.addEventListener("click", () => {
                const outEl = document.getElementById(`out-${weekId}`);
                outEl.textContent = weekOutputs[weekId];
                exploredWeeks.add(weekId);
                card.classList.add("completed");
                toggleBtn.textContent = "Explored ✓";
                updateWeekProgress();
            });

            toggleBtn.addEventListener("click", () => {
                if (exploredWeeks.has(weekId)) {
                    exploredWeeks.delete(weekId);
                    card.classList.remove("completed");
                    toggleBtn.textContent = "Mark Explored";
                } else {
                    exploredWeeks.add(weekId);
                    card.classList.add("completed");
                    toggleBtn.textContent = "Explored ✓";
                }
                updateWeekProgress();
            });
        });

        // 6. DSA INTERACTIVE TOPIC PILLS
        const dsaDescriptions = {
            "Arrays": "<strong>Arrays:</strong> Learn two-pointer techniques, sliding windows, and prefix sums used in 40% of entry-level coding interviews.",
            "Strings": "<strong>Strings:</strong> Solve pattern matching, anagram grouping, and frequency map problems cleanly.",
            "Searching": "<strong>Searching:</strong> Master Binary Search and search-on-answer patterns to cut time from O(n) to O(log n).",
            "Sorting": "<strong>Sorting:</strong> Understand Merge Sort, Quick Sort, and custom comparator logic.",
            "Linked Lists": "<strong>Linked Lists:</strong> Master pointer manipulation, cycle detection, and list reversal.",
            "Stacks & Queues": "<strong>Stacks &amp; Queues:</strong> Solve monotonic stack, bracket validation, and BFS queue challenges.",
            "Trees & Graphs": "<strong>Trees &amp; Graphs:</strong> Traverse hierarchical structures with DFS, BFS, and recursion.",
            "Time Complexity": "<strong>Time Complexity:</strong> Analyze Big-O runtime and memory trade-offs before writing a single line."
        };

        document.querySelectorAll(".dsa-tag-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".dsa-tag-btn").forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                document.getElementById("dsaInfoBox").innerHTML = dsaDescriptions[btn.dataset.dsa];
            });
        });

        // 7. FULL-YEAR & FULL-MONTH INTERACTIVE STUDY PLANNER (365 DAYS)
        (function initFullYearPlanner() {
            const monthNames = [
                "January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"
            ];
            const shortMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
            const shortDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
            const monFirstLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

            const scheduleBlueprints = {
                1: {
                    role: "Learn & Practice",
                    tagClass: "tag-weekday",
                    tasks: ["Watch concept lesson (20m)", "Code starter examples (25m)", "Write 3-line summary"],
                    events: [
                        { title: "Learn Concept", time: "08:15 – 09:30", top: 14, height: 84, cls: "ev-violet", track: "concept" },
                        { title: "Starter Code", time: "11:00 – 12:15", top: 196, height: 84, cls: "ev-sky", track: "practice" }
                    ]
                },
                2: {
                    role: "Learn & Practice",
                    tagClass: "tag-weekday",
                    tasks: ["Warm up syntax drills (15m)", "Solve 4 coding exercises", "Test sample outputs"],
                    events: [
                        { title: "Syntax Drills", time: "09:00 – 10:20", top: 68, height: 86, cls: "ev-sky", track: "practice" },
                        { title: "Output Check", time: "12:00 – 13:10", top: 244, height: 82, cls: "ev-green", track: "aptitude" }
                    ]
                },
                3: {
                    role: "Learn & Practice",
                    tagClass: "tag-weekday",
                    tasks: ["Explore edge cases (20m)", "Fix 3 traceback bugs", "Refactor solution cleanly"],
                    events: [
                        { title: "Edge Cases", time: "08:20 – 09:35", top: 20, height: 82, cls: "ev-violet", track: "concept" },
                        { title: "Debug Lab", time: "10:40 – 12:20", top: 162, height: 106, cls: "ev-green", track: "aptitude" }
                    ]
                },
                4: {
                    role: "Learn & Practice",
                    tagClass: "tag-weekday",
                    tasks: ["Trace logic patterns (15m)", "Solve medium challenge", "Check Big-O complexity"],
                    events: [
                        { title: "Logic Patterns", time: "09:00 – 10:45", top: 62, height: 104, cls: "ev-sky", track: "practice" },
                        { title: "Big-O Recap", time: "11:30 – 12:45", top: 220, height: 82, cls: "ev-violet", track: "concept" }
                    ]
                },
                5: {
                    role: "Learn & Practice",
                    tagClass: "tag-weekday",
                    tasks: ["Review Mon–Thu notes", "Build weekly mini-program", "Take 5-min recap quiz"],
                    events: [
                        { title: "Week Review", time: "09:45 – 11:00", top: 108, height: 84, cls: "ev-violet", track: "concept" },
                        { title: "Mini Project", time: "11:45 – 13:15", top: 232, height: 92, cls: "ev-green", track: "aptitude" }
                    ]
                },
                6: {
                    role: "Interview Day",
                    tagClass: "tag-sat",
                    tasks: ["30m mock interview round", "Explain code aloud", "Log mentor feedback"],
                    events: [
                        { title: "Interview Day", time: "08:45 – 10:45", top: 48, height: 124, cls: "ev-sky", track: "practice" },
                        { title: "Mentor Review", time: "11:25 – 12:35", top: 212, height: 84, cls: "ev-violet", track: "concept" }
                    ]
                },
                0: {
                    role: "Aptitude Day",
                    tagClass: "tag-sun",
                    tasks: ["25m quant speed drill", "Solve 10 logic puzzles", "Plan next week's goals"],
                    events: [
                        { title: "Aptitude Day", time: "09:15 – 11:15", top: 78, height: 118, cls: "ev-green", track: "aptitude" },
                        { title: "Plan Next Week", time: "12:00 – 13:05", top: 248, height: 76, cls: "ev-sky", track: "practice" }
                    ]
                }
            };

            const STORAGE_DAYS = "consistency_ai_year_days_v1";
            const STORAGE_TASKS = "consistency_ai_year_tasks_v1";
            const STORAGE_NOTES = "consistency_ai_year_notes_v1";

            let completedMap = {};
            let taskMap = {};
            let noteMap = {};

            try {
                completedMap = JSON.parse(localStorage.getItem(STORAGE_DAYS) || "{}") || {};
                taskMap = JSON.parse(localStorage.getItem(STORAGE_TASKS) || "{}") || {};
                noteMap = JSON.parse(localStorage.getItem(STORAGE_NOTES) || "{}") || {};
            } catch (_) {}

            const today = new Date();
            let selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            let activeView = "week"; // week | month | year
            let activeTrack = "all";

            const viewTabs = document.querySelectorAll(".planner-tab");
            const trackBtns = document.querySelectorAll(".track-filter-btn");
            const miniCalLabel = document.getElementById("miniCalLabel");
            const miniCalGrid = document.getElementById("miniCalGrid");
            const miniPrevMonth = document.getElementById("miniPrevMonth");
            const miniNextMonth = document.getElementById("miniNextMonth");
            const monthSelect = document.getElementById("monthSelect");
            const yearSelect = document.getElementById("yearSelect");
            const rangeTitle = document.getElementById("plannerRangeTitle");
            const prevPeriodBtn = document.getElementById("prevPeriodBtn");
            const nextPeriodBtn = document.getElementById("nextPeriodBtn");
            const jumpTodayBtn = document.getElementById("jumpTodayBtn");
            const scheduleDaysHeader = document.getElementById("scheduleDaysHeader");
            const scheduleGridBody = document.getElementById("scheduleGridBody");
            const monthFullGrid = document.getElementById("monthFullGrid");
            const yearMonthsGrid = document.getElementById("yearMonthsGrid");
            const weekViewPanel = document.getElementById("weekViewPanel");
            const monthViewPanel = document.getElementById("monthViewPanel");
            const yearViewPanel = document.getElementById("yearViewPanel");
            const streakBadge = document.getElementById("streakBadge");
            const yearTotalBadge = document.getElementById("yearTotalBadge");
            const topMarkDoneBtn = document.getElementById("topMarkDoneBtn");
            const sidebarDoneBtn = document.getElementById("sidebarDoneBtn");
            const inspectorBadge = document.getElementById("inspectorBadge");
            const inspectorDateTitle = document.getElementById("inspectorDateTitle");
            const inspectorTopicSub = document.getElementById("inspectorTopicSub");
            const dayTaskList = document.getElementById("dayTaskList");
            const monthProgressSummary = document.getElementById("monthProgressSummary");
            const dailyNoteForm = document.getElementById("dailyNoteForm");
            const dailyNoteInput = document.getElementById("dailyNoteInput");

            function toKey(date) {
                const y = date.getFullYear();
                const m = String(date.getMonth() + 1).padStart(2, "0");
                const d = String(date.getDate()).padStart(2, "0");
                return `${y}-${m}-${d}`;
            }

            function sameDate(a, b) {
                return a.getFullYear() === b.getFullYear() &&
                    a.getMonth() === b.getMonth() &&
                    a.getDate() === b.getDate();
            }

            function getMondayOfWeek(date) {
                const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
                const monOffset = (d.getDay() + 6) % 7;
                d.setDate(d.getDate() - monOffset);
                return d;
            }

            function saveState() {
                try {
                    localStorage.setItem(STORAGE_DAYS, JSON.stringify(completedMap));
                    localStorage.setItem(STORAGE_TASKS, JSON.stringify(taskMap));
                    localStorage.setItem(STORAGE_NOTES, JSON.stringify(noteMap));
                } catch (_) {}
            }

            function toggleDateDone(date) {
                const key = toKey(date);
                if (completedMap[key]) {
                    delete completedMap[key];
                } else {
                    completedMap[key] = true;
                }
                saveState();
                renderAll(true);
            }

            function computeStreaks() {
                const yr = selectedDate.getFullYear();
                const isLeap = (yr % 4 === 0 && yr % 100 !== 0) || (yr % 400 === 0);
                const daysInYear = isLeap ? 366 : 365;
                let yearCount = 0;
                const yrPrefix = `${yr}-`;
                Object.keys(completedMap).forEach(k => {
                    if (completedMap[k] && k.startsWith(yrPrefix)) yearCount++;
                });

                // Calculate longest consecutive run around selected/today or total streak
                const sortedKeys = Object.keys(completedMap).filter(k => completedMap[k]).sort();
                let bestStreak = 0;
                let curStreak = 0;
                let prevTime = null;
                sortedKeys.forEach(k => {
                    const [yy, mm, dd] = k.split("-").map(Number);
                    const t = new Date(yy, mm - 1, dd).getTime();
                    if (prevTime !== null && Math.round((t - prevTime) / 86400000) === 1) {
                        curStreak++;
                    } else {
                        curStreak = 1;
                    }
                    if (curStreak > bestStreak) bestStreak = curStreak;
                    prevTime = t;
                });

                return { yearCount, daysInYear, bestStreak };
            }

            // Populate month and year dropdowns (supports any year 2025..2028)
            monthNames.forEach((mName, idx) => {
                const opt = document.createElement("option");
                opt.value = String(idx);
                opt.textContent = mName;
                monthSelect.appendChild(opt);
            });

            for (let y = 2025; y <= 2028; y++) {
                const opt = document.createElement("option");
                opt.value = String(y);
                opt.textContent = String(y);
                yearSelect.appendChild(opt);
            }

            function renderMiniCalendar() {
                const yr = selectedDate.getFullYear();
                const mo = selectedDate.getMonth();
                miniCalLabel.textContent = `${shortMonths[mo]} ${yr}`;
                miniCalGrid.innerHTML = "";

                monFirstLabels.forEach(lbl => {
                    const dow = document.createElement("span");
                    dow.className = "mini-cal-dow";
                    dow.textContent = lbl.slice(0, 1);
                    miniCalGrid.appendChild(dow);
                });

                const firstDay = new Date(yr, mo, 1);
                const startOffset = (firstDay.getDay() + 6) % 7;
                const daysInMonth = new Date(yr, mo + 1, 0).getDate();

                for (let e = 0; e < startOffset; e++) {
                    const blank = document.createElement("span");
                    blank.className = "mini-cal-empty";
                    miniCalGrid.appendChild(blank);
                }

                for (let d = 1; d <= daysInMonth; d++) {
                    const cur = new Date(yr, mo, d);
                    const key = toKey(cur);
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "mini-cal-day";
                    if (sameDate(cur, today)) btn.classList.add("is-today");
                    if (sameDate(cur, selectedDate)) btn.classList.add("is-active");
                    if (completedMap[key]) btn.classList.add("is-done");
                    btn.textContent = String(d);
                    btn.setAttribute("aria-label", `${monthNames[mo]} ${d}, ${yr}`);
                    btn.addEventListener("click", () => {
                        selectedDate = cur;
                        renderAll(false);
                    });
                    miniCalGrid.appendChild(btn);
                }
            }

            function renderInspectorAndStats(animatePop) {
                const key = toKey(selectedDate);
                const dow = selectedDate.getDay();
                const blueprint = scheduleBlueprints[dow];
                const isDone = Boolean(completedMap[key]);

                inspectorBadge.textContent = `${shortDays[dow]} · ${blueprint.role}`;
                inspectorDateTitle.textContent = `${monthNames[selectedDate.getMonth()]} ${selectedDate.getDate()}, ${selectedDate.getFullYear()}`;
                inspectorTopicSub.textContent = noteMap[key]
                    ? `Saved Note: "${noteMap[key]}"`
                    : "Check off today's tasks or mark the entire day green:";

                dailyNoteInput.value = noteMap[key] || "";

                const checkedTasks = taskMap[key] || [false, false, false];
                dayTaskList.innerHTML = "";
                blueprint.tasks.forEach((taskText, idx) => {
                    const item = document.createElement("button");
                    item.type = "button";
                    item.className = `day-task-item ${checkedTasks[idx] ? "checked" : ""}`;

                    const box = document.createElement("span");
                    box.className = "task-check-box";
                    box.textContent = checkedTasks[idx] ? "✓" : "";

                    const label = document.createElement("span");
                    label.textContent = taskText;

                    item.append(box, label);
                    item.addEventListener("click", () => {
                        const updated = [...(taskMap[key] || [false, false, false])];
                        updated[idx] = !updated[idx];
                        taskMap[key] = updated;
                        if (updated.every(Boolean)) {
                            completedMap[key] = true;
                        }
                        saveState();
                        renderAll(updated.every(Boolean));
                    });
                    dayTaskList.appendChild(item);
                });

                const shortLabel = `${shortMonths[selectedDate.getMonth()]} ${selectedDate.getDate()}`;
                sidebarDoneBtn.classList.toggle("is-done", isDone);
                sidebarDoneBtn.textContent = isDone ? `✓ ${shortLabel} Completed!` : `✓ Mark ${shortLabel} Green`;
                topMarkDoneBtn.textContent = isDone ? `✓ ${shortLabel} Done` : `+ Mark ${shortLabel}`;

                const { yearCount, daysInYear, bestStreak } = computeStreaks();
                yearTotalBadge.textContent = `🗓️ ${selectedDate.getFullYear()}: ${yearCount} / ${daysInYear} Done`;
                streakBadge.textContent = `🔥 Streak: ${bestStreak} Day${bestStreak === 1 ? "" : "s"}`;

                if (animatePop) {
                    streakBadge.classList.add("pop");
                    setTimeout(() => streakBadge.classList.remove("pop"), 260);
                }

                // Month progress footer
                const mo = selectedDate.getMonth();
                const yr = selectedDate.getFullYear();
                const totalMoDays = new Date(yr, mo + 1, 0).getDate();
                let moDone = 0;
                for (let d = 1; d <= totalMoDays; d++) {
                    if (completedMap[toKey(new Date(yr, mo, d))]) moDone++;
                }
                monthProgressSummary.textContent = `${monthNames[mo]} ${yr}: ${moDone} / ${totalMoDays} days marked green`;
            }

            function renderWeekView() {
                const monday = getMondayOfWeek(selectedDate);
                const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
                rangeTitle.textContent =
                    `${shortMonths[monday.getMonth()]} ${monday.getDate()} – ${shortMonths[sunday.getMonth()]} ${sunday.getDate()}, ${sunday.getFullYear()}`;

                scheduleDaysHeader.innerHTML = '<div class="time-corner">TIME</div>';
                scheduleGridBody.innerHTML = `
                    <div class="time-axis" aria-hidden="true">
                        <div class="time-slot-label">08:00</div>
                        <div class="time-slot-label">09:00</div>
                        <div class="time-slot-label">10:00</div>
                        <div class="time-slot-label">11:00</div>
                        <div class="time-slot-label">12:00</div>
                        <div class="time-slot-label">13:00</div>
                    </div>
                `;

                for (let offset = 0; offset < 7; offset++) {
                    const cur = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + offset);
                    const key = toKey(cur);
                    const dow = cur.getDay();
                    const isSelected = sameDate(cur, selectedDate);
                    const isDone = Boolean(completedMap[key]);

                    const hdr = document.createElement("div");
                    hdr.className = `day-col-header ${isSelected ? "active" : ""} ${isDone ? "completed-day" : ""}`;
                    hdr.tabIndex = 0;

                    const numSpan = document.createElement("span");
                    numSpan.className = "day-col-num";
                    numSpan.textContent = String(cur.getDate()).padStart(2, "0");

                    const nameSpan = document.createElement("span");
                    nameSpan.className = "day-col-name";
                    nameSpan.textContent = `${shortDays[dow]} · ${shortMonths[cur.getMonth()]}`;

                    const chkBtn = document.createElement("button");
                    chkBtn.type = "button";
                    chkBtn.className = "col-check-btn";
                    chkBtn.textContent = isDone ? "✓ Done" : "○ Done";
                    chkBtn.setAttribute("aria-pressed", String(isDone));
                    chkBtn.addEventListener("click", e => {
                        e.stopPropagation();
                        selectedDate = cur;
                        toggleDateDone(cur);
                    });

                    hdr.append(numSpan, nameSpan, chkBtn);
                    hdr.addEventListener("click", () => {
                        selectedDate = cur;
                        renderAll(false);
                    });
                    hdr.addEventListener("keydown", e => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            selectedDate = cur;
                            renderAll(false);
                        }
                    });
                    scheduleDaysHeader.appendChild(hdr);

                    const lane = document.createElement("div");
                    lane.className = `day-col-lane ${isSelected ? "active-lane" : ""} ${isDone ? "completed-lane" : ""}`;
                    lane.addEventListener("click", () => {
                        selectedDate = cur;
                        renderAll(false);
                    });

                    scheduleBlueprints[dow].events.forEach(ev => {
                        const evDiv = document.createElement("div");
                        evDiv.className = `cal-event ${ev.cls} ${activeTrack !== "all" && ev.track !== activeTrack ? "dimmed" : ""}`;
                        evDiv.style.top = `${ev.top}px`;
                        evDiv.style.height = `${ev.height}px`;

                        const titleEl = document.createElement("strong");
                        titleEl.textContent = ev.title;
                        const timeEl = document.createElement("span");
                        timeEl.textContent = ev.time;

                        evDiv.append(titleEl, timeEl);
                        lane.appendChild(evDiv);
                    });

                    scheduleGridBody.appendChild(lane);
                }
            }

            function renderMonthView() {
                const yr = selectedDate.getFullYear();
                const mo = selectedDate.getMonth();
                rangeTitle.textContent = `${monthNames[mo]} ${yr} · Full Month Plan`;
                monthFullGrid.innerHTML = "";

                monFirstLabels.forEach(lbl => {
                    const head = document.createElement("div");
                    head.className = "month-dow-head";
                    head.textContent = lbl;
                    monthFullGrid.appendChild(head);
                });

                const firstDay = new Date(yr, mo, 1);
                const startOffset = (firstDay.getDay() + 6) % 7;
                const daysInMonth = new Date(yr, mo + 1, 0).getDate();

                for (let e = 0; e < startOffset; e++) {
                    const emptyCell = document.createElement("div");
                    emptyCell.className = "month-day-cell is-empty";
                    monthFullGrid.appendChild(emptyCell);
                }

                for (let d = 1; d <= daysInMonth; d++) {
                    const cur = new Date(yr, mo, d);
                    const key = toKey(cur);
                    const dow = cur.getDay();
                    const bp = scheduleBlueprints[dow];
                    const isDone = Boolean(completedMap[key]);
                    const isSelected = sameDate(cur, selectedDate);

                    const cell = document.createElement("div");
                    cell.className = `month-day-cell ${isSelected ? "active" : ""} ${isDone ? "completed" : ""}`;
                    cell.tabIndex = 0;
                    cell.setAttribute("role", "button");
                    cell.setAttribute("aria-label", `${monthNames[mo]} ${d}, ${yr} - ${bp.role}`);

                    const top = document.createElement("div");
                    top.className = "month-cell-top";

                    const num = document.createElement("span");
                    num.className = "month-cell-num";
                    num.textContent = String(d);

                    const status = document.createElement("button");
                    status.type = "button";
                    status.className = "month-cell-status";
                    status.textContent = isDone ? "✓" : "○";
                    status.setAttribute("aria-label", `Toggle completion for ${monthNames[mo]} ${d}`);
                    status.addEventListener("click", e => {
                        e.stopPropagation();
                        selectedDate = cur;
                        toggleDateDone(cur);
                    });

                    top.append(num, status);

                    const tag = document.createElement("span");
                    tag.className = `month-cell-tag ${bp.tagClass}`;
                    tag.textContent = noteMap[key] ? `📝 ${noteMap[key]}` : bp.role;

                    cell.append(top, tag);
                    cell.addEventListener("click", () => {
                        selectedDate = cur;
                        renderAll(false);
                    });
                    cell.addEventListener("keydown", e => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            selectedDate = cur;
                            renderAll(false);
                        }
                    });
                    monthFullGrid.appendChild(cell);
                }
            }

            function renderYearView() {
                const yr = selectedDate.getFullYear();
                rangeTitle.textContent = `${yr} Full-Year Consistency Map (Jan – Dec)`;
                yearMonthsGrid.innerHTML = "";

                for (let m = 0; m < 12; m++) {
                    const daysInM = new Date(yr, m + 1, 0).getDate();
                    let doneInM = 0;

                    const card = document.createElement("button");
                    card.type = "button";
                    card.className = `year-month-card ${m === selectedDate.getMonth() ? "active" : ""}`;

                    const head = document.createElement("div");
                    head.className = "ym-head";
                    const title = document.createElement("strong");
                    title.textContent = monthNames[m];
                    const countSpan = document.createElement("span");

                    const dots = document.createElement("div");
                    dots.className = "ym-dots";

                    for (let d = 1; d <= daysInM; d++) {
                        const cur = new Date(yr, m, d);
                        const key = toKey(cur);
                        const dot = document.createElement("span");
                        dot.className = "ym-dot";
                        if (completedMap[key]) {
                            dot.classList.add("done");
                            doneInM++;
                        } else if (sameDate(cur, selectedDate)) {
                            dot.classList.add("active-day");
                        }
                        dots.appendChild(dot);
                    }

                    countSpan.textContent = `${doneInM}/${daysInM} ✓`;
                    head.append(title, countSpan);
                    card.append(head, dots);

                    card.addEventListener("click", () => {
                        selectedDate = new Date(yr, m, 1);
                        switchView("month");
                    });

                    yearMonthsGrid.appendChild(card);
                }
            }

            function switchView(viewName) {
                activeView = viewName;
                viewTabs.forEach(t => {
                    const match = t.dataset.view === viewName;
                    t.classList.toggle("active", match);
                    t.setAttribute("aria-selected", String(match));
                });
                weekViewPanel.classList.toggle("active", viewName === "week");
                monthViewPanel.classList.toggle("active", viewName === "month");
                yearViewPanel.classList.toggle("active", viewName === "year");
                renderAll(false);
            }

            function renderAll(animatePop) {
                monthSelect.value = String(selectedDate.getMonth());
                yearSelect.value = String(selectedDate.getFullYear());

                renderMiniCalendar();
                renderInspectorAndStats(animatePop);

                if (activeView === "week") renderWeekView();
                else if (activeView === "month") renderMonthView();
                else renderYearView();
            }

            viewTabs.forEach(tab => {
                tab.addEventListener("click", () => switchView(tab.dataset.view));
            });

            trackBtns.forEach(btn => {
                btn.addEventListener("click", () => {
                    trackBtns.forEach(b => b.classList.remove("active"));
                    btn.classList.add("active");
                    activeTrack = btn.dataset.trackFilter;
                    if (activeView === "week") renderWeekView();
                });
            });

            [sidebarDoneBtn, topMarkDoneBtn].forEach(btn => {
                btn.addEventListener("click", () => toggleDateDone(selectedDate));
            });

            prevPeriodBtn.addEventListener("click", () => {
                if (activeView === "week") {
                    selectedDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate() - 7);
                } else if (activeView === "month") {
                    selectedDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1);
                } else {
                    selectedDate = new Date(Math.max(2025, selectedDate.getFullYear() - 1), selectedDate.getMonth(), 1);
                }
                renderAll(false);
            });

            nextPeriodBtn.addEventListener("click", () => {
                if (activeView === "week") {
                    selectedDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate() + 7);
                } else if (activeView === "month") {
                    selectedDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1);
                } else {
                    selectedDate = new Date(Math.min(2028, selectedDate.getFullYear() + 1), selectedDate.getMonth(), 1);
                }
                renderAll(false);
            });

            miniPrevMonth.addEventListener("click", () => {
                selectedDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1);
                renderAll(false);
            });

            miniNextMonth.addEventListener("click", () => {
                selectedDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1);
                renderAll(false);
            });

            monthSelect.addEventListener("change", () => {
                selectedDate = new Date(selectedDate.getFullYear(), Number(monthSelect.value), 1);
                renderAll(false);
            });

            yearSelect.addEventListener("change", () => {
                selectedDate = new Date(Number(yearSelect.value), selectedDate.getMonth(), 1);
                renderAll(false);
            });

            jumpTodayBtn.addEventListener("click", () => {
                selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
                renderAll(false);
            });

            dailyNoteForm.addEventListener("submit", e => {
                e.preventDefault();
                const key = toKey(selectedDate);
                const val = dailyNoteInput.value.trim();
                if (val) noteMap[key] = val;
                else delete noteMap[key];
                saveState();
                renderAll(false);
            });

            renderAll(false);
        })();

        // 8. EXPERIENCE GALLERY SLIDER
        const slides = document.getElementById("slides");
        const totalSlides = slides.children.length;
        const dotsContainer = document.getElementById("dots");
        let currentSlide = 0;
        let sliderTimer;

        for (let i = 0; i < totalSlides; i++) {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "dot";
            dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
            dot.addEventListener("click", () => showSlide(i));
            dotsContainer.appendChild(dot);
        }

        function showSlide(index) {
            currentSlide = (index + totalSlides) % totalSlides;
            slides.style.transform = `translateX(-${currentSlide * 100}%)`;
            dotsContainer.querySelectorAll(".dot").forEach((dot, i) => {
                dot.classList.toggle("active", i === currentSlide);
            });
            clearInterval(sliderTimer);
            sliderTimer = setInterval(() => showSlide(currentSlide + 1), 5000);
        }

        document.getElementById("nextSlide").addEventListener("click", () => showSlide(currentSlide + 1));
        document.getElementById("prevSlide").addEventListener("click", () => showSlide(currentSlide - 1));
        showSlide(0);

        // 9. SCROLL REVEAL OBSERVER
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("show");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

        // 10. ACCESSIBLE SIGN-UP FORM VALIDATION
        const registerForm = document.getElementById("registerForm");
        const nameInput = document.getElementById("name");
        const emailInput = document.getElementById("email");
        const phoneInput = document.getElementById("phone");
        const successBanner = document.getElementById("successBanner");

        function setFieldError(input, errorId, message) {
            const errorEl = document.getElementById(errorId);
            errorEl.textContent = message;
            input.setAttribute("aria-invalid", message ? "true" : "false");
        }

        function validateForm() {
            let firstInvalid = null;

            const nameVal = nameInput.value.trim();
            if (nameVal.length < 2) {
                setFieldError(nameInput, "nameError", "Please enter your full name (at least 2 characters).");
                firstInvalid = firstInvalid || nameInput;
            } else {
                setFieldError(nameInput, "nameError", "");
            }

            const emailVal = emailInput.value.trim();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
                setFieldError(emailInput, "emailError", "Please enter a valid email address (e.g., name@example.com).");
                firstInvalid = firstInvalid || emailInput;
            } else {
                setFieldError(emailInput, "emailError", "");
            }

            const phoneDigits = phoneInput.value.replace(/\D/g, "");
            if (!/^[0-9]{10}$/.test(phoneDigits)) {
                setFieldError(phoneInput, "phoneError", "Please enter a valid 10-digit phone number.");
                firstInvalid = firstInvalid || phoneInput;
            } else {
                setFieldError(phoneInput, "phoneError", "");
            }

            if (firstInvalid) {
                firstInvalid.focus();
                return null;
            }

            return { nameVal, emailVal, phoneDigits };
        }

        [nameInput, emailInput, phoneInput].forEach(input => {
            input.addEventListener("input", () => {
                if (input.getAttribute("aria-invalid") === "true") {
                    validateForm();
                }
            });
        });

        registerForm.addEventListener("submit", event => {
            event.preventDefault();
            successBanner.classList.remove("show");

            const validData = validateForm();
            if (!validData) return;

            successBanner.textContent = "";
            const strongName = document.createElement("strong");
            strongName.textContent = validData.nameVal;
            const strongTrack = document.createElement("strong");
            strongTrack.textContent = "12-Week Python (Days 1–84) + Week 13+ DSA";
            const strongEmail = document.createElement("strong");
            strongEmail.textContent = validData.emailVal;

            successBanner.append(
                "🎉 Welcome aboard, ",
                strongName,
                "! Your spot for the ",
                strongTrack,
                " track is reserved. Check ",
                strongEmail,
                " for your Day 1 starter checklist!"
            );
            successBanner.classList.add("show");
            registerForm.reset();
        });

        // 11. DESKTOP 3D TILT FOR WEEK CARDS
        document.querySelectorAll(".week-card").forEach(card => {
            card.addEventListener("mousemove", e => {
                if (window.innerWidth < 900 || card.classList.contains("flipped")) return;
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width;
                const y = (e.clientY - rect.top) / rect.height;
                const rotateX = (0.5 - y) * 6;
                const rotateY = (x - 0.5) * 6;
                card.style.transform = `translateY(-7px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            });
            card.addEventListener("mouseleave", () => {
                card.style.transform = "";
            });
        });

// 12. INTERACTIVE BEGINNER PYTHON & CONSISTENCY QUIZ
const quizQuestions = [
 {
  topic: "Python Basics",
  question: "What will this beginner Python code print?",
  code: 'streak = 7\nprint("Days:", streak + 1)',
  options: ["Days: 7", "Days: 8", "Days: streak + 1", "Error"],
  answer: 1,
  explanation: "Python evaluates streak + 1 (7 + 1 = 8) before printing, so the output is 'Days: 8'."
 },
 {
  topic: "Curriculum Roadmap",
  question: "How long is the Python foundation block before DSA starts in Consistency.AI?",
  code: null,
  options: [
   "4 weeks (Days 1–28), then DSA in Week 5",
   "8 weeks (Days 1–56), then DSA in Week 9",
   "12 weeks (Days 1–84), then DSA from Week 13",
   "24 weeks of Python only"
  ],
  answer: 2,
  explanation: "Consistency.AI builds a complete 12-week Python foundation (Days 1–84) and transitions into DSA starting Week 13."
 },
 {
  topic: "Loops & Iterations",
  question: "How many times does the print statement run in this loop?",
  code: 'for day in range(1, 5):\n    print("Practice day", day)',
  options: ["3 times", "4 times", "5 times", "Infinite times"],
  answer: 1,
  explanation: "range(1, 5) generates 1, 2, 3, and 4 (stopping before 5), so it runs exactly 4 times."
 },
 {
  topic: "Weekly Rhythm",
  question: "In the Consistency.AI weekly rhythm, what happens on Saturday and Sunday?",
  code: null,
  options: [
   "Both days are off with zero practice",
   "Saturday is Interview Day and Sunday is Aptitude Day",
   "Saturday is only Python setup and Sunday is OOP",
   "Both days are reserved for final exams"
  ],
  answer: 1,
  explanation: "Monday–Friday are for learning & practice, Saturday is Interview Day, and Sunday builds Aptitude & reasoning."
 },
 {
  topic: "Lists in Python",
  question: "Which index accesses 'DSA' in this Python list?",
  code: 'stages = ["Python", "Logic", "DSA"]',
  options: ["stages[0]", "stages[1]", "stages[2]", "stages[3]"],
  answer: 2,
  explanation: "Python lists are 0-indexed: index 0 is 'Python', index 1 is 'Logic', and index 2 is 'DSA'."
 },
 {
  topic: "Dictionaries",
  question: "What does student['track'] return from this dictionary?",
  code: 'student = {"track": "Python", "days": 84}',
  options: ['"days"', "84", '"Python"', "None"],
  answer: 2,
  explanation: "Dictionaries look up values by key—looking up the key 'track' returns 'Python'."
 }
];

let quizIdx = 0;
let quizScore = 0;
const optionLetters = ["A", "B", "C", "D"];

const quizBody = document.getElementById("quizBody");
const quizSummary = document.getElementById("quizSummary");
const quizTopicBadge = document.getElementById("quizTopicBadge");
const quizScoreText = document.getElementById("quizScoreText");
const quizProgressFill = document.getElementById("quizProgressFill");
const quizQuestionText = document.getElementById("quizQuestionText");
const quizCodeBlock = document.getElementById("quizCodeBlock");
const quizOptionsEl = document.getElementById("quizOptions");
const quizFeedbackEl = document.getElementById("quizFeedback");
const quizHintLabel = document.getElementById("quizHintLabel");
const quizNextBtn = document.getElementById("quizNextBtn");

function renderQuizQuestion() {
 const q = quizQuestions[quizIdx];
 quizTopicBadge.textContent = `Question ${quizIdx + 1} of ${quizQuestions.length} · ${q.topic}`;
 quizScoreText.textContent = `${quizScore} / ${quizQuestions.length}`;
 quizProgressFill.style.width = `${((quizIdx + 1) / quizQuestions.length) * 100}%`;
 quizQuestionText.textContent = q.question;

 if (q.code) {
  quizCodeBlock.hidden = false;
  quizCodeBlock.querySelector("code").textContent = q.code;
 } else {
  quizCodeBlock.hidden = true;
 }

 quizFeedbackEl.className = "quiz-feedback";
 quizFeedbackEl.textContent = "";
 quizHintLabel.textContent = "Pick an option to check your understanding";
 quizNextBtn.hidden = true;
 quizOptionsEl.innerHTML = "";

 q.options.forEach((optText, idx) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "quiz-option";

  const keySpan = document.createElement("span");
  keySpan.className = "opt-key";
  keySpan.textContent = optionLetters[idx];

  const textSpan = document.createElement("span");
  textSpan.textContent = optText;

  btn.append(keySpan, textSpan);
  btn.addEventListener("click", () => handleQuizAnswer(idx, btn));
  quizOptionsEl.appendChild(btn);
 });
}

function handleQuizAnswer(selectedIdx, selectedBtn) {
 const q = quizQuestions[quizIdx];
 const buttons = quizOptionsEl.querySelectorAll(".quiz-option");
 buttons.forEach(b => (b.disabled = true));

 const isCorrect = selectedIdx === q.answer;
 if (isCorrect) {
  quizScore++;
  selectedBtn.classList.add("correct");
  quizFeedbackEl.className = "quiz-feedback show is-right";
  quizFeedbackEl.textContent = `✅ Spot on! ${q.explanation}`;
 } else {
  selectedBtn.classList.add("wrong");
  buttons[q.answer].classList.add("correct");
  quizFeedbackEl.className = "quiz-feedback show is-wrong";
  quizFeedbackEl.textContent = `💡 Good try! ${q.explanation}`;
 }

 quizScoreText.textContent = `${quizScore} / ${quizQuestions.length}`;
 quizHintLabel.textContent = quizIdx < quizQuestions.length - 1 ? "Ready for the next challenge?" : "Quiz complete!";
 quizNextBtn.textContent = quizIdx < quizQuestions.length - 1 ? "Next Question →" : "See Your Result 🏆";
 quizNextBtn.hidden = false;
}

quizNextBtn.addEventListener("click", () => {
 if (quizIdx < quizQuestions.length - 1) {
  quizIdx++;
  renderQuizQuestion();
 } else {
  quizBody.hidden = true;
  quizSummary.classList.add("show");

  const medalEl = document.getElementById("quizMedal");
  const titleEl = document.getElementById("quizResultTitle");
  const msgEl = document.getElementById("quizResultMsg");

  if (quizScore >= 5) {
   medalEl.textContent = "🏆";
   titleEl.textContent = `Python Prodigy! (${quizScore} / ${quizQuestions.length})`;
   msgEl.textContent = "Awesome instincts! With Consistency.AI's 12-week Python and Week 13+ DSA path, you will turn this curiosity into career-ready mastery.";
  } else if (quizScore >= 3) {
   medalEl.textContent = "🚀";
   titleEl.textContent = `Consistent Learner! (${quizScore} / ${quizQuestions.length})`;
   msgEl.textContent = "You already have a strong start! Daily guided practice from Day 1 to Day 84 will lock in every concept effortlessly.";
  } else {
   medalEl.textContent = "🌱";
   titleEl.textContent = `Beginner Explorer! (${quizScore} / ${quizQuestions.length})`;
   msgEl.textContent = "Every coder starts at Day 1! That is exactly why our 12-week beginner Python block teaches everything step by step.";
  }
 }
});

document.getElementById("quizRetryBtn").addEventListener("click", () => {
 quizIdx = 0;
 quizScore = 0;
 quizSummary.classList.remove("show");
 quizBody.hidden = false;
 renderQuizQuestion();
});

renderQuizQuestion();
