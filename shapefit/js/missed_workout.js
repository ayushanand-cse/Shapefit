/**
 * ShapeFit - Page 5: Missed Workout Adaptive Recalculation Engine
 */

document.addEventListener('DOMContentLoaded', () => {
  const userProfile = JSON.parse(localStorage.getItem('shapefit_user')) || {
    name: 'IT Professional',
    availableTimeMins: 30,
    deskSittingHours: 8
  };

  const customSchedule = JSON.parse(localStorage.getItem('shapefit_custom_schedule')) || {
    exercises: [
      { name: 'Bodyweight Push-ups', category: 'Upper Body', sets: 3, reps: '12-15 reps' },
      { name: 'Desk Mountain Climbers', category: 'Cardio & Core', sets: 3, reps: '45 secs' },
      { name: 'Plank Hold to Scapular Pulls', category: 'Core & Posture', sets: 3, reps: '60 secs' },
      { name: 'Glute Bridges (Chair/Floor)', category: 'Lower Body', sets: 3, reps: '15 reps' }
    ]
  };

  // DOM Elements
  const missedListContainer = document.getElementById('missedListContainer');
  const btnRecalculate = document.getElementById('btnRecalculate');
  const recalculationResults = document.getElementById('recalculationResults');
  const remainingDaysSelect = document.getElementById('remainingDays');
  const toastMsg = document.getElementById('toastMsg');

  // Render Checkbox list of user's active exercises to mark as missed
  renderMissedChecklist();

  function renderMissedChecklist() {
    if (!missedListContainer) return;

    let html = '';
    customSchedule.exercises.forEach((ex, idx) => {
      html += `
        <label class="missed-ex-item">
          <input type="checkbox" class="missed-cb" value="${idx}">
          <div class="missed-info">
            <div class="missed-title">${ex.name}</div>
            <div class="missed-meta">${ex.category} • ${ex.sets || 3} Sets planned</div>
          </div>
          <span class="status-pill status-missed">Mark as Missed</span>
        </label>
      `;
    });

    missedListContainer.innerHTML = html;
  }

  // Handle Recalculate Button Click
  if (btnRecalculate) {
    btnRecalculate.addEventListener('click', () => {
      recalculateSchedule();
    });
  }

  function recalculateSchedule() {
    const checkedBoxes = document.querySelectorAll('.missed-cb:checked');
    const missedExercises = [];

    checkedBoxes.forEach(cb => {
      const idx = parseInt(cb.value, 10);
      if (customSchedule.exercises[idx]) {
        missedExercises.push(customSchedule.exercises[idx]);
      }
    });

    if (missedExercises.length === 0) {
      showToast('⚠️ Please select at least one missed exercise to recalculate.');
      return;
    }

    const days = parseInt(remainingDaysSelect ? remainingDaysSelect.value : 3, 10);

    const payload = {
      missed_exercises: missedExercises,
      remaining_days: days,
      user_profile: userProfile
    };

    // Call Python backend server for recalculation
    fetch('http://localhost:5000/api/recalculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
      renderRecalculatedResults(data.recalculated_plan, missedExercises.length, days);
    })
    .catch(err => {
      console.warn('Backend server offline, running fallback recalculation logic:', err);
      const fallback = getFallbackRecalculation(missedExercises, days);
      renderRecalculatedResults(fallback, missedExercises.length, days);
    });
  }

  function renderRecalculatedResults(plan, count, days) {
    if (!recalculationResults) return;

    let html = `
      <div class="ai-insight-box" style="margin-top: 1.5rem;">
        <div class="ai-icon-large"><i class="fas fa-magic"></i></div>
        <div>
          <h3>AI Schedule Adaptation: <span>${count} Missed Workout Block(s)</span></h3>
          <p>Don't panic! Missing workouts happens to every IT professional during sprint crunches and production hotfixes. Our algorithm has re-balanced your workout volume over the next ${days} days without overloading your schedule.</p>
        </div>
      </div>

      <div class="recalc-grid" style="display: grid; gap: 1rem; margin-top: 1.5rem;">
    `;

    plan.forEach(item => {
      html += `
        <div class="edit-ex-card" style="border-left: 4px solid var(--accent-orange);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
            <span style="font-family: var(--font-heading); font-weight: 700; font-size: 1.1rem; color: var(--text-main);">
              <i class="fas fa-redo" style="color: var(--accent-orange);"></i> ${item.exercise}
            </span>
            <span class="ex-sets-badge" style="background: rgba(255, 145, 0, 0.15); color: #ff9100; border-color: rgba(255, 145, 0, 0.3);">
              ${item.original_missed_sets} Missed Sets
            </span>
          </div>
          <p style="font-size: 0.9rem; color: var(--text-muted);">
            <strong>⚡ Recalculated AI Strategy:</strong> ${item.recalculated_strategy}
          </p>
        </div>
      `;
    });

    html += `</div>`;

    recalculationResults.innerHTML = html;
    showToast('🚀 Workout schedule successfully updated!');
  }

  function getFallbackRecalculation(missed, days) {
    return missed.map(ex => ({
      exercise: ex.name,
      original_missed_sets: ex.sets || 3,
      recalculated_strategy: `Split ${ex.sets || 3} missed sets into 1-minute desk micro-sets spread across your next ${days} working days.`
    }));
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
