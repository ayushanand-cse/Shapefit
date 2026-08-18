/**
 * ShapeFit - Page 4: Community Leaderboard, Head-to-Head Comparison & Social Story Sharing
 */

document.addEventListener('DOMContentLoaded', () => {
  // Load User Profile from LocalStorage
  const userProfile = JSON.parse(localStorage.getItem('shapefit_user')) || {
    name: 'Rahul Sharma',
    itRole: 'Software Engineer (Frontend/Fullstack)',
    dietPreference: 'egg_veg',
    dietName: 'Eggitarian (Egg + Indian Veg)'
  };

  // Mock Leaderboard Data (IT Professionals)
  const leaderboardData = [
    { rank: 1, name: 'Ananya Roy', role: 'DevOps Architect', streak: 42, workouts: 84, postureScore: 98, diet: 'Pure Indian Veg', avatar: '👩‍💻', isUser: false },
    { rank: 2, name: 'Vikram Patel', role: 'Fullstack Engineer', streak: 35, workouts: 70, postureScore: 95, diet: 'Eggitarian', avatar: '👨‍💻', isUser: false },
    { rank: 3, name: 'Siddharth Nair', role: 'Data Scientist', streak: 28, workouts: 56, postureScore: 92, diet: 'Non-Veg + Veg', avatar: '📊', isUser: false },
    { rank: 4, name: userProfile.name || 'Rahul Sharma', role: userProfile.itRole || 'Software Engineer', streak: 14, workouts: 28, postureScore: 88, diet: getDietName(userProfile.dietPreference), avatar: '💻', isUser: true },
    { rank: 5, name: 'Priya Iyer', role: 'UI/UX Designer', streak: 12, workouts: 24, postureScore: 86, diet: 'Pure Indian Veg', avatar: '🎨', isUser: false },
    { rank: 6, name: 'Arjun Mehta', role: 'QA Automation Lead', streak: 10, workouts: 20, postureScore: 84, diet: 'Eggitarian', avatar: '⚡', isUser: false },
    { rank: 7, name: 'Neha Gupta', role: 'Product Manager', streak: 8, workouts: 16, postureScore: 82, diet: 'Non-Veg + Veg', avatar: '📱', isUser: false }
  ];

  // DOM Elements
  const userRankBadge = document.getElementById('userRankBadge');
  const userStreakDisplay = document.getElementById('userStreakDisplay');
  const leaderboardTableBody = document.getElementById('leaderboardTableBody');
  const roleFilterSelect = document.getElementById('roleFilterSelect');
  
  // Story Generator Preview Elements
  const storyName = document.getElementById('storyName');
  const storyRole = document.getElementById('storyRole');
  const storyStreak = document.getElementById('storyStreak');
  const storyWorkouts = document.getElementById('storyWorkouts');
  const storyDiet = document.getElementById('storyDiet');
  const storyScore = document.getElementById('storyScore');

  // Populate User Highlights
  if (userRankBadge) userRankBadge.textContent = '#4 out of 1,280 IT Pros';
  if (userStreakDisplay) userStreakDisplay.textContent = '14 Days';

  // Initial Leaderboard & Story Card Render
  renderLeaderboard(leaderboardData);
  updateStoryPreview();

  // Role Filter Listener
  if (roleFilterSelect) {
    roleFilterSelect.addEventListener('change', (e) => {
      const selectedRole = e.target.value;
      if (selectedRole === 'all') {
        renderLeaderboard(leaderboardData);
      } else {
        const filtered = leaderboardData.filter(item => item.role.toLowerCase().includes(selectedRole.toLowerCase()) || item.isUser);
        renderLeaderboard(filtered);
      }
    });
  }

  /**
   * Renders Leaderboard List
   */
  function renderLeaderboard(data) {
    if (!leaderboardTableBody) return;

    let html = '';
    data.forEach((row, index) => {
      const rankBadgeClass = row.rank === 1 ? 'rank-gold' : (row.rank === 2 ? 'rank-silver' : (row.rank === 3 ? 'rank-bronze' : ''));
      const rowHighlightClass = row.isUser ? 'user-row-highlight' : '';

      html += `
        <tr class="${rowHighlightClass}">
          <td>
            <span class="rank-badge ${rankBadgeClass}">#${row.rank}</span>
          </td>
          <td>
            <div class="table-user-info">
              <span class="user-avatar">${row.avatar}</span>
              <div>
                <div class="user-name-title">
                  ${escapeHtml(row.name)} ${row.isUser ? '<span class="you-tag">YOU</span>' : ''}
                </div>
                <div class="user-sub-role">${escapeHtml(row.role)}</div>
              </div>
            </div>
          </td>
          <td>
            <span class="streak-flame"><i class="fas fa-fire"></i> ${row.streak} Days</span>
          </td>
          <td>${row.workouts} Workouts</td>
          <td>
            <div class="score-progress-box">
              <span style="font-weight: 700; color: var(--accent-green);">${row.postureScore}%</span>
              <div class="mini-score-bar">
                <div class="mini-score-fill" style="width: ${row.postureScore}%;"></div>
              </div>
            </div>
          </td>
          <td><span class="diet-pill">${row.diet}</span></td>
          <td>
            <button type="button" class="btn-compare-sm" onclick="compareWithUser(${row.rank - 1})">
              <i class="fas fa-arrows-left-right"></i> Compare
            </button>
          </td>
        </tr>
      `;
    });

    leaderboardTableBody.innerHTML = html;
  }

  /**
   * Updates Social Story Preview Card
   */
  function updateStoryPreview() {
    if (storyName) storyName.textContent = userProfile.name || 'Rahul Sharma';
    if (storyRole) storyRole.textContent = userProfile.itRole || 'Software Engineer';
    if (storyStreak) storyStreak.textContent = '14';
    if (storyWorkouts) storyWorkouts.textContent = '28';
    if (storyDiet) storyDiet.textContent = getDietName(userProfile.dietPreference);
    if (storyScore) storyScore.textContent = '88%';
  }

  // Global compare handler
  window.compareWithUser = function(dataIdx) {
    const target = leaderboardData[dataIdx];
    if (!target) return;

    const modal = document.getElementById('compareModal');
    const compareTitle = document.getElementById('compareTitle');
    const compareDetails = document.getElementById('compareDetails');

    if (compareTitle) compareTitle.textContent = `Comparing You vs ${target.name}`;
    if (compareDetails) {
      compareDetails.innerHTML = `
        <div class="compare-grid">
          <div class="compare-box user-box">
            <div class="comp-header">💻 YOU (${userProfile.name})</div>
            <div class="comp-metric"><i class="fas fa-fire"></i> Streak: <strong>14 Days</strong></div>
            <div class="comp-metric"><i class="fas fa-dumbbell"></i> Total Workouts: <strong>28</strong></div>
            <div class="comp-metric"><i class="fas fa-chair"></i> Desk Recovery: <strong>88%</strong></div>
            <div class="comp-metric"><i class="fas fa-utensils"></i> Diet: <strong>${getDietName(userProfile.dietPreference)}</strong></div>
          </div>

          <div class="compare-vs">VS</div>

          <div class="compare-box opponent-box">
            <div class="comp-header">${target.avatar} ${target.name} (#${target.rank})</div>
            <div class="comp-metric"><i class="fas fa-fire"></i> Streak: <strong>${target.streak} Days</strong></div>
            <div class="comp-metric"><i class="fas fa-dumbbell"></i> Total Workouts: <strong>${target.workouts}</strong></div>
            <div class="comp-metric"><i class="fas fa-chair"></i> Desk Recovery: <strong>${target.postureScore}%</strong></div>
            <div class="comp-metric"><i class="fas fa-utensils"></i> Diet: <strong>${target.diet}</strong></div>
          </div>
        </div>
      `;
    }

    if (modal) modal.style.display = 'flex';
  };

  window.closeCompareModal = function() {
    const modal = document.getElementById('compareModal');
    if (modal) modal.style.display = 'none';
  };

  // Social Share Action Buttons
  const btnShareWhatsApp = document.getElementById('btnShareWhatsApp');
  const btnShareInsta = document.getElementById('btnShareInsta');
  const btnShareLinkedIn = document.getElementById('btnShareLinkedIn');
  const btnDownloadStory = document.getElementById('btnDownloadStory');
  const toastMsg = document.getElementById('toastMsg');

  if (btnShareWhatsApp) {
    btnShareWhatsApp.addEventListener('click', () => {
      const text = encodeURIComponent(`🔥 Check out my ShapeFit IT Workout Streak! I'm on a 14-day exercise streak while coding! 💻💪 Join me on ShapeFit.`);
      window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
    });
  }

  if (btnShareLinkedIn) {
    btnShareLinkedIn.addEventListener('click', () => {
      const text = encodeURIComponent(`Coding clean & training lean! Currently at #4 rank on ShapeFit IT Leaderboard with a 14-day exercise & posture recovery streak. 🚀`);
      window.open(`https://www.linkedin.com/feed/?shareActive=true&text=${text}`, '_blank');
    });
  }

  if (btnShareInsta) {
    btnShareInsta.addEventListener('click', () => {
      showToast('📸 Instagram Story Card Ready! Click "Download Story Card" to upload to Insta.');
    });
  }

  if (btnDownloadStory) {
    btnDownloadStory.addEventListener('click', () => {
      generateAndDownloadStoryImage();
    });
  }

  /**
   * Generates a canvas screenshot of the Instagram Story card and downloads it
   */
  function generateAndDownloadStoryImage() {
    const card = document.getElementById('storyCardPreview');
    if (!card) return;

    // Dynamic HTML5 Canvas rendering for 1080x1920 Story format
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    // Background Gradient
    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, '#0b0f19');
    grad.addColorStop(0.5, '#111726');
    grad.addColorStop(1, '#090d16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Decorative Neon Glow Rings
    ctx.beginPath();
    ctx.arc(540, 500, 300, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(0, 242, 254, 0.15)';
    ctx.fill();

    // Brand Header
    ctx.fillStyle = '#00f2fe';
    ctx.font = 'bold 50px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚡ SHAPEFIT IT FITNESS', 540, 180);

    // User Name & Role
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 70px sans-serif';
    ctx.fillText(userProfile.name || 'Rahul Sharma', 540, 340);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '40px sans-serif';
    ctx.fillText(userProfile.itRole || 'Software Engineer', 540, 420);

    // Main Flame Badge
    ctx.fillStyle = '#ff9100';
    ctx.font = 'bold 160px sans-serif';
    ctx.fillText('🔥 14', 540, 680);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 55px sans-serif';
    ctx.fillText('DAY ACTIVE STREAK', 540, 780);

    // Card Details Box
    ctx.fillStyle = 'rgba(20, 28, 45, 0.9)';
    ctx.strokeStyle = 'rgba(0, 242, 254, 0.4)';
    ctx.lineWidth = 4;
    ctx.roundRect(140, 900, 800, 650, 40);
    ctx.fill();
    ctx.stroke();

    // Metrics inside box
    ctx.textAlign = 'left';
    ctx.fillStyle = '#00f2fe';
    ctx.font = 'bold 45px sans-serif';
    ctx.fillText('💻 IT Rank: #4 out of 1,280 Pros', 200, 1020);

    ctx.fillStyle = '#00e676';
    ctx.fillText('🥗 Diet: ' + getDietName(userProfile.dietPreference), 200, 1140);

    ctx.fillStyle = '#ffffff';
    ctx.fillText('🏋️ Completed Workouts: 28 Sessions', 200, 1260);

    ctx.fillStyle = '#7c4dff';
    ctx.fillText('🧘 Desk Posture Score: 88%', 200, 1380);

    // Footer Quote
    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'italic 42px sans-serif';
    ctx.fillText('"Code Clean. Train Lean."', 540, 1720);

    ctx.fillStyle = '#00f2fe';
    ctx.font = '35px sans-serif';
    ctx.fillText('shapefit-app.com', 540, 1800);

    // Trigger Download
    const link = document.createElement('a');
    link.download = `ShapeFit_Streak_Story_${userProfile.name.replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();

    showToast('📸 Instagram Story Card Downloaded! Ready to post as Story.');
  }

  function getDietName(code) {
    switch(code) {
      case 'egg_veg': return '🥚 Eggitarian';
      case 'pure_veg': return '🥗 Pure Veg';
      case 'non_veg': return '🍗 Non-Veg';
      default: return '🥗 Indian Veg';
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function showToast(message) {
    if (!toastMsg) return;
    toastMsg.textContent = message;
    toastMsg.style.display = 'block';
    toastMsg.style.background = 'rgba(0, 242, 254, 0.15)';
    toastMsg.style.borderColor = 'rgba(0, 242, 254, 0.3)';
    toastMsg.style.color = '#00f2fe';

    setTimeout(() => {
      toastMsg.style.display = 'none';
    }, 3500);
  }
});
