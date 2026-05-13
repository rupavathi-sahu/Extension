const GEMINI_API_KEY = "AIzaSyBrr9kXe6nT1t0ioOKVj-ZoJUAd2r6F8Yg"; // <--- PUT YOUR KEY HERE!

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    let baseContext = `Problem Statement: ${request.problem}\nUser's Current Code:\n${request.code}\n\n`;
    let userMessage = request.userInput ? `User's spoken/typed input: ${request.userInput}\n\n` : "";
    let testCaseMessage = request.testCase ? `User's Custom Test Case: ${request.testCase}\n\n` : "";

    // STRICT FAANG INTERVIEWER PROMPTS
    const prompts = {
        // --- PHASE 1 ---
        "hint1": "Provide a very subtle, high-level hint about the problem approach. Do NOT mention specific algorithms or data structures. Keep it to 1 sentence.",
        "hint2": "Provide a stronger hint suggesting the specific type of Data Structure or paradigm (e.g., sliding window, hashmap, two pointers) that should be used. Keep it to 1 sentence.",
        "hint3": "Provide the full direct solution approach clearly and concisely. Outline the steps required.",
        "duck": "Evaluate the user's spoken or typed approach. Do NOT rewrite the approach. If correct: confirm briefly and suggest improvement if possible. If flawed: point out the exact logical issue without giving the full code. Be sharp and interviewer-like.",
        "doubt": "Answer the user's question directly in 1-2 concise sentences. No unnecessary explanation.",
        "expectedComp": "Read the problem constraints carefully. Infer and output the expected optimal Time and Space Complexity. Format exactly like this: 'Expected Time: O(...), Space: O(...)'.",
        "explain": "Explain the provided problem statement clearly and simply in plain English. Break down what the input is, what the expected output is, and the core goal of the problem. Do NOT provide any hints, solutions, algorithms, or code. Keep it very concise and use bullet points for readability. Explain the question clearly as if you were explaining it to a beginner.",
        
        // --- PHASE 2 ---
        "edge": "Analyze the USER'S CODE, not just the problem. Generate exactly 3 edge cases where the current code is likely to fail. Use bullet points. If the code is completely robust, respond exactly with: 'No critical edge case failures detected.'",
        "dryrun": "You MUST use the 'User's Custom Test Case' provided above. If no test case is provided, invent a small, simple one. Simulate the execution step-by-step based strictly on the user's code. Do NOT use a Markdown table. Instead, use a clean, structured bulleted list format. Example: '**Step 1:** `i = 0`, `curr = 5` -> Entering loop.' Keep variable tracking minimal and highly readable.",
        "autopsy": "Assume the code failed. Clearly identify in bullet points: a) Where the code fails, b) The exact reason (logic error, boundary issue, etc.), c) A concise suggestion to fix it. Keep it short and precise. No storytelling. If the code is completely correct, respond: 'This code is fully correct.'",

        // --- PHASE 3 ---
        "optimize": "Provide up to 2 meaningful improvements (algorithmic or clean code) to the user's working code. Use bullet points. Keep it concise.",
        "system": "Briefly connect the algorithm to real-world software engineering systems (e.g., Redis, load balancers, DOM parsing) in exactly 1-2 lines. Just give the scenario, nothing else except that.",
        "complexity": "Provide the current Time and Space Complexity of the user's code. Compare it with the optimal possible complexity for this problem. Clearly state if improvement is possible.",
        "roast": "Analyze the code. If the code is inefficient or messy: give a humorous but relevant roast, then show the clean version. If the code is already highly optimal and clean, respond EXACTLY with: 'No chance to roast. This is solid code.'"
    };

    let finalSystemPrompt = baseContext + userMessage + testCaseMessage + prompts[request.action] + "\n\nCRITICAL RULE: Be concise, sharp, and interviewer-like. Avoid unnecessary explanations. Never hallucinate errors—base everything on actual code. Prioritize clarity and structured output. Use clean markdown formatting.";
    
    const payload = {
        contents: [{ parts: [{ text: finalSystemPrompt }] }]
    };

    // Using the stable 2.5 flash model
    fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            console.error("API Error:", data.error.message);
            sendResponse({ reply: "API Error: " + data.error.message });
            return;
        }
        
        if (data.candidates && data.candidates.length > 0) {
            sendResponse({ reply: data.candidates[0].content.parts[0].text });
        } else {
            sendResponse({ reply: "Error: No text returned from AI." });
        }
    })
    .catch(error => {
        console.error("Fetch Error:", error);
        sendResponse({ reply: "Critical Error: Could not connect to API." });
    });

    return true; 
});