let currentUser = null;

// ------------------ Password Toggle ------------------
const togglePasswordBtn = document.getElementById("togglePassword");
if (togglePasswordBtn) {
  togglePasswordBtn.addEventListener("click", () => {
    const pwd = document.getElementById("password");
    if (pwd.type === "password") {
      pwd.type = "text";
      togglePasswordBtn.textContent = "Hide";
    } else {
      pwd.type = "password";
      togglePasswordBtn.textContent = "Show";
    }
  });
}

// ------------------ Register ------------------
const registerBtn = document.getElementById("registerBtn");
if (registerBtn) {
  registerBtn.addEventListener("click", async () => {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    if (!username || !password) {
      document.getElementById("authMsg").innerText = "Please enter username and password.";
      return;
    }
    const res = await fetch("/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    document.getElementById("authMsg").innerText = data.message || data.error;
  });
}

// ------------------ Login ------------------
const loginBtn = document.getElementById("loginBtn");
if (loginBtn) {
  loginBtn.addEventListener("click", async () => {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    if (!username || !password) {
      document.getElementById("authMsg").innerText = "Please enter username and password.";
      return;
    }

    const res = await fetch("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();

    if (data.username) {
      currentUser = data.username;
      document.getElementById("authDiv").classList.add("d-none");
      document.getElementById("discussionDiv").classList.remove("d-none");
      document.getElementById("welcomeMsg").innerHTML = `<h5>Welcome, ${currentUser}!</h5>`;
      loadThreads();
    } else {
      document.getElementById("authMsg").innerText = data.error;
    }
  });
}

// ------------------ Threads (Posts) ------------------
async function loadThreads() {
  const res = await fetch("/threads");
  const threads = await res.json();

  const postsDiv = document.getElementById("posts");
  postsDiv.innerHTML = "";

  threads.forEach(t => {
    const card = document.createElement("div");
    card.className = "card mb-3";
    card.innerHTML = `
      <div class="card-body">
        <h5 class="card-title">${t.title}</h5>
        <h6 class="card-subtitle mb-2 text-muted">by ${t.author}</h6>
        <button class="btn btn-sm btn-danger me-2" onclick="deleteThread('${t._id}')">Delete</button>
        <a href="thread.html?id=${t._id}" class="btn btn-sm btn-outline-primary">View</a>
      </div>
    `;
    postsDiv.appendChild(card);
  });
}

const postBtn = document.getElementById("postBtn");
if (postBtn) {
  postBtn.addEventListener("click", async () => {
    const title = document.getElementById("postInput").value.trim();
    if (!title) return;

    await fetch("/threads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, author: currentUser }),
    });

    document.getElementById("postInput").value = "";
    loadThreads();
  });
}

async function deleteThread(id) {
  const res = await fetch(`/threads/${id}`, { method: "DELETE" });
  const data = await res.json();
  alert(data.message || data.error);
  loadThreads();
}
