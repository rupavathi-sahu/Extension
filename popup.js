// --- PREMIUM PILL NAVIGATION LOGIC ---
const navButtons = document.querySelectorAll('.nav-btn');
const phaseGroups = document.querySelectorAll('.phase-group');

navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all buttons and phases
        navButtons.forEach(b => b.classList.remove('active'));
        phaseGroups.forEach(p => p.classList.remove('active'));
        
        // Add active class to clicked button and corresponding phase
        btn.classList.add('active');
        document.getElementById(btn.getAttribute('data-target')).classList.add('active');
    });
});

// --- BUTTON LISTENERS ---
// Phase 1
document.getElementById("duckBtn").addEventListener("click", () => triggerAI("duck"));
document.getElementById("doubtBtn").addEventListener("click", () => triggerAI("doubt"));
document.getElementById("hint1Btn").addEventListener("click", () => triggerAI("hint1"));
document.getElementById("hint2Btn").addEventListener("click", () => triggerAI("hint2"));
document.getElementById("hint3Btn").addEventListener("click", () => triggerAI("hint3"));
document.getElementById("expectedCompBtn").addEventListener("click", () => triggerAI("expectedComp"));
document.getElementById("explainBtn").addEventListener("click", () => triggerAI("explain"));

// Phase 2
document.getElementById("edgeBtn").addEventListener("click", () => triggerAI("edge"));
document.getElementById("dryRunBtn").addEventListener("click", () => triggerAI("dryrun"));
document.getElementById("autopsyBtn").addEventListener("click", () => triggerAI("autopsy"));

// Phase 3
document.getElementById("optimizeBtn").addEventListener("click", () => triggerAI("optimize"));
document.getElementById("systemBtn").addEventListener("click", () => triggerAI("system"));
document.getElementById("timeBtn").addEventListener("click", () => triggerAI("complexity"));
document.getElementById("roastBtn").addEventListener("click", () => triggerAI("roast"));

// --- REMOTE VOICE RECOGNITION (THE INCEPTION HACK + UI PULSE) ---
document.getElementById("voiceBtn").addEventListener("click", () => {
    const voiceBtn = document.getElementById("voiceBtn");
    const questionInput = document.getElementById("questionInput");

    // Update UI to show we are recording on the webpage
    voiceBtn.innerHTML = "🔴 Listening...";
    voiceBtn.classList.add("recording"); // ADDS THE GLOW PULSE!
    questionInput.value = "Listening to your voice... (Check LeetCode tab!)";

    // Ask content.js to turn on the mic
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
        chrome.tabs.sendMessage(tabs[0].id, {action: "listen"}, (response) => {
            
            // Reset button
            voiceBtn.innerHTML = "🎤 Speak";
            voiceBtn.classList.remove("recording"); // REMOVES THE GLOW PULSE

            if (chrome.runtime.lastError) {
                questionInput.value = "Error: Please refresh the LeetCode page first!";
                return;
            }

            if (response && response.error) {
                questionInput.value = "Mic Error: " + response.error;
            } else if (response && response.text) {
                // Success! Put the text in the box and auto-send it to the AI
                questionInput.value = response.text;
                triggerAI("duck"); 
            }
        });
    });
});

// --- CUSTOM MARKDOWN PARSER ---
function formatResponse(text) {
    return text
        .replace(/### (.*$)/gim, '<h3>$1</h3>') 
        .replace(/\*\*(.*?)\*\*/gim, '<b>$1</b>') 
        .replace(/`(.*?)`/gim, '<code>$1</code>') 
        .replace(/^\s*[\*\-]\s+(.*$)/gim, '<br>• $1') 
        .replace(/\n/gim, '<br>'); 
}

// --- MASTER AI TRIGGER ---
function triggerAI(actionType) {
    const responseDiv = document.getElementById("response");
    responseDiv.innerHTML = "<i style='color: var(--text-muted);'>👀 Scanning LeetCode screen...</i>";

    let userText = document.getElementById("questionInput") ? document.getElementById("questionInput").value : "";
    
    // GRAB THE CUSTOM TEST CASE!
    let testCaseText = document.getElementById("testCaseInput") ? document.getElementById("testCaseInput").value : "";

    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
        chrome.tabs.sendMessage(tabs[0].id, {action: "scrape"}, (scrapedData) => {
            if (chrome.runtime.lastError || !scrapedData) {
                responseDiv.innerHTML = "<b style='color:var(--accent-red);'>Error:</b> Please open a LeetCode problem page and refresh it.";
                return;
            }

            responseDiv.innerHTML = "<i style='color: var(--accent-blue);'>🧠 AI is thinking...</i>";

            chrome.runtime.sendMessage({ 
                action: actionType, 
                code: scrapedData.code,
                problem: scrapedData.problem, 
                userInput: userText,
                testCase: testCaseText // Sending the test case to the backend!
            }, (response) => {
                if (chrome.runtime.lastError) {
                    responseDiv.innerHTML = "<b style='color:var(--accent-red);'>Error:</b> Disconnected from background script.";
                    return;
                }
                
                if (response && response.reply) {
                    responseDiv.innerHTML = formatResponse(response.reply);
                } else {
                    responseDiv.innerHTML = "<b style='color:var(--accent-red);'>Error:</b> AI sent an empty response.";
                }
            });
        });
    });
}

// --- POP OUT WINDOW LOGIC ---
if (document.getElementById("popOutBtn")) {
    document.getElementById("popOutBtn").addEventListener("click", () => {
        // Open the extension in a dedicated mini-window
        chrome.windows.create({
            url: "popup.html",
            type: "popup",
            width: 420,
            height: 650
        });
        // Close the broken dropdown
        window.close(); 
    });
}
// --- FOCUS MODE LOGIC ---
if (document.getElementById("focusBtn")) {
    document.getElementById("focusBtn").addEventListener("click", () => {
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
            // Send message and WAIT for a response before closing
            chrome.tabs.sendMessage(tabs[0].id, {action: "focusMode"}, (response) => {
                window.close(); 
            });
        });
    });
}