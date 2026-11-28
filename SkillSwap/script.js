/* ============================================================
   SkillSwap - Main JavaScript
   Simple, beginner-friendly code with comments.
   Uses localStorage to save data (no database needed).
============================================================== */

// ------------------------------------------------------------------
// 1. DATA STORAGE KEYS (names used in localStorage)
// ------------------------------------------------------------------
const STORAGE_KEYS = {
  USERS: 'skillswap_users',      // all registered users
  REQUESTS: 'skillswap_requests', // all exchange requests
  CURRENT_USER: 'skillswap_current_user' // id of logged-in user
};

// ------------------------------------------------------------------
// 2. SAMPLE DATA (so the app works immediately for demonstration)
// ------------------------------------------------------------------
// These students are created only if no users exist yet.
const SAMPLE_USERS = [
  {
    id: 'user_1',
    name: 'Rahul Sharma',
    email: 'rahul@college.edu',
    password: '123456',
    college: 'Tech University',
    bio: 'I love coding and building web applications. Happy to teach programming!',
    teachSkills: ['C Programming', 'Python', 'Java'],
    learnSkills: ['Web Development', 'Graphic Designing'],
    createdAt: new Date().toISOString()
  },
  {
    id: 'user_2',
    name: 'Priya Patel',
    email: 'priya@college.edu',
    password: '123456',
    college: 'City College',
    bio: 'Design and UI/UX enthusiast. I want to learn programming from scratch.',
    teachSkills: ['Graphic Designing', 'UI/UX Design', 'Photography'],
    learnSkills: ['C Programming', 'Web Development'],
    createdAt: new Date().toISOString()
  },
  {
    id: 'user_3',
    name: 'Amit Singh',
    email: 'amit@college.edu',
    password: '123456',
    college: 'Tech University',
    bio: 'AI and machine learning student. I can teach Python and AI concepts.',
    teachSkills: ['Python', 'Artificial Intelligence', 'Machine Learning'],
    learnSkills: ['Video Editing', 'Communication Skills'],
    createdAt: new Date().toISOString()
  },
  {
    id: 'user_4',
    name: 'Sneha Reddy',
    email: 'sneha@college.edu',
    password: '123456',
    college: 'City College',
    bio: 'Photography and video editing lover. Want to learn AI and Web Development.',
    teachSkills: ['Photography', 'Video Editing', 'Communication Skills'],
    learnSkills: ['Artificial Intelligence', 'Web Development', 'Python'],
    createdAt: new Date().toISOString()
  }
];

// ------------------------------------------------------------------
// 3. HELPER FUNCTIONS (simple, reusable)
// ------------------------------------------------------------------

// Get data from localStorage, with a default value if nothing saved
function getStorage(key, defaultValue) {
  const raw = localStorage.getItem(key);
  if (raw === null) {
    return defaultValue;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    return defaultValue;
  }
}

// Save data to localStorage
function setStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Create a simple unique ID using timestamp + random number
function generateId() {
  return 'id_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
}

// Track which forms/tabs already have event listeners attached
// This prevents adding the same listener multiple times when pages refresh
const initializedForms = new Set();
const initializedTabs = new Set();

// Get the currently logged-in user object
function getCurrentUser() {
  const users = getStorage(STORAGE_KEYS.USERS, []);
  const currentId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  if (!currentId) {
    return null;
  }
  return users.find(u => u.id === currentId) || null;
}

// Show a message box (alert) on the page
function showAlert(message, type = 'info') {
  // Remove any existing alert
  const existing = document.querySelector('.alert');
  if (existing) {
    existing.remove();
  }

  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.textContent = message;

  // Insert alert at top of main content if it exists, else at body top
  const main = document.querySelector('main') || document.body;
  main.insertBefore(alert, main.firstChild);

  // Remove alert automatically after 5 seconds
  setTimeout(() => {
    alert.remove();
  }, 5000);
}

// ------------------------------------------------------------------
// 4. SEED SAMPLE DATA (only if no users exist yet)
// ------------------------------------------------------------------
function seedSampleData() {
  const users = getStorage(STORAGE_KEYS.USERS, null);
  if (users === null) {
    setStorage(STORAGE_KEYS.USERS, SAMPLE_USERS);
    setStorage(STORAGE_KEYS.REQUESTS, []);
  }
}

