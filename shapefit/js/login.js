/**
 * ShapeFit - Page 1: Login & IT Professional Onboarding Logic
 * Fully Bug-Fixed with Fail-Safe Async Syncing
 */

document.addEventListener('DOMContentLoaded', () => {
  // Navigation Steps
  let currentStep = 1;
  const totalSteps = 3;

  const stepItems = document.querySelectorAll('.step-item');
  const stepFill = document.getElementById('stepProgressFill');
  const formSections = document.querySelectorAll('.form-section');

  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnDemo = document.getElementById('btnDemo');
  const toastMsg = document.getElementById('toastMsg');

  // Diet Selection Cards
  const dietCards = document.querySelectorAll('.diet-card');
  let selectedDiet = 'egg_veg'; // Default option

  // Time & Routine Inputs
  const timeSlider = document.getElementById('exerciseTime');
  const timeDisplay = document.getElementById('timeDisplay');
  const deskHoursSlider = document.getElementById('deskHours');
  const deskHoursDisplay = document.getElementById('deskHoursDisplay');

  // Initial Slider Updates
  if (timeSlider && timeDisplay) {
    timeSlider.addEventListener('input', (e) => {
      timeDisplay.textContent = `${e.target.value} Mins / Day`;
    });
  }

  if (deskHoursSlider && deskHoursDisplay) {
    deskHoursSlider.addEventListener('input', (e) => {
      deskHoursDisplay.textContent = `${e.target.value} Hours`;
    });
  }

  // Handle Diet Card Selection
  dietCards.forEach(card => {
    card.addEventListener('click', () => {
      dietCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      const radio = card.querySelector('input[type="radio"]');
      if (radio) {
        radio.checked = true;
        selectedDiet = radio.value;
      }
    });
  });

  // Step Navigation Handler
  function updateStepView(step) {
    currentStep = step;

    // Update Progress Fill Line
    const percentage = ((step - 1) / (totalSteps - 1)) * 100;
    if (stepFill) {
      stepFill.style.width = `${percentage}%`;
    }

    // Update Step Indicators
    stepItems.forEach((item, index) => {
      const stepNum = index + 1;
      item.classList.remove('active', 'completed');
      if (stepNum === currentStep) {
        item.classList.add('active');
      } else if (stepNum < currentStep) {
        item.classList.add('completed');
      }
    });

    // Show active section
    formSections.forEach((section, index) => {
      if (index + 1 === currentStep) {
        section.classList.add('active');
      } else {
        section.classList.remove('active');
      }
    });

    // Buttons visibility & text
    if (currentStep === 1) {
      btnPrev.style.visibility = 'visible';
      btnPrev.innerHTML = '<i class="fas fa-arrow-left"></i> Back to Dashboard';
      btnNext.innerHTML = 'Next: Diet Choice <i class="fas fa-arrow-right"></i>';
    } else if (currentStep === 2) {
      btnPrev.style.visibility = 'visible';
      btnPrev.innerHTML = '<i class="fas fa-arrow-left"></i> Back';
      btnNext.innerHTML = 'Next: Desk Routine <i class="fas fa-arrow-right"></i>';
    } else {
      btnPrev.style.visibility = 'visible';
      btnPrev.innerHTML = '<i class="fas fa-arrow-left"></i> Back';
      btnNext.innerHTML = 'Complete Login & Create Plan <i class="fas fa-check-circle"></i>';
    }
  }

  // Next Button Click
  if (btnNext) {
    btnNext.addEventListener('click', (e) => {
      e.preventDefault();
      if (currentStep < totalSteps) {
        if (validateStep(currentStep)) {
          updateStepView(currentStep + 1);
        }
      } else {
        // Final submission
        if (validateStep(currentStep)) {
          saveUserSessionAndLogin();
        }
      }
    });
  }

  // Previous / Back Button Click
  if (btnPrev) {
    btnPrev.addEventListener('click', (e) => {
      e.preventDefault();
      if (currentStep > 1) {
        updateStepView(currentStep - 1);
      } else {
        window.location.href = 'dashboard.html';
      }
    });
  }

  // Real-time input listeners to clear inline error styling
  const step1Inputs = ['userName', 'userEmail', 'itRole', 'workShift'];
  step1Inputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      const clearErr = () => {
        el.style.borderColor = '';
        el.style.boxShadow = '';
      };
      el.addEventListener('input', clearErr);
      el.addEventListener('change', clearErr);
    }
  });

  // Demo User Quick Fill
  if (btnDemo) {
    btnDemo.addEventListener('click', () => {
      const nameInput = document.getElementById('userName');
      const emailInput = document.getElementById('userEmail');
      const roleSelect = document.getElementById('itRole');
      const shiftSelect = document.getElementById('workShift');

      nameInput.value = 'Rahul Sharma';
      emailInput.value = 'rahul.sharma@techcorp.com';
      roleSelect.value = 'Software Engineer (Frontend/Fullstack)';
      shiftSelect.value = 'General Shift (9 AM - 6 PM)';

      // Clear any previous error styling
      [nameInput, emailInput, roleSelect, shiftSelect].forEach(el => {
        if (el) {
          el.style.borderColor = '';
          el.style.boxShadow = '';
        }
      });
      
      const routineDesc = document.getElementById('routineDescription');
      if (routineDesc) {
        routineDesc.value = 'I work 9 AM to 6 PM as a Senior Fullstack Engineer. I have daily standup at 10 AM and client reviews from 3-4 PM. I can get 30 mins free at 7 PM to perform exercises.';
      }

      // Select Egg + Indian Veg diet
      const eggDietCard = document.querySelector('.diet-card[data-diet="egg_veg"]');
      if (eggDietCard) eggDietCard.click();

      // Set sliders
      if (timeSlider) {
        timeSlider.value = 30;
        timeDisplay.textContent = '30 Mins / Day';
      }
      if (deskHoursSlider) {
        deskHoursSlider.value = 9;
        deskHoursDisplay.textContent = '9 Hours';
      }

      showToast('⚡ Quick Demo Profile Loaded! Click Next to proceed.');
    });
  }

  // Step 1 Validation
  function validateStep(step) {
    if (step === 1) {
      const nameInput = document.getElementById('userName');
      const emailInput = document.getElementById('userEmail');
      const roleSelect = document.getElementById('itRole');
      const shiftSelect = document.getElementById('workShift');

      const nameVal = nameInput ? nameInput.value.trim() : '';
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const roleVal = roleSelect ? roleSelect.value.trim() : '';
      const shiftVal = shiftSelect ? shiftSelect.value.trim() : '';

      let isValid = true;

      // Validate Full Name
      if (!nameVal) {
        if (nameInput) {
          nameInput.style.borderColor = '#ff5252';
          nameInput.style.boxShadow = '0 0 10px rgba(255, 82, 82, 0.3)';
        }
        isValid = false;
      } else if (nameInput) {
        nameInput.style.borderColor = '';
        nameInput.style.boxShadow = '';
      }

      // Validate Work Email
      if (!emailVal) {
        if (emailInput) {
          emailInput.style.borderColor = '#ff5252';
          emailInput.style.boxShadow = '0 0 10px rgba(255, 82, 82, 0.3)';
        }
        isValid = false;
      } else if (emailInput) {
        emailInput.style.borderColor = '';
        emailInput.style.boxShadow = '';
      }

      // Validate IT Role
      if (!roleVal) {
        if (roleSelect) {
          roleSelect.style.borderColor = '#ff5252';
          roleSelect.style.boxShadow = '0 0 10px rgba(255, 82, 82, 0.3)';
        }
        isValid = false;
      } else if (roleSelect) {
        roleSelect.style.borderColor = '';
        roleSelect.style.boxShadow = '';
      }

      // Validate Work Shift
      if (!shiftVal) {
        if (shiftSelect) {
          shiftSelect.style.borderColor = '#ff5252';
          shiftSelect.style.boxShadow = '0 0 10px rgba(255, 82, 82, 0.3)';
        }
        isValid = false;
      } else if (shiftSelect) {
        shiftSelect.style.borderColor = '';
        shiftSelect.style.boxShadow = '';
      }

      if (!isValid) {
        showToast('⚠️ Please fill in all required Step 1 fields (Name, Email, Role, and Shift) to proceed.', true);
        return false;
      }
    }
    return true;
  }

  // Toast message prompt
  function showToast(message, isError = false) {
    if (!toastMsg) return;
    toastMsg.textContent = message;
    toastMsg.style.display = 'block';
    if (isError) {
      toastMsg.style.background = 'rgba(255, 82, 82, 0.15)';
      toastMsg.style.borderColor = 'rgba(255, 82, 82, 0.3)';
      toastMsg.style.color = '#ff5252';
    } else {
      toastMsg.style.background = 'rgba(0, 230, 118, 0.15)';
      toastMsg.style.borderColor = 'rgba(0, 230, 118, 0.3)';
      toastMsg.style.color = '#00e676';
    }

    setTimeout(() => {
      toastMsg.style.display = 'none';
    }, 3500);
  }

  // Save session and trigger Python API backend sync (Fail-Safe Non-Blocking)
  function saveUserSessionAndLogin() {
    const routineDescInput = document.getElementById('routineDescription');

    const userProfile = {
      name: document.getElementById('userName').value.trim() || 'IT Professional',
      email: document.getElementById('userEmail').value.trim() || 'user@tech.com',
      itRole: document.getElementById('itRole').value,
      workShift: document.getElementById('workShift').value,
      dietPreference: selectedDiet,
      dietName: getDietName(selectedDiet),
      availableTimeMins: parseInt(timeSlider ? timeSlider.value : 30, 10) || 30,
      deskSittingHours: parseInt(deskHoursSlider ? deskHoursSlider.value : 8, 10) || 8,
      preferredWorkoutWindow: document.getElementById('workoutWindow').value,
      fatigueLevel: document.getElementById('fatigueLevel').value,
      routineDescription: routineDescInput ? routineDescInput.value.trim() : '',
      loginTimestamp: new Date().toISOString()
    };

    // Save profile into LocalStorage
    localStorage.setItem('shapefit_user', JSON.stringify(userProfile));

    showToast('🚀 Profile saved! Logging in & launching your IT Fitness Hub...');

    // Dynamic non-blocking backend sync
    const backendUrl = window.location.origin.startsWith('http') ? 
      `${window.location.origin}/api/profile` : 
      'http://localhost:5000/api/profile';

    // Fire & forget sync with timeout protection so page NEVER gets stuck
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 800);

    fetch(backendUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userProfile),
      signal: controller.signal
    })
    .catch(() => {})
    .finally(() => {
      clearTimeout(timeoutId);
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 600);
    });
  }

  function getDietName(code) {
    switch(code) {
      case 'egg_veg': return 'Egg in Diet + Indian Veg';
      case 'pure_veg': return 'Pure Indian Vegetarian';
      case 'non_veg': return 'Non-Veg + Indian Veg';
      default: return 'Indian Vegetarian';
    }
  }
});
