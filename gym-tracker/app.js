// ========================================
// GYM TRACKER - Application Logic
// ========================================

// State
const state = {
  workouts: [],
  deleteTargetId: null
};

// DOM Elements
const elements = {
  currentDate: document.getElementById('current-date'),
  totalWorkouts: document.getElementById('total-workouts'),
  weeklyWorkouts: document.getElementById('weekly-workouts'),
  totalVolume: document.getElementById('total-volume'),
  workoutForm: document.getElementById('workout-form'),
  workoutList: document.getElementById('workout-list'),
  exerciseName: document.getElementById('exercise-name'),
  sets: document.getElementById('sets'),
  reps: document.getElementById('reps'),
  weight: document.getElementById('weight'),
  notes: document.getElementById('notes'),
  deleteModal: document.getElementById('delete-modal'),
  confirmDelete: document.getElementById('confirm-delete'),
  cancelDelete: document.getElementById('cancel-delete')
};

// Initialize
function init() {
  loadWorkouts();
  updateDate();
  updateStats();
  renderWorkouts();
  setupEventListeners();
}

// Event Listeners
function setupEventListeners() {
  elements.workoutForm.addEventListener('submit', handleAddWorkout);
  elements.confirmDelete.addEventListener('click', handleConfirmDelete);
  elements.cancelDelete.addEventListener('click', hideDeleteModal);
  elements.deleteModal.addEventListener('click', (e) => {
    if (e.target === elements.deleteModal) hideDeleteModal();
  });
}

// Update current date display
function updateDate() {
  const now = new Date();
  const options = { weekday: 'short', month: 'short', day: 'numeric' };
  elements.currentDate.textContent = now.toLocaleDateString('en-US', options);
}

// Load workouts from localStorage
function loadWorkouts() {
  const saved = localStorage.getItem('gymTracker_workouts');
  if (saved) {
    state.workouts = JSON.parse(saved);
  }
}

// Save workouts to localStorage
function saveWorkouts() {
  localStorage.setItem('gymTracker_workouts', JSON.stringify(state.workouts));
}

// Generate unique ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Handle form submission
function handleAddWorkout(e) {
  e.preventDefault();

  const workout = {
    id: generateId(),
    exercise: elements.exerciseName.value.trim(),
    sets: parseInt(elements.sets.value),
    reps: parseInt(elements.reps.value),
    weight: parseFloat(elements.weight.value),
    notes: elements.notes.value.trim(),
    date: new Date().toISOString(),
    volume: parseInt(elements.sets.value) * parseInt(elements.reps.value) * parseFloat(elements.weight.value)
  };

  state.workouts.unshift(workout);
  saveWorkouts();
  updateStats();
  renderWorkouts();
  resetForm();
}

// Reset form
function resetForm() {
  elements.workoutForm.reset();
  elements.exerciseName.focus();
}

// Update statistics
function updateStats() {
  // Total workouts
  elements.totalWorkouts.textContent = state.workouts.length;

  // Weekly workouts
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const weeklyCount = state.workouts.filter(w => new Date(w.date) >= oneWeekAgo).length;
  elements.weeklyWorkouts.textContent = weeklyCount;

  // Total volume
  const totalVol = state.workouts.reduce((sum, w) => sum + (w.volume || 0), 0);
  elements.totalVolume.textContent = formatNumber(totalVol);
}

// Format large numbers
function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
}

// Render workout list
function renderWorkouts() {
  if (state.workouts.length === 0) {
    elements.workoutList.innerHTML = `
      <div class="empty-state">
        <span class="comment">// no workouts logged yet</span>
      </div>
    `;
    return;
  }

  elements.workoutList.innerHTML = state.workouts.map(workout => `
    <div class="workout-item" data-id="${workout.id}">
      <div class="workout-info">
        <div class="workout-name">
          <span class="variable">${escapeHtml(workout.exercise)}</span>
        </div>
        <div class="workout-details">
          <span><span class="property">sets</span><span class="punctuation">:</span> <span class="number">${workout.sets}</span></span>
          <span><span class="property">reps</span><span class="punctuation">:</span> <span class="number">${workout.reps}</span></span>
          <span><span class="property">weight</span><span class="punctuation">:</span> <span class="number">${workout.weight}</span><span class="comment">kg</span></span>
          <span><span class="property">volume</span><span class="punctuation">:</span> <span class="function">${workout.volume}</span></span>
        </div>
        ${workout.notes ? `
          <div class="workout-notes">
            <span class="string">"${escapeHtml(workout.notes)}"</span>
          </div>
        ` : ''}
        <div class="workout-date">
          <span class="comment">// ${formatDate(workout.date)}</span>
        </div>
      </div>
      <div class="workout-actions">
        <button class="btn-delete" onclick="showDeleteModal('${workout.id}')">
          <span class="keyword">del</span>
        </button>
      </div>
    </div>
  `).join('');
}

// Format date for display
function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours === 0) {
      const minutes = Math.floor(diff / (1000 * 60));
      return minutes <= 1 ? 'just now' : `${minutes}m ago`;
    }
    return `${hours}h ago`;
  }
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Delete functionality
function showDeleteModal(id) {
  state.deleteTargetId = id;
  elements.deleteModal.classList.remove('hidden');
}

function hideDeleteModal() {
  state.deleteTargetId = null;
  elements.deleteModal.classList.add('hidden');
}

function handleConfirmDelete() {
  if (state.deleteTargetId) {
    state.workouts = state.workouts.filter(w => w.id !== state.deleteTargetId);
    saveWorkouts();
    updateStats();
    renderWorkouts();
  }
  hideDeleteModal();
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Escape to close modal
  if (e.key === 'Escape' && !elements.deleteModal.classList.contains('hidden')) {
    hideDeleteModal();
  }

  // Ctrl/Cmd + Enter to submit form
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    const activeElement = document.activeElement;
    if (activeElement.closest('#workout-form')) {
      elements.workoutForm.requestSubmit();
    }
  }
});

// Initialize app
init();
