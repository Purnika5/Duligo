/**
 * DULIGO - Main Application Entrypoint & Bootstrap
 * Orchestrates initialization, theme state, audio unlocks, and app lifecycle
 */

document.addEventListener('DOMContentLoaded', async () => {
  console.log("🚀 Initializing Duligo Learning Platform...");

  // 1. Initialize Theme (Light / Dark mode)
  initTheme();

  // 2. Initialize Sound Unlock on first user click
  const unlockAudio = () => {
    if (window.soundService) {
      window.soundService.initAudioContext();
    }
    document.removeEventListener('click', unlockAudio);
    document.removeEventListener('keydown', unlockAudio);
  };
  document.addEventListener('click', unlockAudio);
  document.addEventListener('keydown', unlockAudio);

  // 3. Login gate: require credentials before showing the app
  const sessionUser = window.authService.getSession();
  if (!sessionUser) {
    window.location.replace('login.html');
    return;
  }

  // 4. Returning session: load profile, check onboarding, render
  window.storageService.login(sessionUser, window.authService.load()[sessionUser].name);
  if (!window.storageService.data.onboardingComplete) {
    setTimeout(() => window.uiManager.showOnboardingWizard(), 400);
  }
  await window.uiManager.renderActiveView();

  console.log("✅ Duligo loaded successfully. Ready to learn!");
});

/**
 * Dark / Light Theme Toggle Management
 */
function initTheme() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  const themeIcon = document.getElementById('theme-icon');
  const savedTheme = localStorage.getItem('duligo_theme') || 'light';

  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme, themeIcon);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('duligo_theme', newTheme);
      updateThemeIcon(newTheme, themeIcon);

      if (window.soundService) {
        window.soundService.play('pop');
      }
    });
  }
}

function updateThemeIcon(theme, iconEl) {
  if (!iconEl) return;
  iconEl.textContent = theme === 'dark' ? '☀️' : '🌙';
  const label = document.querySelector('#theme-toggle-btn span');
  if (label) {
    label.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  }
}
