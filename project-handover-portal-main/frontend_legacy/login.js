const API_BASE_URL = "http://127.0.0.1:8000";

document.querySelector("form").addEventListener("submit", async function(e) {
  e.preventDefault();

  const username = document.querySelector("#username").value;
  const password = document.querySelector("#password").value;

  try {
    const res = await fetch(API_BASE_URL + "/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (!res.ok) {
      alert("Login failed");
      return;
    }

    localStorage.setItem("token", data.access_token);
    // Add logic to save role as well if API provides it since script.js uses localStorage.getItem("role")
    if (data.role) {
      localStorage.setItem("role", data.role);
    }
    if (data.username) {
      localStorage.setItem("username", data.username);
    }

    window.location.href = "index.html";

  } catch (err) {
    console.error(err);
    alert("Backend not reachable");
  }
});
