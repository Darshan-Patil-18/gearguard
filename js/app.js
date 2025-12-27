// js/app.js
// Main application initialization

class GearGuardApp {
  constructor() {
    this.initializeApp();
  }
  
  initializeApp() {
    // Set active nav link based on current page
    this.setActiveNavLink();
    
    // Initialize page-specific functionality
    this.initializePage();
  }
  
  setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === currentPage) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }
  
  initializePage() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    switch(currentPage) {
      case 'index.html':
        // Kanban board is initialized in kanban.js
        break;
      case 'equipment.html':
        // Equipment page
        if (typeof EquipmentManager !== 'undefined') {
          new EquipmentManager();
        }
        break;
      case 'teams.html':
        // Teams page
        if (typeof TeamManager !== 'undefined') {
          new TeamManager();
        }
        break;
      case 'calendar.html':
        // Calendar page
        if (typeof MaintenanceCalendar !== 'undefined') {
          new MaintenanceCalendar();
        }
        break;
      case 'reports.html':
        // Reports page
        if (typeof ReportManager !== 'undefined') {
          new ReportManager();
        }
        break;
    }
  }
  
  // Global utility function to navigate between pages
  static navigateTo(page) {
    window.location.href = page;
  }
  
  // Global utility to show loading state
  static showLoading(selector) {
    const element = document.querySelector(selector);
    if (element) {
      element.classList.add('loading');
    }
  }
  
  static hideLoading(selector) {
    const element = document.querySelector(selector);
    if (element) {
      element.classList.remove('loading');
    }
  }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.gearGuardApp = new GearGuardApp();
});

// Export for use in other modules
window.GearGuardApp = GearGuardApp;