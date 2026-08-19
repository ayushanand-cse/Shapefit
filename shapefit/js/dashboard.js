/**
 * ShapeFit - Unified Dashboard Hub (All-in-One Quick Access Command Center)
 */

document.addEventListener('DOMContentLoaded', () => {
  // Load saved session or initialize default IT Professional session
  let userProfile = JSON.parse(localStorage.getItem('shapefit_user')) || {
    name: 'Rahul Sharma',
    email: 'rahul.sharma@techcorp.com',
    itRole: 'Software Engineer (Frontend/Fullstack)',
    workShift: 'General Shift (9 AM - 6 PM)',
    dietPreference: 'egg_veg',
    availableTimeMins: 30,
    deskSittingHours: 9,
    fatigueLevel: 'Moderate (Eye strain & Neck stiffness)'
  };

  let userGoals = JSON.parse(localStorage.getItem('shapefit_goals')) || {
    physiqueGoalTitle: 'Lean & Athletic (Desk-Worker)',
    recommendedExercises: [
      { name: 'Bodyweight Push-ups / Desk Press', category: 'Upper Body', sets: 3, reps: '12-15 reps', durationMins: 6, completed: false },
      { name: 'Desk Mountain Climbers', category: 'Cardio & Core', sets: 3, reps: '45 secs', durationMins: 5, completed: false },
      { name: 'Plank Hold to Scapular Pulls', category: 'Core & Posture', sets: 3, reps: '60 secs', durationMins: 5, completed: false },
      { name: 'Glute Bridges (Chair/Floor)', category: 'Lower Body', sets: 3, reps: '15 reps', durationMins: 5, completed: false }
    ]
  };

  // Populate Dashboard User Info
  const dashWelcomeName = document.getElementById('dashWelcomeName');
  const dashRoleTag = document.getElementById('dashRoleTag');
  const dashDietTag = document.getElementById('dashDietTag');
  const dashDeskTag = document.getElementById('dashDeskTag');

  if (dashWelcomeName) dashWelcomeName.textContent = userProfile.name;
  if (dashRoleTag) dashRoleTag.textContent = userProfile.itRole;
  if (dashDietTag) dashDietTag.textContent = getDietName(userProfile.dietPreference);
  if (dashDeskTag) dashDeskTag.textContent = `${userProfile.deskSittingHours} hrs/day desk sitting`;

  // Render Diet Macros Widget
  renderDietMacrosWidget(userProfile.dietPreference);

  // Render Today's Exercises Checklist Widget
  renderTodayWorkoutWidget();

  // Handle Quick Action Buttons
  const btnQuickAI = document.getElementById('btnQuickAI');
  const btnQuickEdit = document.getElementById('btnQuickEdit');
  const btnQuickMissed = document.getElementById('btnQuickMissed');
  const btnQuickShare = document.getElementById('btnQuickShare');
  const btnQuickLeaderboard = document.getElementById('btnQuickLeaderboard');
  const toastMsg = document.getElementById('toastMsg');

  if (btnQuickAI) {
    btnQuickAI.addEventListener('click', () => {
      showToast('⚡ Quick Launch: Generating AI Exercise Plan...');
      setTimeout(() => { window.location.href = 'goals.html'; }, 600);
    });
  }

  if (btnQuickEdit) {
    btnQuickEdit.addEventListener('click', () => {
      showToast('✏️ Opening Schedule Editor...');
      setTimeout(() => { window.location.href = 'schedule.html'; }, 600);
    });
  }

  if (btnQuickMissed) {
    btnQuickMissed.addEventListener('click', () => {
      showToast('🔄 Opening Missed Workout Engine...');
      setTimeout(() => { window.location.href = 'missed_workout.html'; }, 600);
    });
  }

  if (btnQuickShare) {
    btnQuickShare.addEventListener('click', () => {
      showToast('📸 Opening Story Share Generator...');
      setTimeout(() => { window.location.href = 'leaderboard.html'; }, 600);
    });
  }

  if (btnQuickLeaderboard) {
    btnQuickLeaderboard.addEventListener('click', () => {
      showToast('🏆 Opening IT Leaderboard...');
      setTimeout(() => { window.location.href = 'leaderboard.html'; }, 600);
    });
  }

  function renderDietMacrosWidget(diet) {
    const dietWidgetContainer = document.getElementById('dietWidgetContainer');
    if (!dietWidgetContainer) return;

    const dietData = {
      'egg_veg': {
        title: 'Eggitarian + Indian Veg',
        calories: '2,100 kcal',
        protein: '110g',
        carbs: '220g',
        fats: '60g',
        deskSnack: '2 Boiled Egg Whites + Roasted Makhana'
      },
      'pure_veg': {
        title: 'Pure Indian Vegetarian',
        calories: '2,000 kcal',
        protein: '95g',
        carbs: '240g',
        fats: '55g',
        deskSnack: 'Roasted Chana + Almonds & Walnuts'
      },
      'non_veg': {
        title: 'Non-Veg + Indian Veg',
        calories: '2,200 kcal',
        protein: '130g',
        carbs: '200g',
        fats: '65g',
        deskSnack: 'Grilled Chicken Roll / Protein Shake'
      }
    }[diet] || {
      title: 'Indian Vegetarian',
      calories: '2,050 kcal',
      protein: '100g',
      carbs: '230g',
      fats: '58g',
      deskSnack: 'Paneer Cubes + Sprouts'
    };

    dietWidgetContainer.innerHTML = `
      <div class="macro-badge-row">
        <div class="macro-pill"><i class="fas fa-fire"></i> ${dietData.calories}</div>
        <div class="macro-pill"><i class="fas fa-drumstick-bite"></i> Protein: ${dietData.protein}</div>
        <div class="macro-pill"><i class="fas fa-bread-slice"></i> Carbs: ${dietData.carbs}</div>
        <div class="macro-pill"><i class="fas fa-seedling"></i> Fats: ${dietData.fats}</div>
      </div>
      <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.8rem; background: rgba(0, 0, 0, 0.2); padding: 0.6rem 0.8rem; border-radius: 8px;">
        💡 <strong>Recommended IT Desk Snack:</strong> ${dietData.deskSnack}
      </div>
    `;
  }

  function renderTodayWorkoutWidget() {
    const todayWorkoutList = document.getElementById('todayWorkoutList');
    if (!todayWorkoutList) return;

    const customSched = JSON.parse(localStorage.getItem('shapefit_custom_schedule'));
    let exercises = (customSched && customSched.exercises && customSched.exercises.length > 0) 
      ? customSched.exercises 
      : (userGoals.recommendedExercises || []);

    const savedChecklist = JSON.parse(localStorage.getItem('shapefit_today_checklist')) || {};
    exercises.forEach((ex, idx) => {
      if (savedChecklist[idx] !== undefined) {
        ex.completed = savedChecklist[idx];
      }
    });

    if (exercises.length === 0) {
      todayWorkoutList.innerHTML = '<p class="text-muted">No exercises set. Click AI Generator to create your plan!</p>';
      return;
    }

    let html = '';
    exercises.forEach((ex, idx) => {
      const isDone = ex.completed ? 'checked' : '';
      const doneClass = ex.completed ? 'completed-ex-row' : '';

      html += `
        <div class="today-ex-item ${doneClass}" data-idx="${idx}">
          <input type="checkbox" class="ex-check" ${isDone} onchange="toggleExerciseDone(${idx})">
          <div style="flex-grow: 1;">
            <div class="today-ex-title">${ex.name}</div>
            <div class="today-ex-meta">${ex.category} • ${ex.sets || 3} sets (${ex.reps || '12 reps'})</div>
          </div>
          <span class="ex-time-tag"><i class="fas fa-clock"></i> ${ex.durationMins || 5}m</span>
        </div>
      `;
    });

    todayWorkoutList.innerHTML = html;
  }

  window.toggleExerciseDone = function(idx) {
    const customSched = JSON.parse(localStorage.getItem('shapefit_custom_schedule'));
    let exercises = (customSched && customSched.exercises && customSched.exercises.length > 0) 
      ? customSched.exercises 
      : (userGoals.recommendedExercises || []);

    if (exercises[idx]) {
      const newStatus = !exercises[idx].completed;
      exercises[idx].completed = newStatus;

      const savedChecklist = JSON.parse(localStorage.getItem('shapefit_today_checklist')) || {};
      savedChecklist[idx] = newStatus;
      localStorage.setItem('shapefit_today_checklist', JSON.stringify(savedChecklist));

      if (userGoals.recommendedExercises && userGoals.recommendedExercises[idx]) {
        userGoals.recommendedExercises[idx].completed = newStatus;
        localStorage.setItem('shapefit_goals', JSON.stringify(userGoals));
      }
      if (customSched && customSched.exercises && customSched.exercises[idx]) {
        customSched.exercises[idx].completed = newStatus;
        localStorage.setItem('shapefit_custom_schedule', JSON.stringify(customSched));
      }

      renderTodayWorkoutWidget();
      showToast(newStatus ? '🎉 Great job! Exercise completed.' : 'Exercise unmarked.');
    }
  };

  function getDietName(code) {
    switch(code) {
      case 'egg_veg': return '🥚 Eggitarian';
      case 'pure_veg': return '🥗 Pure Indian Veg';
      case 'non_veg': return '🍗 Non-Veg';
      default: return '🥗 Indian Veg';
    }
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
});