// ------------------------------------------------------------------
// 5. AUTHENTICATION (Signup / Login / Logout)
// ------------------------------------------------------------------

// Sign up a new user
function signup(name, email, password, college) {
  const users = getStorage(STORAGE_KEYS.USERS, []);

  // Check if email already exists
  const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return { success: false, message: 'An account with this email already exists.' };
  }

  const newUser = {
    id: generateId(),
    name: name,
    email: email,
    password: password, // NOTE: In a real app, never store plain passwords!
    college: college,
    bio: '',
    teachSkills: [],
    learnSkills: [],
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  setStorage(STORAGE_KEYS.USERS, users);

  // Log the user in automatically
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, newUser.id);

  return { success: true, message: 'Account created successfully!', user: newUser };
}

// Login an existing user
function login(email, password) {
  const users = getStorage(STORAGE_KEYS.USERS, []);

  const user = users.find(
    u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!user) {
    return { success: false, message: 'Invalid email or password.' };
  }

  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, user.id);
  return { success: true, message: 'Welcome back, ' + user.name + '!', user: user };
}

// Logout the current user
function logout() {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  showAlert('You have been logged out.', 'info');
  redirectTo('index.html');
}

// Redirect to another page
function redirectTo(page) {
  window.location.href = page;
}

// Check if user is logged in; if not, send to login page
function requireAuth() {
  const user = getCurrentUser();
  if (!user) {
    redirectTo('login.html');
  }
  return user;
}

// ------------------------------------------------------------------
// 6. PROFILE & SKILLS
// ------------------------------------------------------------------

// Update the logged-in user's profile (bio, college)
function updateProfile(updates) {
  const users = getStorage(STORAGE_KEYS.USERS, []);
  const currentId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  const userIndex = users.findIndex(u => u.id === currentId);

  if (userIndex === -1) {
    return { success: false, message: 'User not found.' };
  }

  users[userIndex] = { ...users[userIndex], ...updates };
  setStorage(STORAGE_KEYS.USERS, users);
  return { success: true, message: 'Profile updated successfully.' };
}

// Add a skill to either teach or learn list
function addSkill(type, skillName) {
  if (!skillName || skillName.trim() === '') {
    return { success: false, message: 'Please enter a skill name.' };
  }

  skillName = skillName.trim();
  const users = getStorage(STORAGE_KEYS.USERS, []);
  const currentId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  const userIndex = users.findIndex(u => u.id === currentId);

  if (userIndex === -1) {
    return { success: false, message: 'User not found.' };
  }

  const user = users[userIndex];
  const list = type === 'teach' ? user.teachSkills : user.learnSkills;

  // Avoid duplicates
  if (list.includes(skillName)) {
    return { success: false, message: 'You already have this skill.' };
  }

  list.push(skillName);
  setStorage(STORAGE_KEYS.USERS, users);
  return { success: true, message: 'Skill added!' };
}

// Remove a skill from teach or learn list
function removeSkill(type, skillName) {
  const users = getStorage(STORAGE_KEYS.USERS, []);
  const currentId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  const userIndex = users.findIndex(u => u.id === currentId);

  if (userIndex === -1) {
    return { success: false, message: 'User not found.' };
  }

  const user = users[userIndex];
  const list = type === 'teach' ? user.teachSkills : user.learnSkills;
  const index = list.indexOf(skillName);

  if (index === -1) {
    return { success: false, message: 'Skill not found.' };
  }

  list.splice(index, 1);
  setStorage(STORAGE_KEYS.USERS, users);
  return { success: true, message: 'Skill removed.' };
}

