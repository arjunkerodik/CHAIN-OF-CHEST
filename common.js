// === Firebase-integrated version ===

// Paste your own Firebase config below 👇
const firebaseConfig = {
  apiKey: "AIzaSyBhXXzySUPgXZ-m71e3M2wN0JSLJwvqF7Y",
  authDomain: "chain-of-secrets.firebaseapp.com",
  projectId: "chain-of-secrets",
  storageBucket: "chain-of-secrets.firebasestorage.app",
  messagingSenderId: "652218369527",
  appId: "1:652218369527:web:73aa4fdc897d77f0639af2",
  measurementId: "G-ENY14N5J2E"
};


// Initialize Firebase
if (!window.firebaseAppsInitialized) {
  import('https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js')
    .then(({ initializeApp }) => {
      const app = initializeApp(firebaseConfig);
      window.app = app;
      return import('https://www.gstatic.com/firebasejs/11.0.1/firebase-database.js');
    })
    .then(({ getDatabase, ref, set }) => {
      window.db = getDatabase(window.app);
      window.dbRef = ref;
      window.dbSet = set;
      window.firebaseAppsInitialized = true;
    });
}

// === Codes ===
const codes = {
  1: "LIB2025",
  2: "CANT2025",
  3: "LAB2025",
  4: "BOTR25",
  5: "CHAINCOMPLETE"
};

// === Helpers ===
function checkAccess(blockNum) {
  if (blockNum === 1) return;
  const prev = localStorage.getItem("block" + (blockNum - 1));
  if (prev !== "verified") {
    alert("You cannot skip blocks. Complete previous one first.");
    window.location.href = "index.html";
  }
}

// === Verification ===
async function verifyCode(blockNum) {
  const inputEl = document.getElementById("codeInput");
  const msgEl = document.getElementById("msg");
  const userCode = inputEl.value.trim().toUpperCase();
  if (!userCode) {
    msgEl.textContent = "Enter a code.";
    msgEl.className = "msg danger";
    return;
  }

  if (userCode === codes[blockNum]) {
    localStorage.setItem("block" + blockNum, "verified");
    msgEl.textContent = "✅ Verified! Updating chain...";
    msgEl.className = "msg success";
    await updateFirebaseProgress(blockNum);
    setTimeout(() => {
      if (blockNum === 5) window.location.href = "treasure.html";
      else window.location.href = `clue${blockNum + 1}.html`;
    }, 1000);
  } else {
    msgEl.textContent = "❌ Wrong code.";
    msgEl.className = "msg danger";
  }
}

// === Firebase sync ===
async function updateFirebaseProgress(blockNum) {
  const teamName = localStorage.getItem("teamName") || prompt("Enter your team name:");
  if (!teamName) return;
  localStorage.setItem("teamName", teamName);

  const verifiedBlocks = [];
  for (let i = 1; i <= 5; i++) {
    if (localStorage.getItem("block" + i) === "verified") verifiedBlocks.push(i);
  }
  const progress = Math.round((verifiedBlocks.length / 5) * 100);

  const payload = {
    team: teamName,
    verifiedBlocks: verifiedBlocks,
    progress: progress,
    lastUpdated: new Date().toLocaleString()
  };

  if (window.db && window.dbRef && window.dbSet) {
    const teamRef = window.dbRef(window.db, "teams/" + teamName);
    await window.dbSet(teamRef, payload);
  } else {
    console.warn("Firebase not ready yet.");
  }
}
