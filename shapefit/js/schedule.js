/**
 * ShapeFit - Page 3: Interactive Exercise Editor & Customizer Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // Load User Profile & Stored Goals
  const userProfile = JSON.parse(localStorage.getItem('shapefit_user')) || {
    name: 'IT Professional',
    availableTimeMins: 30,
    deskSittingHours: 8
  };

  const userGoals = JSON.parse(localStorage.getItem('shapefit_goals')) || {
    physiqueGoalTitle: 'Lean & Athletic',
    recommendedExercises: []
  };

  // State: List of exercises currently being edited
  let editableExercises = userGoals.recommendedExercises.length > 0 ? 
    JSON.parse(JSON.stringify(userGoals.recommendedExercises)) : 
    getDefaultExercises();

  // DOM Elements
  const userSummaryText = document.getElementById('userSummaryText');
  const targetGoalBadge = document.getElementById('targetGoalBadge');
  const totalTimeDisplay = document.getElementById('totalTimeDisplay');
  const maxTimeLimitText = document.getElementById('maxTimeLimitText');
  const timeProgressBar = document.getElementById('timeProgressBar');
  const exerciseListContainer = document.getElementById('exerciseListContainer');
  const btnAddExercise = document.getElementById('btnAddExercise');
  const btnSaveCustomPlan = document.getElementById('btnSaveCustomPlan');
  const btnResetPlan = document.getElementById('btnResetPlan');
  const toastMsg = document.getElementById('toastMsg');

  // Exercise Library for Quick Adding / Replacing
  const exerciseLibrary = [
    { name: 'Chair Squats & Hold', category: 'Lower Body', sets: 3, reps: '15 reps', durationMins: 5, icon: 'fa-walking', reason: 'Activates leg muscles without leaving your desk.' },
    { name: 'Desk Incline Push-ups', category: 'Upper Body', sets: 3, reps: '12 reps', durationMins: 5, icon: 'fa-dumbbell', reason: 'Upper chest & triceps activation.' },
    { name: 'Plank Hold (Elbows)', category: 'Abs & Core', sets: 3, reps: '45 secs', durationMins: 4, icon: 'fa-shield-alt', 'reason': 'Deep abdominal wall strengthening.' },
    { name: 'Cervical Neck Stretch', category: 'Neck & Posture', sets: 2, reps: '10 slow holds', durationMins: 3, icon: 'fa-spa', reason: 'Relieves forward-head posture from coding.' },
    { name: 'Thoracic Spine Windmills', category: 'Spine Mobility', sets: 3, reps: '10 reps/side', durationMins: 4, icon: 'fa-sync-alt', reason: 'Unlocks mid-back stiffness after long meetings.' },
    { name: 'Jumping Jacks / Cardio Burst', category: 'Cardio HIIT', sets: 4, reps: '45 secs', durationMins: 5, icon: 'fa-fire', reason: 'Quick metabolic spike to burn calories.' },
    { name: 'Seated Torso Twists', category: 'Desk Mobility', sets: 2, reps: '15 reps', durationMins: 3, icon: 'fa-child', reason: 'Spine rotation for mid-day desk refresh.' },
    { name: 'Glute Bridges (Floor/Chair)', category: 'Glutes & Core', sets: 3, reps: '15 reps', durationMins: 5, icon: 'fa-bolt', reason: 'Awakens inactive glutes from sitting.' }
  ];

  // Render Header Details
  if (userSummaryText) {
    userSummaryText.textContent = `${userProfile.name}'s Custom Plan • Goal: ${userGoals.physiqueGoalTitle || 'Lean & Athletic'}`;
  }
  if (targetGoalBadge) {
    targetGoalBadge.textContent = userGoals.physiqueGoalTitle || 'Lean & Athletic';
  }
  if (maxTimeLimitText) {
    maxTimeLimitText.textContent = `${userProfile.availableTimeMins} Mins Max Limit`;
  }

  // Initial Render of Exercises
  renderEditableList();
  renderLibrarySidebar();

  /**
   * Renders the editable exercise cards
   */
  function renderEditableList() {
    if (!exerciseListContainer) return;

    if (editableExercises.length === 0) {
      exerciseListContainer.innerHTML = `
        <div class="empty-list-box">
          <i class="fas fa-folder-open"></i>
          <p>Your schedule is empty. Add exercises from the library on the right!</p>
        </div>
      `;
      calculateTotalTime();
      return;
    }

    let html = '';
    editableExercises.forEach((ex, index) => {
      const duration = ex.durationMins || estimateDuration(ex.sets);
      ex.durationMins = duration;

      html += `
        <div class="edit-ex-card" data-index="${index}">
          <div class="edit-ex-top">
            <div class="edit-ex-drag-handle">
              <i class="fas fa-grip-vertical"></i> #${index + 1}
            </div>
            
            <div class="edit-ex-main">
              <input type="text" class="input-field ex-name-input" value="${escapeHtml(ex.name)}" 
                     onchange="updateExerciseField(${index}, 'name', this.value)" 
                     placeholder="Exercise Name">
              
              <div class="edit-ex-meta">
                <span class="ex-cat-badge"><i class="fas fa-tag"></i> ${ex.category || 'General'}</span>
                <span class="ex-reason-pill"><i class="fas fa-lightbulb"></i> ${ex.reason || 'Customized exercise'}</span>
              </div>
            </div>

            <button type="button" class="btn-delete-ex" onclick="removeExercise(${index})" title="Delete Exercise">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>

          <div class="edit-ex-controls">
            <!-- Sets Selector -->
            <div class="edit-control-group">
              <label class="control-label">Sets</label>
              <div class="counter-box">
                <button type="button" class="counter-btn" onclick="changeSets(${index}, -1)">-</button>
                <span class="counter-val">${ex.sets || 3}</span>
                <button type="button" class="counter-btn" onclick="changeSets(${index}, 1)">+</button>
              </div>
            </div>

            <!-- Reps / Duration Text Input -->
            <div class="edit-control-group">
              <label class="control-label">Reps / Target</label>
              <input type="text" class="input-field sm-input" value="${escapeHtml(ex.reps || '12 reps')}" 
                     onchange="updateExerciseField(${index}, 'reps', this.value)">
            </div>

            <!-- Allocated Time (Mins) -->
            <div class="edit-control-group">
              <label class="control-label">Allocated Time</label>
              <div class="counter-box">
                <button type="button" class="counter-btn" onclick="changeDuration(${index}, -1)">-</button>
                <span class="counter-val">${ex.durationMins}m</span>
                <button type="button" class="counter-btn" onclick="changeDuration(${index}, 1)">+</button>
              </div>
            </div>
          </div>
        </div>
      `;
    });

    exerciseListContainer.innerHTML = html;
    calculateTotalTime();
  }

  /**
   * Calculates real-time total duration and updates progress meter
   */
  function calculateTotalTime() {
    let totalMins = 0;
    editableExercises.forEach(ex => {
      totalMins += parseInt(ex.durationMins, 10) || 5;
    });

    const maxLimit = userProfile.availableTimeMins || 30;
    if (totalTimeDisplay) totalTimeDisplay.textContent = `${totalMins} Mins`;

    const percentage = Math.min(100, Math.round((totalMins / maxLimit) * 100));
    if (timeProgressBar) {
      timeProgressBar.style.width = `${percentage}%`;
      if (totalMins > maxLimit) {
        timeProgressBar.style.background = 'linear-gradient(90deg, #ff9100, #ff5252)';
      } else {
        timeProgressBar.style.background = 'var(--gradient-primary)';
      }
    }

    const timeStatusMsg = document.getElementById('timeStatusMsg');
    if (timeStatusMsg) {
      if (totalMins > maxLimit) {
        timeStatusMsg.innerHTML = `<span style="color: #ff5252;"><i class="fas fa-exclamation-triangle"></i> Total workout time exceeds your ${maxLimit}-minute daily limit by ${totalMins - maxLimit} mins. Consider adjusting sets.</span>`;
      } else {
        timeStatusMsg.innerHTML = `<span style="color: #00e676;"><i class="fas fa-check-circle"></i> Perfect fit! Fits comfortably inside your ${maxLimit}-minute schedule.</span>`;
      }
    }
  }

  /**
   * Renders the exercise library sidebar for 1-click adding
   */
  function renderLibrarySidebar() {
    const libraryContainer = document.getElementById('libraryContainer');
    if (!libraryContainer) return;

    let html = '';
    exerciseLibrary.forEach((libEx, idx) => {
      html += `
        <div class="library-item" onclick="addFromLibrary(${idx})">
          <div class="lib-icon"><i class="fas ${libEx.icon}"></i></div>
          <div class="lib-info">
            <div class="lib-title">${libEx.name}</div>
            <div class="lib-desc">${libEx.category} • ${libEx.sets} sets (${libEx.durationMins}m)</div>
          </div>
          <button type="button" class="btn-add-lib"><i class="fas fa-plus"></i></button>
        </div>
      `;
    });
    libraryContainer.innerHTML = html;
  }

  // Global Handlers attached to window
  window.updateExerciseField = function(index, field, val) {
    if (editableExercises[index]) {
      editableExercises[index][field] = val;
      calculateTotalTime();
    }
  };

  window.changeSets = function(index, delta) {
    if (editableExercises[index]) {
      let current = editableExercises[index].sets || 3;
      current = Math.max(1, Math.min(10, current + delta));
      editableExercises[index].sets = current;
      renderEditableList();
    }
  };

  window.changeDuration = function(index, delta) {
    if (editableExercises[index]) {
      let current = editableExercises[index].durationMins || 5;
      current = Math.max(1, Math.min(30, current + delta));
      editableExercises[index].durationMins = current;
      renderEditableList();
    }
  };

  window.removeExercise = function(index) {
    editableExercises.splice(index, 1);
    renderEditableList();
    showToast('🗑️ Exercise removed');
  };

  window.addFromLibrary = function(libIdx) {
    const libItem = exerciseLibrary[libIdx];
    if (libItem) {
      const newItem = JSON.parse(JSON.stringify(libItem));
      editableExercises.push(newItem);
      renderEditableList();
      showToast(`➕ Added "${newItem.name}" to your schedule`);
    }
  };

  // Add Custom Blank Exercise
  if (btnAddExercise) {
    btnAddExercise.addEventListener('click', () => {
      editableExercises.push({
        name: 'New Custom Exercise',
        category: 'Custom Routine',
        sets: 3,
        reps: '12 reps',
        durationMins: 5,
        icon: 'fa-dumbbell',
        reason: 'User added exercise'
      });
      renderEditableList();
      showToast('⚡ New exercise block added!');
    });
  }

  // Reset to AI Suggested Defaults
  if (btnResetPlan) {
    btnResetPlan.addEventListener('click', () => {
      editableExercises = JSON.parse(JSON.stringify(userGoals.recommendedExercises.length > 0 ? userGoals.recommendedExercises : getDefaultExercises()));
      renderEditableList();
      showToast('🔄 Reset to AI recommended plan');
    });
  }

  // Save Custom Plan
  if (btnSaveCustomPlan) {
    btnSaveCustomPlan.addEventListener('click', () => {
      // Save updated schedule in LocalStorage
      const finalScheduleData = {
        exercises: editableExercises,
        totalDurationMins: parseInt(totalTimeDisplay.textContent, 10) || 25,
        lastUpdated: new Date().toISOString()
      };

      localStorage.setItem('shapefit_custom_schedule', JSON.stringify(finalScheduleData));

      showToast('✅ Custom workout plan saved successfully!');

      setTimeout(() => {
        // Proceed to Page 4: Dynamic Missed Workout & Schedule Tracker
        window.location.href = 'missed_workout.html';
      }, 1200);
    });
  }

  function estimateDuration(sets) {
    return Math.max(3, (sets || 3) * 2);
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
    }, 3000);
  }

  function getDefaultExercises() {
    return [
      { name: 'Bodyweight Push-ups / Desk Press', category: 'Upper Body', sets: 3, reps: '12-15 reps', durationMins: 6, icon: 'fa-dumbbell', reason: 'Builds chest & shoulder stability.' },
      { name: 'Desk Mountain Climbers', category: 'Cardio & Core', sets: 3, reps: '45 secs', durationMins: 5, icon: 'fa-running', reason: 'High calorie burn without joint stress.' },
      { name: 'Plank Hold to Scapular Pulls', category: 'Core & Posture', sets: 3, reps: '60 secs', durationMins: 5, icon: 'fa-shield-alt', reason: 'Reverses forward slouch.' },
      { name: 'Glute Bridges (Chair/Floor)', category: 'Lower Body', sets: 3, reps: '15 reps', durationMins: 5, icon: 'fa-bolt', reason: 'Awakens dormant glutes.' }
    ];
  }
});
