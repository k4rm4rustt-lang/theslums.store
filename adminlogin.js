// login/adminlogin.js
const adminModal = document.getElementById("adminModal");
const closeBtn = document.querySelector("#adminModal .closeBtn");
const adminUsername = document.getElementById("adminUsername");
const adminPassword = document.getElementById("adminPassword");
const adminLoginBtn = document.getElementById("adminLoginBtn");
const adminStatus = document.getElementById("adminStatus");
const managementSection = document.getElementById("managementSection");

let currentAdmin = null;

// Open modal with Alt+0
document.addEventListener("keydown", e => {
  if(e.altKey && (e.key === "0" || e.code === "Digit0")) {
    e.preventDefault();
    adminModal.style.display = "flex";
  }
});

// Close modal with X
closeBtn.addEventListener("click", () => adminModal.style.display = "none");

// Close modal by clicking outside
adminModal.addEventListener("click", e => {
  if(e.target === adminModal) adminModal.style.display = "none";
});

// Admin login
adminLoginBtn.addEventListener("click", () => {
  const username = adminUsername.value.trim();
  const password = adminPassword.value.trim();
  const admin = ADMINS.find(a => a.username === username && a.password === password);

  if(admin) {
    currentAdmin = admin;
    adminStatus.style.color = "lime";
    adminStatus.textContent = "Login successful!";
    adminModal.style.display = "none";

    // Show management section if role is Management
    if(admin.role.toLowerCase() === "management") {
      managementSection.style.display = "block";
    }
  } else {
    adminStatus.style.color = "red";
    adminStatus.textContent = "Invalid username/password";
  }

  adminUsername.value = "";
  adminPassword.value = "";
});