// ------------------------------------------------------------------
// 7. SKILL MATCHING
// ------------------------------------------------------------------
// Find users who can exchange skills with the current user.
// A match means: current user can teach something the other wants to learn,
// AND the other user can teach something the current user wants to learn.
function findMatches() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    return [];
  }

  const users = getStorage(STORAGE_KEYS.USERS, []);
  const matches = [];

  users.forEach(other => {
    if (other.id === currentUser.id) {
      return; // skip self
    }

    // Skills current user can teach that the other wants to learn
    const canTeachThem = currentUser.teachSkills.filter(s =>
      other.learnSkills.includes(s)
    );

    // Skills the other can teach that current user wants to learn
    const theyCanTeachYou = other.teachSkills.filter(s =>
      currentUser.learnSkills.includes(s)
    );

    // It's a match only if both can teach something the other wants
    if (canTeachThem.length > 0 && theyCanTeachYou.length > 0) {
      matches.push({
        user: other,
        canTeachThem: canTeachThem,
        theyCanTeachYou: theyCanTeachYou
      });
    }
  });

  return matches;
}

// ------------------------------------------------------------------
// 8. EXCHANGE REQUESTS
// ------------------------------------------------------------------

// Send a skill exchange request to another user
function sendRequest(receiverId, skillName) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    return { success: false, message: 'Please log in to send requests.' };
  }

  const requests = getStorage(STORAGE_KEYS.REQUESTS, []);

  // Prevent duplicate pending request
  const alreadyExists = requests.find(
    r => r.senderId === currentUser.id &&
      r.receiverId === receiverId &&
      r.status === 'pending'
  );
  if (alreadyExists) {
    return { success: false, message: 'You already sent a pending request to this student.' };
  }

  const newRequest = {
    id: generateId(),
    senderId: currentUser.id,
    senderName: currentUser.name,
    receiverId: receiverId,
    skill: skillName,
    status: 'pending', // pending / accepted / rejected
    createdAt: new Date().toISOString()
  };

  requests.push(newRequest);
  setStorage(STORAGE_KEYS.REQUESTS, requests);
  return { success: true, message: 'Request sent!' };
}

// Accept a request
function acceptRequest(requestId) {
  return updateRequestStatus(requestId, 'accepted');
}

// Reject a request
function rejectRequest(requestId) {
  return updateRequestStatus(requestId, 'rejected');
}

function updateRequestStatus(requestId, newStatus) {
  const requests = getStorage(STORAGE_KEYS.REQUESTS, []);
  const request = requests.find(r => r.id === requestId);

  if (!request) {
    return { success: false, message: 'Request not found.' };
  }

  if (request.status !== 'pending') {
    return { success: false, message: 'Request already processed.' };
  }

  request.status = newStatus;
  setStorage(STORAGE_KEYS.REQUESTS, requests);
  return { success: true, message: 'Request ' + newStatus + '.' };
}

// Get requests received by current user (with status pending)
function getReceivedRequests() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    return [];
  }
  const requests = getStorage(STORAGE_KEYS.REQUESTS, []);
  return requests.filter(r => r.receiverId === currentUser.id);
}

// Get requests sent by current user
function getSentRequests() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    return [];
  }
  const requests = getStorage(STORAGE_KEYS.REQUESTS, []);
  return requests.filter(r => r.senderId === currentUser.id);
}

// ------------------------------------------------------------------
// 9. PAGE INITIALIZATION
// ------------------------------------------------------------------
// This runs when any page loads. It decides what to do based on the page.
function initPage() {
  seedSampleData();

  const page = window.location.pathname.split('/').pop() || 'index.html';

  // --- Navbar login/logout link (works on every page) ---
  updateNavbar();

  // --- HOME PAGE ---
  if (page === 'index.html') {
    initHomePage();
  }

  // --- SIGNUP PAGE ---
  if (page === 'signup.html') {
    initSignupPage();
  }

  // --- LOGIN PAGE ---
  if (page === 'login.html') {
    initLoginPage();
  }

  // --- PROFILE PAGE ---
  if (page === 'profile.html') {
    requireAuth();
    initProfilePage();
  }

  // --- EXPLORE PAGE ---
  if (page === 'explore.html') {
    requireAuth();
    initExplorePage();
  }

  // --- MATCHES PAGE ---
  if (page === 'matches.html') {
    requireAuth();
    initMatchesPage();
  }

  // --- REQUESTS PAGE ---
  if (page === 'requests.html') {
    requireAuth();
    initRequestsPage();
  }

  // --- DASHBOARD PAGE ---
  if (page === 'dashboard.html') {
    requireAuth();
    initDashboardPage();
  }
}

