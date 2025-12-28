import { auth, db } from "./firebase.js";
import { collection, addDoc, getDocs, Timestamp, query, orderBy } 
from "https://www.gstatic.com/firebasejs/10.3.0/firebase-firestore.js";
import { onAuthStateChanged, signOut } 
from "https://www.gstatic.com/firebasejs/10.3.0/firebase-auth.js";

let allItems = [];

// AI MATCHING
function vectorize(text){
  const words = text.toLowerCase().replace(/[^a-z ]/g,"").split(" ");
  const vec = {};
  words.forEach(w => {
    if(w.length > 2) vec[w] = (vec[w] || 0) + 1;
  });
  return vec;
}

function cosine(a,b){
  let dot=0, magA=0, magB=0;
  for(let k in a){
    magA += a[k]*a[k];
    if(b[k]) dot += a[k]*b[k];
  }
  for(let k in b) magB += b[k]*b[k];
  return dot / (Math.sqrt(magA)*Math.sqrt(magB) || 1);
}

// AUTH CHECK
onAuthStateChanged(auth,user=>{
  if(!user) location.href="login.html";
  else loadItems();
});

// SUBMIT ITEM
document.getElementById('submit').onclick = async () => {
  const name = document.getElementById("name").value;
  const desc = document.getElementById("desc").value;
  const loc = document.getElementById("loc").value;
  const type = document.getElementById("type").value;

  if(!name || !desc || !loc){
    alert("Please fill all required fields");
    return;
  }

  const vector = vectorize(`${name} ${desc} ${loc}`);

  try {
    await addDoc(collection(db,"items"),{
      name, desc, loc, type, vector,
      userId: auth.currentUser.uid,
      userEmail: auth.currentUser.email,
      time: Timestamp.now()
    });

    // FIND MATCHES
    const matches = [];
    allItems.forEach(item => {
      if(item.type !== type){
        const score = cosine(vector, item.vector || {});
        if(score > 0.3){
          matches.push({...item, score});
        }
      }
    });

    // DISPLAY MATCHES
    const matchesEl = document.getElementById("matches");
    const matchesSection = document.getElementById("matches-section");
    
    if(matches.length > 0){
      matchesEl.innerHTML = matches
        .sort((a,b) => b.score - a.score)
        .map(m => `
          <li class="match-item">
            <span class="match-score">${(m.score*100).toFixed(0)}% match</span>
            <strong>${m.name}</strong> - ${m.loc}
            <br><small>${m.desc}</small>
            <br><small>Contact: ${m.userEmail}</small>
          </li>
        `).join('');
      matchesSection.style.display = 'block';
    } else {
      matchesEl.innerHTML = '<li class="match-item">No matches found yet. Check back later!</li>';
      matchesSection.style.display = 'block';
    }

    // RESET FORM
    document.getElementById("name").value = "";
    document.getElementById("desc").value = "";
    document.getElementById("loc").value = "";
    
    loadItems();
    alert("Item submitted successfully!");
  } catch(error) {
    alert("Error: " + error.message);
  }
};

// LOAD ITEMS
async function loadItems() {
  try {
    const q = query(collection(db, "items"), orderBy("time", "desc"));
    const snapshot = await getDocs(q);
    
    allItems = [];
    snapshot.forEach(doc => {
      allItems.push({id: doc.id, ...doc.data()});
    });
    
    displayItems(allItems);
  } catch(error) {
    console.error("Error loading items:", error);
  }
}

// DISPLAY ITEMS
function displayItems(items) {
  const container = document.getElementById("itemsList");
  if(!container) return;
  
  container.innerHTML = items.map(item => `
    <div class="item-card">
      <span class="item-type type-${item.type}">${item.type.toUpperCase()}</span>
      <h3>${item.name}</h3>
      <p><i class="fas fa-map-marker-alt"></i> ${item.loc}</p>
      <p>${item.desc}</p>
      <small><i class="fas fa-envelope"></i> ${item.userEmail}</small>
      <br><small><i class="fas fa-clock"></i> ${item.time?.toDate().toLocaleDateString()}</small>
    </div>
  `).join('');
}

// SEARCH
const searchBox = document.getElementById("searchBox");
if(searchBox) {
  searchBox.oninput = (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = allItems.filter(item => 
      item.name.toLowerCase().includes(query) ||
      item.desc.toLowerCase().includes(query) ||
      item.loc.toLowerCase().includes(query)
    );
    displayItems(filtered);
  };
}

// LOGOUT
document.getElementById("logoutBtn").onclick = async () => {
  try {
    await signOut(auth);
    location.href = "login.html";
  } catch(error) {
    alert("Error signing out: " + error.message);
  }
};
