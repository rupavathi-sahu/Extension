chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    
    // ==========================================
    // 1. THE SCRAPER (The Eyes)
    // ==========================================
    if (request.action === "scrape") {
        let problemTitle = document.title;
        let code = "";
        let codeLines = document.querySelectorAll('.view-line');
        
        if (codeLines.length > 0) {
            codeLines.forEach(line => {
                code += line.textContent + "\n";
            });
        } else {
            code = "// Could not auto-detect code. Make sure the editor is visible on the screen.";
        }

        sendResponse({ problem: problemTitle, code: code });
    } 
    
    // ==========================================
    // 2. THE VOICE LISTENER (The Ears)
    // ==========================================
    else if (request.action === "listen") {
        if (!('webkitSpeechRecognition' in window)) {
            sendResponse({ error: "Voice not supported in browser" });
            return true;
        }

        try {
            const recognition = new webkitSpeechRecognition();
            recognition.lang = 'en-US';
            recognition.interimResults = false; 
            
            recognition.onresult = (event) => {
                let transcript = event.results[0][0].transcript;
                sendResponse({ text: transcript });
            };
            
            recognition.onerror = (event) => {
                sendResponse({ error: event.error });
            };
            
            recognition.start();
        } catch (err) {
            sendResponse({ error: "Crash: " + err.message });
        }
    }

    // ==========================================
    // 3. DEEP FOCUS MODE (The Simulator)
    // ==========================================
    else if (request.action === "focusMode") {
        let isFocused = document.body.classList.contains("ai-mentor-focused");
        
        if (!isFocused) {
            // A. Create the "Ready" Overlay
            let overlay = document.createElement("div");
            overlay.id = "focus-start-overlay";
            overlay.style.cssText = "position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(13, 17, 23, 0.95); z-index: 2147483647; display: flex; flex-direction: column; justify-content: center; align-items: center; backdrop-filter: blur(5px);";

            let title = document.createElement("h1");
            title.innerText = "🎯 Deep Focus Mode";
            title.style.cssText = "color: white; font-family: sans-serif; margin-bottom: 20px; font-size: 32px;";

            let startBtn = document.createElement("button");
            startBtn.innerText = "Enter Simulator (Click Here)";
            startBtn.style.cssText = "background: #238636; color: white; border: none; padding: 15px 30px; font-size: 20px; font-weight: bold; border-radius: 8px; cursor: pointer; transition: 0.2s; box-shadow: 0 4px 15px rgba(35, 134, 54, 0.4);";
            startBtn.onmouseover = () => startBtn.style.background = "#2ea043";
            startBtn.onmouseout = () => startBtn.style.background = "#238636";

            overlay.appendChild(title);
            overlay.appendChild(startBtn);
            document.body.appendChild(overlay);

            // B. Execute True Fullscreen & Setup
            startBtn.onclick = () => {
                
                if (document.documentElement.requestFullscreen) {
                    document.documentElement.requestFullscreen().catch(e => console.log(e));
                }
                overlay.remove();

                // Base CSS (Handles the easy stuff)
                let style = document.createElement('style');
                style.id = "focus-mode-styles";
                style.innerHTML = `
                    nav, header, [id="navbar"] { display: none !important; }
                    [data-track-load="description_content"] ~ div,
                    [data-track-load="description_content"] ~ * { display: none !important; }
                    .text-brand-orange, .mt-6.flex.flex-col { display: none !important; }
                    body { background-color: #0d1117 !important; }
                `;
                document.head.appendChild(style);
                document.body.classList.add("ai-mentor-focused");

                // Inject Stopwatch UI
                let timerDiv = document.createElement("div");
                timerDiv.id = "focus-timer";
                timerDiv.style.cssText = "position: fixed; top: 15px; right: 20px; background: #0d1117; color: #ff4444; padding: 10px 20px; font-size: 20px; font-weight: bold; font-family: monospace; border-radius: 8px; z-index: 999999; border: 2px solid #ff4444; display: flex; gap: 15px; align-items: center; box-shadow: 0 4px 12px rgba(0,0,0,0.5);";
                
                let timeText = document.createElement("span");
                timeText.innerText = "00:00";
                
                let exitBtn = document.createElement("button");
                exitBtn.innerText = "✖ Exit Focus";
                exitBtn.style.cssText = "background: #ff4444; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 14px; font-weight: bold; transition: 0.2s;";
                exitBtn.onmouseover = () => exitBtn.style.background = "#cc0000";
                exitBtn.onmouseout = () => exitBtn.style.background = "#ff4444";
                
                timerDiv.appendChild(timeText);
                timerDiv.appendChild(exitBtn);
                document.body.appendChild(timerDiv);

                // C. THE UPGRADED NUKE (Destroys text AND silent SVG icons)
                const nukeTabs = () => {
                    // 1. Text-based Nuke (Catches the text version)
                    ['Editorial', 'Solutions', 'Submissions', 'Discussion'].forEach(tab => {
                        let xpath = `//*[normalize-space(text())='${tab}']`;
                        let results = document.evaluate(xpath, document, null, XPathResult.UNORDERED_NODE_SNAPSHOT_TYPE, null);
                        for (let i = 0; i < results.snapshotLength; i++) {
                            let node = results.snapshotItem(i);
                            node.style.setProperty('display', 'none', 'important');
                            if(node.parentElement) node.parentElement.style.setProperty('display', 'none', 'important');
                            if(node.parentElement && node.parentElement.parentElement) node.parentElement.parentElement.style.setProperty('display', 'none', 'important');
                        }
                    });

                    // 2. Link-based Nuke (Catches raw URL attributes)
                    document.querySelectorAll('a[href*="/editorial"], a[href*="/solutions"], a[href*="/submissions"]').forEach(el => {
                        el.style.setProperty('display', 'none', 'important');
                    });

                    // 3. The Sibling Assassin (Crushes the silent icons in your screenshot)
                    let descResults = document.evaluate(`//*[normalize-space(text())='Description']`, document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
                    if (descResults.snapshotLength > 0) {
                        let descNode = descResults.snapshotItem(0);
                        
                        // Climb up to the button wrapper
                        let tabElement = descNode.closest('a') || descNode.closest('div.cursor-pointer') || descNode.parentElement.parentElement;
                        
                        if (tabElement && tabElement.parentElement) {
                            let tabContainer = tabElement.parentElement;
                            
                            // If we found the tab bar container, kill all buttons that aren't "Description"
                            Array.from(tabContainer.children).forEach(child => {
                                if (!child.innerHTML.includes('Description') && !child.innerText.includes('Description')) {
                                    child.style.setProperty('display', 'none', 'important');
                                }
                            });
                        }
                    }
                };

                // D. Start Clock & Radar
                let seconds = 0;
                window.focusTimerInterval = setInterval(() => {
                    seconds++;
                    let m = Math.floor(seconds / 60).toString().padStart(2, '0');
                    let s = (seconds % 60).toString().padStart(2, '0');
                    timeText.innerText = `${m}:${s}`;
                    
                    // Run the nuke every second to defeat React re-renders!
                    nukeTabs(); 
                }, 1000);

                // E. Clean Exit
                exitBtn.onclick = () => {
                    if (document.fullscreenElement) {
                        document.exitFullscreen();
                    }
                    let injectedStyles = document.getElementById("focus-mode-styles");
                    if (injectedStyles) injectedStyles.remove();
                    
                    let injectedTimer = document.getElementById("focus-timer");
                    if (injectedTimer) injectedTimer.remove();
                    
                    clearInterval(window.focusTimerInterval);
                    document.body.classList.remove("ai-mentor-focused");
                    
                    // Force LeetCode to reload so tabs come back normally
                    window.location.reload();
                };
            };
        }
        
        sendResponse({ status: "focused" });
    }

    return true; 
});