// Update the navbar to show Login/Signup or Profile/Logout
function updateNavbar() {
  const user = getCurrentUser();
  const loginLink = document.getElementById('nav-login');
  const signupLink = document.getElementById('nav-signup');
  const profileLink = document.getElementById('nav-profile');
  const logoutLink = document.getElementById('nav-logout');

  if (user) {
    // User is logged in
    if (loginLink) loginLink.classList.add('hidden');
    if (signupLink) signupLink.classList.add('hidden');
    if (profileLink) profileLink.classList.remove('hidden');
    if (logoutLink) logoutLink.classList.remove('hidden');
  } else {
    // Not logged in
    if (loginLink) loginLink.classList.remove('hidden');
    if (signupLink) signupLink.classList.remove('hidden');
    if (profileLink) profileLink.classList.add('hidden');
    if (logoutLink) logoutLink.classList.add('hidden');
  }
}

// ------------------------------------------------------------------
// 10. INDIVIDUAL PAGE INITIALIZERS
// ------------------------------------------------------------------

function initHomePage() {
  // Home page is mostly static. Nothing dynamic needed here.
  // The Get Started / Explore buttons just navigate.
}

function initSignupPage() {
  const form = document.getElementById('signup-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const college = document.getElementById('college').value.trim();

    if (!name || !email || !password || !college) {
      showAlert('Please fill in all fields.', 'error');
      return;
    }

    const result = signup(name, email, password, college);

    if (result.success) {
      showAlert(result.message, 'success');
      setTimeout(() => redirectTo('dashboard.html'), 1000);
    } else {
      showAlert(result.message, 'error');
    }
  });
}

function initLoginPage() {
  const form = document.getElementById('login-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!email || !password) {
      showAlert('Please enter email and password.', 'error');
      return;
    }

    const result = login(email, password);

    if (result.success) {
      showAlert(result.message, 'success');
      setTimeout(() => redirectTo('dashboard.html'), 1000);
    } else {
      showAlert(result.message, 'error');
    }
  });
}

function initProfilePage() {
  const user = getCurrentUser();

  // Fill in profile details
  const nameEl = document.getElementById('profile-name');
  const collegeEl = document.getElementById('profile-college');
  const bioEl = document.getElementById('profile-bio');
  const avatarEl = document.getElementById('profile-avatar');

  if (nameEl) nameEl.textContent = user.name;
  if (collegeEl) collegeEl.textContent = user.college;
  if (bioEl) bioEl.textContent = user.bio || 'No introduction yet.';
  if (avatarEl) {
    avatarEl.textContent = user.name.charAt(0).toUpperCase();
  }

  // Render teach and learn skills
  renderSkills('teach-skills-list', user.teachSkills, 'teach');
  renderSkills('learn-skills-list', user.learnSkills, 'learn');

  // Add skill forms (attach listeners only once)
  if (!initializedForms.has('add-teach-form')) {
    setupAddSkillForm('add-teach-form', 'new-teach-skill', 'teach');
    initializedForms.add('add-teach-form');
  }
  if (!initializedForms.has('add-learn-form')) {
    setupAddSkillForm('add-learn-form', 'new-learn-skill', 'learn');
    initializedForms.add('add-learn-form');
  }

  // Bio update form
  const bioForm = document.getElementById('bio-form');
  if (bioForm) {
    bioForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const bio = document.getElementById('bio-input').value.trim();
      const result = updateProfile({ bio: bio });
      showAlert(result.message, result.success ? 'success' : 'error');
      if (result.success) {
        document.getElementById('profile-bio').textContent = bio;
        document.getElementById('bio-input').value = bio;
      }
    });
  }
}

// Render a list of skills as tags with remove buttons
function renderSkills(containerId, skills, type) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '';

  if (skills.length === 0) {
    container.innerHTML = '<p class="empty-state">No skills added yet.</p>';
    return;
  }

  skills.forEach(function (skill) {
    const tag = document.createElement('div');
    tag.className = 'skill-tag';
    tag.innerHTML = skill + '<button type="button" class="remove-skill" onclick="removeSkillHandler(\'' + type + '\', \'' + skill.replace(/'/g, "\\'") + '\')">&times;</button>';
    container.appendChild(tag);
  });
}

