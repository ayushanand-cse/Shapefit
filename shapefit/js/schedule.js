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
  // State: List of exercises currently being edited
  const currentGoalKey = userGoals.physiqueGoal || 'lean_athletic';
  let editableExercises = userGoals.recommendedExercises && userGoals.recommendedExercises.length >= 4 ? 
    JSON.parse(JSON.stringify(userGoals.recommendedExercises)) : 
    getDefaultExercises(currentGoalKey);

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

  // Exercise Library (8 Additional Desk-Friendly Exercises)
  const exerciseLibrary = [
    { name: 'Seated Leg Extensions & Twists', category: 'Desk Mobility', sets: 3, reps: '12 reps', durationMins: 4, icon: 'fa-chair', reason: 'Active leg circulation during code compilation.' },
    { name: 'Superman Back Extensions', category: 'Postural Spine', sets: 3, reps: '12 reps', durationMins: 5, icon: 'fa-user-ninja', reason: 'Strengthens lower back against chair slouching.' },
    { name: 'Wrist & Forearm Extension Stretches', category: 'Ergonomics', sets: 2, reps: '30 secs', durationMins: 3, icon: 'fa-hand-paper', reason: 'Prevents carpal tunnel strain from typing.' },
    { name: 'Desk Push-up to Cobra Stretch', category: 'Chest & Core', sets: 3, reps: '10 reps', durationMins: 4, icon: 'fa-shield-alt', reason: 'Combines chest strength with abdominal extension.' },
    { name: 'Standing Calf Raises', category: 'Lower Body', sets: 3, reps: '20 reps', durationMins: 3, icon: 'fa-walking', reason: 'Promotes venous return and leg circulation.' },
    { name: 'Isometric Wall Sit & Hold', category: 'Leg Endurance', sets: 3, reps: '45 secs', durationMins: 5, icon: 'fa-stopwatch', reason: 'Builds quad stamina while taking a quick audio call.' },
    { name: 'Seated Ankle Circles & Pumps', category: 'Circulation', sets: 2, reps: '20 reps', durationMins: 3, icon: 'fa-sync-alt', reason: 'Reduces lower leg swelling from long desk hours.' },
    { name: 'Overhead Triceps & Lat Stretch', category: 'Upper Body Relief', sets: 2, reps: '30 secs/side', durationMins: 3, icon: 'fa-spa', reason: 'Relieves tight upper back and shoulder tightness.' }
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

            <button type="button" class="btn-delete-ex" onclick="removeExercise(${index})" title="Remove Exercise">&times;</button>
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
          <button type="button" class="btn-add-lib" title="Add to Routine"><i class="fas fa-plus"></i></button>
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
      editableExercises = JSON.parse(JSON.stringify(userGoals.recommendedExercises && userGoals.recommendedExercises.length >= 4 ? userGoals.recommendedExercises : getDefaultExercises(currentGoalKey)));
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
        // Proceed to Dynamic Missed Workout Manager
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

  function getDefaultExercises(goalKey) {
    const goalDatabase = {
      'lean_athletic': [
        { name: 'Chair Squats & Hold', category: 'Lower Body & Glutes', sets: 3, reps: '15 reps (3s hold)', durationMins: 5, icon: 'fa-chair', reason: 'Activates dormant glutes and leg muscles.' },
        { name: 'Desk Incline Push-ups', category: 'Upper Body & Chest', sets: 3, reps: '12-15 reps', durationMins: 5, icon: 'fa-dumbbell', reason: 'Builds chest strength without wrist strain.' },
        { name: 'Plank Hold with Scapular Squeezes', category: 'Core & Upper Back', sets: 3, reps: '45 secs hold', durationMins: 5, icon: 'fa-shield-alt', reason: 'Strengthens abdominal wall & pulls shoulders back.' },
        { name: 'Desk Mountain Climbers', category: 'Cardio & Core', sets: 3, reps: '40 secs', durationMins: 5, icon: 'fa-running', reason: 'High metabolic calorie burn between meetings.' },
        { name: 'Glute Bridges (Floor/Chair)', category: 'Hip Flexors & Core', sets: 3, reps: '15 reps', durationMins: 5, icon: 'fa-bolt', reason: 'Re-engages hamstrings & stabilizes spine.' }
      ],
      'muscle_gain': [
        { name: 'Resistance Band Rows / Backpack Pulls', category: 'Rhomboids & Upper Back', sets: 4, reps: '12-15 reps', durationMins: 6, icon: 'fa-dumbbell', reason: 'Retracts shoulder blades to eliminate keyboard slouch.' },
        { name: 'Overhead Chair Press', category: 'Shoulders & Deltoids', sets: 4, reps: '10-12 reps', durationMins: 5, icon: 'fa-arrow-up', reason: 'Builds strong shoulders & corrects upper-body posture.' },
        { name: 'Scapular Wall Slides', category: 'Upper Back & Traps', sets: 3, reps: '15 slow slides', durationMins: 4, icon: 'fa-male', reason: 'Decompresses thoracic spine.' },
        { name: 'Bulgarian Chair Split Squats', category: 'Quads & Glutes', sets: 3, reps: '10 reps/leg', durationMins: 5, icon: 'fa-bolt', reason: 'Single-leg strength builder.' },
        { name: 'Doorframe Chest Opener', category: 'Pectorals & Neck', sets: 3, reps: '45 secs hold', durationMins: 4, icon: 'fa-spa', reason: 'Stretches tight pec muscles.' }
      ],
      'endurance_mobility': [
        { name: 'Cervical Neck Tilts & Rotations', category: 'Cervical Spine', sets: 3, reps: '10 slow holds', durationMins: 4, icon: 'fa-spa', reason: 'Relieves screen-induced neck strain.' },
        { name: 'Thoracic Spine Windmills', category: 'Mid-Back Mobility', sets: 3, reps: '10 reps/side', durationMins: 5, icon: 'fa-sync-alt', reason: 'Unlocks thoracic stiffness.' },
        { name: 'Seated Torso Twists', category: 'Obliques & Lower Back', sets: 3, reps: '15 reps', durationMins: 4, icon: 'fa-child', reason: 'Decompresses lumbar vertebrae.' },
        { name: 'Hip Flexor Lunge Stretch', category: 'Hips & Pelvis', sets: 3, reps: '45 secs/side', durationMins: 5, icon: 'fa-walking', reason: 'Lengthens tight hip flexors.' },
        { name: 'Cat-Cow Spine Reset', category: 'Spinal Column', sets: 3, reps: '12 deep breaths', durationMins: 4, icon: 'fa-heartbeat', reason: 'Restores natural spinal curvature.' }
      ],
      'weight_loss': [
        { name: 'High-Knee Desk Burpees', category: 'Full Body HIIT', sets: 4, reps: '45 secs', durationMins: 6, icon: 'fa-fire-alt', reason: 'Maximal metabolic rate spike.' },
        { name: 'Chair Air Squat Jumps', category: 'Lower Body & Cardio', sets: 4, reps: '20 reps', durationMins: 5, icon: 'fa-bolt', reason: 'High calorie burning plyometric movement.' },
        { name: 'Bicycle Core Crunches', category: 'Abs & Obliques', sets: 3, reps: '20 reps', durationMins: 4, icon: 'fa-check', reason: 'Shreds abdominal fat.' },
        { name: 'Speed Mountain Climbers', category: 'Cardio Burst', sets: 4, reps: '45 secs', durationMins: 5, icon: 'fa-running', reason: 'Elevates heart rate quickly.' },
        { name: 'Jumping Jacks & Shadow Boxing', category: 'Aerobic Cardio', sets: 4, reps: '60 secs', durationMins: 5, icon: 'fa-heartbeat', reason: 'Boosts blood circulation & calorie burn.' }
      ]
    };

    return goalDatabase[goalKey] || goalDatabase['lean_athletic'];
  }

});
