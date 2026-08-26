/**
 * ShapeFit - Page 2: Physique Goals & AI Exercise Generator Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // Retrieve saved profile from Page 1 (Login)
  const savedProfileJSON = localStorage.getItem('shapefit_user');
  let userProfile = {
    name: 'IT Professional',
    dietPreference: 'egg_veg',
    availableTimeMins: 30,
    deskSittingHours: 8
  };

  if (savedProfileJSON) {
    try {
      userProfile = JSON.parse(savedProfileJSON);
    } catch (e) {
      console.error('Error reading saved user profile', e);
    }
  }

  // Display user greeting & diet badge summary
  const welcomeText = document.getElementById('userWelcomeText');
  const dietBadge = document.getElementById('userDietBadge');
  const deskHoursText = document.getElementById('userDeskHoursText');

  if (welcomeText) welcomeText.textContent = `Welcome, ${userProfile.name}!`;
  if (dietBadge) dietBadge.textContent = getDietName(userProfile.dietPreference);
  if (deskHoursText) deskHoursText.textContent = `${userProfile.deskSittingHours} hrs/day desk sitting • ${userProfile.availableTimeMins} mins workout limit`;

  // Physique Goal Selection Cards
  const goalCards = document.querySelectorAll('.goal-card');
  let selectedGoal = 'lean_athletic'; // Default

  goalCards.forEach(card => {
    card.addEventListener('click', () => {
      goalCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      const radio = card.querySelector('input[type="radio"]');
      if (radio) {
        radio.checked = true;
        selectedGoal = radio.value;
      }
      // Auto-trigger AI recommendation update
      generateAIWorkoutPlan();
    });
  });

  // Level & Focus Zone Inputs
  const fitnessLevelSelect = document.getElementById('fitnessLevel');
  const focusCheckboxes = document.querySelectorAll('.focus-checkbox');

  if (fitnessLevelSelect) {
    fitnessLevelSelect.addEventListener('change', generateAIWorkoutPlan);
  }

  focusCheckboxes.forEach(cb => {
    cb.addEventListener('change', generateAIWorkoutPlan);
  });

  // AI Generator Button
  const btnGenerateAI = document.getElementById('btnGenerateAI');
  if (btnGenerateAI) {
    btnGenerateAI.addEventListener('click', (e) => {
      e.preventDefault();
      generateAIWorkoutPlan();
    });
  }

  // Next Page Button (Go to Schedule Page 3)
  const btnSaveGoalNext = document.getElementById('btnSaveGoalNext');
  if (btnSaveGoalNext) {
    btnSaveGoalNext.addEventListener('click', () => {
      saveGoalAndProceed();
    });
  }

  // Initial Auto-Generation of AI Workout Plan
  generateAIWorkoutPlan();

  /**
   * Generates AI Exercise Recommendations
   */
  function generateAIWorkoutPlan() {
    const exerciseContainer = document.getElementById('aiExerciseContainer');
    const aiInsightBanner = document.getElementById('aiInsightBanner');

    if (exerciseContainer) {
      exerciseContainer.innerHTML = `
        <div class="ai-loading">
          <i class="fas fa-robot fa-spin"></i>
          <p>AI Engine is analyzing your ${userProfile.deskSittingHours}-hour desk routine & ${selectedGoal.replace('_', ' ')} goal...</p>
        </div>
      `;
    }

    // Collect checked focus zones
    const checkedZones = [];
    focusCheckboxes.forEach(cb => {
      if (cb.checked) checkedZones.push(cb.value);
    });

    const level = fitnessLevelSelect ? fitnessLevelSelect.value : 'intermediate';

    const payload = {
      goal: selectedGoal,
      level: level,
      availableTimeMins: userProfile.availableTimeMins,
      deskSittingHours: userProfile.deskSittingHours,
      focusAreas: checkedZones
    };

    // Call Python backend server if available, fallback to client JS logic
    fetch('http://localhost:5000/api/recommend_exercises', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
      renderExercises(data.exercises, data.ai_summary);
    })
    .catch(err => {
      console.warn('Backend server offline, generating AI plan locally:', err);
      const fallbackData = getLocalAIExercises(selectedGoal, userProfile.availableTimeMins, userProfile.deskSittingHours);
      renderExercises(fallbackData.exercises, fallbackData.ai_summary);
    });
  }

  /**
   * Renders exercise list in the DOM
   */
  function renderExercises(exercises, summary) {
    const exerciseContainer = document.getElementById('aiExerciseContainer');
    const aiInsightBanner = document.getElementById('aiInsightBanner');

    if (aiInsightBanner && summary) {
      aiInsightBanner.innerHTML = `
        <div class="ai-insight-box">
          <div class="ai-icon-large"><i class="fas fa-brain"></i></div>
          <div>
            <h3>AI Routine Strategy: <span>${summary.goal_title}</span></h3>
            <p>${summary.ai_insight}</p>
            <div class="ai-metrics-row">
              <span class="ai-chip"><i class="fas fa-clock"></i> ${summary.daily_duration} Target</span>
              <span class="ai-chip"><i class="fas fa-calendar-check"></i> ${summary.recommended_frequency}</span>
              <span class="ai-chip"><i class="fas fa-shield-alt"></i> Desk Posture Optimized</span>
            </div>
          </div>
        </div>
      `;
    }

    if (!exerciseContainer) return;

    if (!exercises || exercises.length === 0) {
      exerciseContainer.innerHTML = '<p class="text-muted">No exercises matched. Please select a goal above.</p>';
      return;
    }

    let html = '';
    exercises.forEach((ex, index) => {
      html += `
        <div class="exercise-card" data-index="${index}">
          <div class="ex-header">
            <div class="ex-icon"><i class="fas ${ex.icon || 'fa-dumbbell'}"></i></div>
            <div>
              <div class="ex-title">${ex.name}</div>
              <div class="ex-category"><i class="fas fa-tag"></i> ${ex.category}</div>
            </div>
            <div class="ex-sets-badge">${ex.sets} Sets × ${ex.reps}</div>
          </div>
          
          <div class="ex-reason">
            <i class="fas fa-lightbulb"></i> <strong>AI Insight:</strong> ${ex.reason}
          </div>

          <div class="ex-footer">
            <span class="ex-equipment"><i class="fas fa-cube"></i> No Equipment / Desk-Friendly</span>
            <button type="button" class="btn-swap-ex" onclick="swapExercise(${index})">
              <i class="fas fa-random"></i> Swap Exercise
            </button>
          </div>
        </div>
      `;
    });

    exerciseContainer.innerHTML = html;

    // Store recommended plan in window scope for saving
    window.currentAIPlan = exercises;
  }

  // Global handler to swap an exercise
  window.swapExercise = function(index) {
    if (!window.currentAIPlan || !window.currentAIPlan[index]) return;

    const alternatives = [
      {'name': 'Desk Incline Push-ups', 'category': 'Upper Body', 'sets': 3, 'reps': '15 reps', 'icon': 'fa-dumbbell', 'reason': 'Reduces wrist strain while activating chest.'},
      {'name': 'Seated Leg Extensions & Twists', 'category': 'Desk Mobility', 'sets': 3, 'reps': '12 reps', 'icon': 'fa-chair', 'reason': 'Active leg circulation during code compilation.'},
      {'name': 'Superman Back Extensions', 'category': 'Postural Spine', 'sets': 3, 'reps': '12 reps', 'icon': 'fa-user-ninja', 'reason': 'Strengthens lower back against chair slouching.'},
      {'name': 'Bodyweight Air Squats', 'category': 'Lower Body', 'sets': 3, 'reps': '20 reps', 'icon': 'fa-walking', 'reason': 'Increases pelvic circulation after long hours seated.'}
    ];

    const randomAlt = alternatives[Math.floor(Math.random() * alternatives.length)];
    window.currentAIPlan[index] = randomAlt;

    const card = document.querySelector(`.exercise-card[data-index="${index}"]`);
    if (card) {
      card.style.animation = 'pulse 0.3s ease';
      card.querySelector('.ex-title').textContent = randomAlt.name;
      card.querySelector('.ex-category').innerHTML = `<i class="fas fa-tag"></i> ${randomAlt.category}`;
      card.querySelector('.ex-sets-badge').textContent = `${randomAlt.sets} Sets × ${randomAlt.reps}`;
      card.querySelector('.ex-reason').innerHTML = `<i class="fas fa-lightbulb"></i> <strong>AI Insight:</strong> ${randomAlt.reason}`;
    }
  };

  function saveGoalAndProceed() {
    const selectedGoalCard = document.querySelector('.goal-card.selected');
    const goalValue = selectedGoalCard ? selectedGoalCard.getAttribute('data-goal') : 'lean_athletic';
    const goalTitle = selectedGoalCard ? selectedGoalCard.querySelector('.goal-title').textContent : 'Lean & Athletic';

    const userGoalData = {
      physiqueGoal: goalValue,
      physiqueGoalTitle: goalTitle,
      fitnessLevel: fitnessLevelSelect ? fitnessLevelSelect.value : 'intermediate',
      recommendedExercises: window.currentAIPlan || [],
      savedAt: new Date().toISOString()
    };

    localStorage.setItem('shapefit_goals', JSON.stringify(userGoalData));

    // Redirect to Page 3: Schedule & Missed Workout Manager
    window.location.href = 'schedule.html';
  }

  function getDietName(code) {
    switch(code) {
      case 'egg_veg': return '🥚 Eggitarian (Egg + Indian Veg)';
      case 'pure_veg': return '🥗 100% Pure Indian Veg';
      case 'non_veg': return '🍗 Non-Veg + Indian Veg';
      default: return '🥗 Indian Vegetarian';
    }
  }

  function getLocalAIExercises(goal, time, desk) {
    const goalDatabase = {
      'lean_athletic': {
        title: 'Lean & Athletic (Desk-Worker Fit)',
        insight: `Optimized for your ${desk} hours of desk sitting to burn belly fat and build lean muscle tone.`,
        exercises: [
          {'name': 'Chair Squats & Hold', 'category': 'Lower Body & Glutes', 'sets': 3, 'reps': '15 reps (3s hold)', 'icon': 'fa-chair', 'reason': 'Activates dormant glutes and leg muscles after long sitting.'},
          {'name': 'Desk Incline Push-ups', 'category': 'Upper Body & Chest', 'sets': 3, 'reps': '12-15 reps', 'icon': 'fa-dumbbell', 'reason': 'Builds chest strength without heavy wrist strain at a keyboard.'},
          {'name': 'Plank Hold with Scapular Squeezes', 'category': 'Core & Upper Back', 'sets': 3, 'reps': '45 secs hold', 'icon': 'fa-shield-alt', 'reason': 'Strengthens abdominal wall and pulls shoulders back.'},
          {'name': 'Desk Mountain Climbers', 'category': 'Cardio & Core', 'sets': 3, 'reps': '40 secs', 'icon': 'fa-running', 'reason': 'High metabolic calorie burn between meetings.'},
          {'name': 'Glute Bridges (Floor/Chair)', 'category': 'Hip Flexors & Core', 'sets': 3, 'reps': '15 reps', 'icon': 'fa-bolt', 'reason': 'Re-engages hamstrings and stabilizes lumbar spine.'}
        ]
      },
      'muscle_gain': {
        title: 'Muscle & Posture Reset',
        insight: `Targets rhomboids, shoulders, and chest to counteract 8+ hours of keyboard slouching.`,
        exercises: [
          {'name': 'Resistance Band Rows / Backpack Pulls', 'category': 'Rhomboids & Upper Back', 'sets': 4, 'reps': '12-15 reps', 'icon': 'fa-dumbbell', 'reason': 'Retracts shoulder blades to eliminate keyboard slouch.'},
          {'name': 'Overhead Chair Press', 'category': 'Shoulders & Deltoids', 'sets': 4, 'reps': '10-12 reps', 'icon': 'fa-arrow-up', 'reason': 'Builds strong shoulders and corrects upper-body posture.'},
          {'name': 'Scapular Wall Slides', 'category': 'Upper Back & Traps', 'sets': 3, 'reps': '15 slow slides', 'icon': 'fa-male', 'reason': 'Decompresses thoracic spine and opens tight chest muscles.'},
          {'name': 'Bulgarian Chair Split Squats', 'category': 'Quads & Glutes', 'sets': 3, 'reps': '10 reps/leg', 'icon': 'fa-bolt', 'reason': 'Single-leg strength builder that stretches tight hip flexors.'},
          {'name': 'Doorframe Chest Opener', 'category': 'Pectorals & Neck', 'sets': 3, 'reps': '45 secs hold', 'icon': 'fa-spa', 'reason': 'Stretches tight pec muscles compressed while typing.'}
        ]
      },
      'endurance_mobility': {
        title: 'Endurance & Cervical Mobility',
        insight: `Focuses on cervical neck relief, spinal rotations, and hip flexor stretches for long desk shifts.`,
        exercises: [
          {'name': 'Cervical Neck Tilts & Rotations', 'category': 'Cervical Spine', 'sets': 3, 'reps': '10 slow holds', 'icon': 'fa-spa', 'reason': 'Relieves screen-induced neck strain and tension headaches.'},
          {'name': 'Thoracic Spine Windmills', 'category': 'Mid-Back Mobility', 'sets': 3, 'reps': '10 reps/side', 'icon': 'fa-sync-alt', 'reason': 'Unlocks thoracic stiffness caused by long coding sprints.'},
          {'name': 'Seated Torso Twists', 'category': 'Obliques & Lower Back', 'sets': 3, 'reps': '15 reps', 'icon': 'fa-child', 'reason': 'Decompresses lumbar vertebrae right at your desk.'},
          {'name': 'Hip Flexor Lunge Stretch', 'category': 'Hips & Pelvis', 'sets': 3, 'reps': '45 secs/side', 'icon': 'fa-walking', 'reason': 'Lengthens tight hip flexors shortened by sitting.'},
          {'name': 'Cat-Cow Spine Reset', 'category': 'Spinal Column', 'sets': 3, 'reps': '12 deep breaths', 'icon': 'fa-heartbeat', 'reason': 'Restores natural spinal curvature and relieves lower back tightness.'}
        ]
      },
      'weight_loss': {
        title: 'Weight Loss & Metabolic HIIT',
        insight: `High metabolic output routines designed to burn maximum calories in short 15-30 min windows.`,
        exercises: [
          {'name': 'High-Knee Desk Burpees', 'category': 'Full Body HIIT', 'sets': 4, 'reps': '45 secs', 'icon': 'fa-fire-alt', 'reason': 'Maximal metabolic rate spike and fat loss.'},
          {'name': 'Chair Air Squat Jumps', 'category': 'Lower Body & Cardio', 'sets': 4, 'reps': '20 reps', 'icon': 'fa-bolt', 'reason': 'High calorie burning plyometric movement.'},
          {'name': 'Bicycle Core Crunches', 'category': 'Abs & Obliques', 'sets': 3, 'reps': '20 reps', 'icon': 'fa-check', 'reason': 'Shreds abdominal fat while engaging core stabilizers.'},
          {'name': 'Speed Mountain Climbers', 'category': 'Cardio Burst', 'sets': 4, 'reps': '45 secs', 'icon': 'fa-running', 'reason': 'Elevates heart rate quickly between work tasks.'},
          {'name': 'Jumping Jacks & Shadow Boxing', 'category': 'Aerobic Cardio', 'sets': 4, 'reps': '60 secs', 'icon': 'fa-heartbeat', 'reason': 'Boosts blood circulation and calorie expenditure.'}
        ]
      }
    };

    const selected = goalDatabase[goal] || goalDatabase['lean_athletic'];

    return {
      exercises: selected.exercises,
      ai_summary: {
        goal_title: selected.title,
        daily_duration: `${time} minutes`,
        recommended_frequency: '4-5 Days / Week',
        ai_insight: selected.insight
      }
    };
  }
});