// Handler for removing a skill (called from HTML onclick)
function removeSkillHandler(type, skillName) {
  const result = removeSkill(type, skillName);
  showAlert(result.message, result.success ? 'success' : 'error');
  if (result.success) {
    refreshProfileSkills(); // refresh profile list
  }
}

// Setup the "add skill" form
function setupAddSkillForm(formId, inputId, type) {
  const form = document.getElementById(formId);
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const input = document.getElementById(inputId);
    const skillName = input.value.trim();

    const result = addSkill(type, skillName);
    showAlert(result.message, result.success ? 'success' : 'error');

    if (result.success) {
      input.value = '';
      refreshProfileSkills(); // refresh to show new skill
    }
  });
}

// Refresh only the skill lists (without re-attaching form listeners)
function refreshProfileSkills() {
  const user = getCurrentUser();
  if (!user) return;
  renderSkills('teach-skills-list', user.teachSkills, 'teach');
  renderSkills('learn-skills-list', user.learnSkills, 'learn');
}

function initExplorePage() {
  // All skills available in the platform (with categories)
  const allSkills = [
    { name: 'C Programming', category: 'Programming', icon: '💻' },
    { name: 'Python', category: 'Programming', icon: '🐍' },
    { name: 'Java', category: 'Programming', icon: '☕' },
    { name: 'JavaScript', category: 'Web Development', icon: '🌐' },
    { name: 'HTML & CSS', category: 'Web Development', icon: '📄' },
    { name: 'React', category: 'Web Development', icon: '⚛️' },
    { name: 'Artificial Intelligence', category: 'Artificial Intelligence', icon: '🤖' },
    { name: 'Machine Learning', category: 'Artificial Intelligence', icon: '🧠' },
    { name: 'Data Science', category: 'Artificial Intelligence', icon: '📊' },
    { name: 'Graphic Designing', category: 'Graphic Designing', icon: '🎨' },
    { name: 'UI/UX Design', category: 'Graphic Designing', icon: '🖌️' },
    { name: 'Photography', category: 'Photography', icon: '📸' },
    { name: 'Video Editing', category: 'Video Editing', icon: '🎬' },
    { name: 'Communication Skills', category: 'Communication Skills', icon: '🗣️' },
    { name: 'Public Speaking', category: 'Communication Skills', icon: '🎤' }
  ];

  const categories = [
    'Programming', 'Web Development', 'Artificial Intelligence',
    'Graphic Designing', 'Photography', 'Communication Skills', 'Video Editing'
  ];

  const searchInput = document.getElementById('explore-search');
  const resultsContainer = document.getElementById('explore-results');
  const categoryContainer = document.getElementById('category-list');

  // Render category cards
  function renderCategories(filteredSkills) {
    categoryContainer.innerHTML = '';
    categories.forEach(function (cat) {
      const count = filteredSkills.filter(s => s.category === cat).length;
      const card = document.createElement('div');
      card.className = 'category-card';
      card.innerHTML =
        '<div class="category-icon">' + getCatIcon(cat) + '</div>' +
        '<h3>' + cat + '</h3>' +
        '<p>' + count + ' skills</p>';
      card.onclick = function () {
        filterByCategory(cat);
      };
      categoryContainer.appendChild(card);
    });
  }

  function getCatIcon(cat) {
    const icons = {
      'Programming': '💻',
      'Web Development': '🌐',
      'Artificial Intelligence': '🤖',
      'Graphic Designing': '🎨',
      'Photography': '📸',
      'Communication Skills': '🗣️',
      'Video Editing': '🎬'
    };
    return icons[cat] || '⭐';
  }

  // Render skill cards
  function renderSkillsList(skills) {
    resultsContainer.innerHTML = '';

    if (skills.length === 0) {
      resultsContainer.innerHTML = '<p class="empty-state">No skills found.</p>';
      return;
    }

    skills.forEach(function (skill) {
      const card = document.createElement('div');
      card.className = 'skill-card';
      card.innerHTML =
        '<div class="skill-card-header">' +
        '<h3>' + skill.name + '</h3>' +
        '<span class="skill-category-badge">' + skill.category + '</span>' +
        '</div>' +
        '<div class="skill-card-body">' +
        '<p>Students who can teach <strong>' + skill.name + '</strong> are available to swap with you.</p>' +
        '<div class="skill-teaches">' +
        '<span class="skill-label">Category</span>' +
        '<span class="skill-value">' + skill.category + '</span>' +
        '</div>' +
        '</div>';
      resultsContainer.appendChild(card);
    });
  }

  function filterByCategory(cat) {
    const filtered = allSkills.filter(s => s.category === cat);
    renderCategories(filtered);
    renderSkillsList(filtered);
  }

  // Search functionality
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      const term = searchInput.value.toLowerCase();
      const filtered = allSkills.filter(s =>
        s.name.toLowerCase().includes(term) ||
        s.category.toLowerCase().includes(term)
      );
      renderCategories(filtered);
      renderSkillsList(filtered);
    });
  }

  renderCategories(allSkills);
  renderSkillsList(allSkills);
}

