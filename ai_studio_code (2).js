import { db, doc, getDoc, setDoc, updateDoc, collection, addDoc, serverTimestamp } from "./firebase-config.js";

let currentUser = JSON.parse(localStorage.getItem('neural_user'));
let appSettings = {};

async function init() {
    // 1. Fetch Admin Settings (API Keys)
    const settingsSnap = await getDoc(doc(db, "app_settings", "config"));
    if (settingsSnap.exists()) appSettings = settingsSnap.data();

    // 2. Auth Check
    setTimeout(() => {
        document.getElementById('splash').style.display = 'none';
        if (currentUser) {
            loadUserApp();
        } else {
            document.getElementById('login-page').classList.remove('hidden');
        }
    }, 2000);
}

// Login logic
document.getElementById('login-btn')?.addEventListener('click', async () => {
    const name = document.getElementById('login-name').value;
    const mobile = document.getElementById('login-mobile').value;
    const email = document.getElementById('login-email').value;

    if (!name || !mobile) return alert("Fill details");

    const userRef = doc(db, "users", mobile);
    const userSnap = await getDoc(userRef);
    
    let userData = { name, mobile, email, isPremium: false };
    if (userSnap.exists()) userData = userSnap.data();
    else await setDoc(userRef, userData);

    localStorage.setItem('neural_user', JSON.stringify(userData));
    location.reload();
});

function loadUserApp() {
    document.getElementById('app-content').classList.remove('hidden');
    document.getElementById('user-name-display').innerText = currentUser.name;
    if (currentUser.isPremium) {
        document.getElementById('premium-tag').classList.remove('hidden');
        document.getElementById('pay-banner').style.display = 'none';
    }
}

// Payment System
window.startPayment = function() {
    const options = {
        "key": appSettings.razorpayKeyId, // Admin panel se aayegi
        "amount": "49900", 
        "currency": "INR",
        "name": "Neural AI",
        "description": "Premium Plan",
        "handler": async function (response) {
            await updateDoc(doc(db, "users", currentUser.mobile), { isPremium: true });
            currentUser.isPremium = true;
            localStorage.setItem('neural_user', JSON.stringify(currentUser));
            alert("Payment Successful! Restarting...");
            location.reload();
        },
        "prefill": { "contact": currentUser.mobile, "email": currentUser.email }
    };
    const rzp = new Razorpay(options);
    rzp.open();
};

// Gemini Chat System
let currentTool = "AI Chat";
window.openTool = (tool) => {
    currentTool = tool;
    showSec('chat-sec');
};

document.getElementById('send-btn').onclick = async () => {
    const input = document.getElementById('chat-input');
    const prompt = input.value;
    if (!prompt) return;

    appendChat('user', prompt);
    input.value = "";

    const aiMsgId = appendChat('ai', 'Thinking...');

    try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${appSettings.geminiKey}`, {
            method: "POST",
            body: JSON.stringify({ contents: [{ parts: [{ text: `You are ${currentTool}. Prompt: ${prompt}` }] }] })
        });
        const data = await res.json();
        const aiResponse = data.candidates[0].content.parts[0].text;
        document.getElementById(aiMsgId).innerHTML = marked.parse(aiResponse);
    } catch (e) {
        document.getElementById(aiMsgId).innerText = "Error: API Key Invalid.";
    }
};

function appendChat(role, text) {
    const id = "id-" + Date.now();
    const div = `<div id="${id}" class="${role}-msg">${text}</div>`;
    document.getElementById('chat-display').innerHTML += div;
    return id;
}

window.showSec = (id) => {
    ['home-sec', 'chat-sec'].forEach(s => document.getElementById(s).classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
};

init();