function initMatchesPage() {
  const matches = findMatches();
  const container = document.getElementById('matches-list');
  const intro = document.getElementById('matches-intro');

  if (!container) return;

  if (matches.length === 0) {
    container.innerHTML =
      '<div class="no-matches">' +
      '<h3>No matches found yet</h3>' +
      '<p>Add skills you can teach and skills you want to learn in your profile to find matches!</p>' +
      '</div>';
    if (intro) intro.classList.add('hidden');
    return;
  }

  if (intro) intro.classList.remove('hidden');

  container.innerHTML = '';
  matches.forEach(function (match) {
    const other = match.user;

    // Build the "why match" reason text
    const teachThemText = match.canTeachThem.join(', ');
    const theyTeachYouText = match.theyCanTeachYou.join(', ');
    const reason = 'You can teach them ' + teachThemText + ', and they can teach you ' + theyTeachYouText + '.';

    const card = document.createElement('div');
    card.className = 'match-card';
    card.innerHTML =
      '<div class="match-header">' +
      '<div class="match-avatar">' + other.name.charAt(0).toUpperCase() + '</div>' +
      '<div class="match-info">' +
      '<h3>' + other.name + '</h3>' +
      '<p>' + other.college + '</p>' +
      '</div>' +
      '</div>' +
      '<div class="match-reason">' + reason + '</div>' +
      '<div class="match-actions">' +
      '<button class="btn btn-primary btn-sm" onclick="sendRequestHandler(\'' + other.id + '\', \'' + match.theyCanTeachYou[0].replace(/'/g, "\\'") + '\')">Send Request</button>' +
      '</div>';

    container.appendChild(card);
  });
}

// Handler for sending request from matches page
function sendRequestHandler(receiverId, skillName) {
  const result = sendRequest(receiverId, skillName);
  showAlert(result.message, result.success ? 'success' : 'error');
  if (result.success) {
    setTimeout(() => initMatchesPage(), 800); // refresh matches
  }
}

function initRequestsPage() {
  const received = getReceivedRequests();
  const sent = getSentRequests();

  renderRequests('received-requests-list', received, 'received');
  renderRequests('sent-requests-list', sent, 'sent');

  // Tab switching
  const tabBtns = document.querySelectorAll('.tab-btn');
  const receivedPanel = document.getElementById('received-tab');
  const sentPanel = document.getElementById('sent-tab');

  function showTab(tab) {
    tabBtns.forEach(b => b.classList.remove('active'));
    if (tab === 'received') {
      document.getElementById('tab-received').classList.add('active');
      if (receivedPanel) receivedPanel.classList.remove('hidden');
      if (sentPanel) sentPanel.classList.add('hidden');
    } else {
      document.getElementById('tab-sent').classList.add('active');
      if (receivedPanel) receivedPanel.classList.add('hidden');
      if (sentPanel) sentPanel.classList.remove('hidden');
    }
  }

  // Tab switching (attach listeners only once)
  if (!initializedTabs.has('requests-tabs')) {
    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        showTab(btn.dataset.tab);
      });
    });
    initializedTabs.add('requests-tabs');
  }

  // Show received by default
  showTab('received');
}

// Render a list of request cards
function renderRequests(containerId, requests, type) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '';

  if (requests.length === 0) {
    const msg = type === 'received' ? 'No incoming requests.' : 'You have not sent any requests.';
    container.innerHTML = '<p class="empty-state">' + msg + '</p>';
    return;
  }

  requests.forEach(function (req) {
    const card = document.createElement('div');
    card.className = 'request-card' + (type === 'sent' ? ' sent-requests' : '');

    let statusClass = 'status-' + req.status;
    let actionsHtml = '';

    if (type === 'received' && req.status === 'pending') {
      actionsHtml =
        '<button class="btn btn-success btn-sm" onclick="acceptRequestHandler(\'' + req.id + '\')">Accept</button>' +
        '<button class="btn btn-danger btn-sm" onclick="rejectRequestHandler(\'' + req.id + '\')">Reject</button>';
    } else {
      actionsHtml =
        '<span class="request-status ' + statusClass + '">' + req.status + '</span>';
    }

    card.innerHTML =
      '<div class="request-header">' +
      '<h3>' + req.senderName + '</h3>' +
      '</div>' +
      '<p><strong>Skill:</strong> ' + req.skill + '</p>' +
      '<p><strong>Status:</strong> <span class="request-status ' + statusClass + '">' + req.status + '</span></p>' +
      '<div class="request-actions">' + actionsHtml + '</div>';

    container.appendChild(card);
  });
}

function acceptRequestHandler(requestId) {
  const result = acceptRequest(requestId);
  showAlert(result.message, result.success ? 'success' : 'error');
  if (result.success) {
    initRequestsPage();
  }
}

function rejectRequestHandler(requestId) {
  const result = rejectRequest(requestId);
  showAlert(result.message, result.success ? 'success' : 'error');
  if (result.success) {
    initRequestsPage();
  }
}

function initDashboardPage() {
  const user = getCurrentUser();

  // Welcome message
  const welcomeName = document.getElementById('dashboard-welcome-name');
  if (welcomeName) {
    welcomeName.textContent = user.name;
  }

  // My profile summary
  document.getElementById('dash-name').textContent = user.name;
  document.getElementById('dash-college').textContent = user.college;
  document.getElementById('dash-bio').textContent = user.bio || 'No introduction yet.';

  // Skills I can teach
  renderDashSkills('dash-teach-skills', user.teachSkills);
  // Skills I want to learn
  renderDashSkills('dash-learn-skills', user.learnSkills);

  // Suggested matches
  const matches = findMatches();
  const matchesContainer = document.getElementById('dash-matches');
  if (matches.length === 0) {
    matchesContainer.innerHTML = '<p class="empty-state">No suggested matches yet. Complete your profile to see matches!</p>';
  } else {
    matchesContainer.innerHTML = '';
    matches.slice(0, 3).forEach(function (match) {
      const other = match.user;
      const reason = 'Teach ' + match.canTeachThem.join(', ') + ' • Learn ' + match.theyCanTeachYou.join(', ');
      const div = document.createElement('div');
      div.className = 'skill-item';
      div.title = reason;
      div.innerHTML = other.name;
      matchesContainer.appendChild(div);
    });
  }

  // My requests (received, pending count)
  const received = getReceivedRequests();
  const pendingReceived = received.filter(r => r.status === 'pending');
  const requestsContainer = document.getElementById('dash-requests');
  if (pendingReceived.length === 0) {
    requestsContainer.innerHTML = '<p class="empty-state">No pending requests.</p>';
  } else {
    requestsContainer.innerHTML = '';
    pendingReceived.forEach(function (req) {
      const div = document.createElement('div');
      div.className = 'skill-item';
      div.title = 'Skill: ' + req.skill;
      div.innerHTML = req.senderName;
      requestsContainer.appendChild(div);
    });
  }
}

function renderDashSkills(containerId, skills) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';
  if (skills.length === 0) {
    container.innerHTML = '<p class="empty-state">No skills added.</p>';
    return;
  }
  skills.forEach(function (skill) {
    const div = document.createElement('div');
    div.className = 'skill-item';
    div.textContent = skill;
    container.appendChild(div);
  });
}

// ------------------------------------------------------------------
// 11. START THE APP
// ------------------------------------------------------------------
// Run initPage when the page finishes loading
window.addEventListener('DOMContentLoaded', function () {
  initPage();
});
