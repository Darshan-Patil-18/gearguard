// js/utils.js
// Utility functions for GearGuard

class Utils {
  // Show toast notification
  static showToast(message, type = 'info', duration = 3000) {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'info-circle';
    switch(type) {
      case 'success': icon = 'check-circle'; break;
      case 'error': icon = 'exclamation-circle'; break;
      case 'warning': icon = 'exclamation-triangle'; break;
    }
    
    toast.innerHTML = `
      <i class="fas fa-${icon}"></i>
      <span>${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Remove toast after duration
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, duration);
    
    return toast;
  }
  
  // Format date to readable string
  static formatDate(dateString) {
    if (!dateString) return 'Not scheduled';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
  
  // Format duration (hours to readable format)
  static formatDuration(hours) {
    if (!hours) return 'N/A';
    
    if (hours < 1) {
      const minutes = Math.round(hours * 60);
      return `${minutes} min`;
    } else if (hours === 1) {
      return '1 hour';
    } else if (hours < 8) {
      return `${hours} hours`;
    } else {
      const days = Math.floor(hours / 8);
      const remainingHours = hours % 8;
      
      if (remainingHours === 0) {
        return `${days} day${days > 1 ? 's' : ''}`;
      } else {
        return `${days} day${days > 1 ? 's' : ''} ${remainingHours} hour${remainingHours > 1 ? 's' : ''}`;
      }
    }
  }
  
  // Generate random avatar color based on name
  static getAvatarColor(name) {
    const colors = [
      '#3498db', '#2ecc71', '#e74c3c', '#f39c12', 
      '#9b59b6', '#1abc9c', '#34495e', '#d35400'
    ];
    
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return colors[Math.abs(hash) % colors.length];
  }
  
  // Get initials from name
  static getInitials(name) {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }
  
  // Create avatar element
  static createAvatar(name, size = 'md') {
    const avatar = document.createElement('div');
    avatar.className = `avatar avatar-${size}`;
    avatar.style.backgroundColor = this.getAvatarColor(name);
    avatar.textContent = this.getInitials(name);
    avatar.title = name;
    return avatar;
  }
  
  // Debounce function
  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
  
  // Get equipment image placeholder
  static getEquipmentImage(type) {
    const images = {
      'cnc-machine': 'fas fa-industry',
      'robotic-arm': 'fas fa-robot',
      'hvac-system': 'fas fa-fan',
      'forklift': 'fas fa-truck',
      'packaging-machine': 'fas fa-box'
    };
    
    return images[type] || 'fas fa-cog';
  }
  
  // Calculate days until due
  static getDaysUntilDue(dateString) {
    if (!dateString) return null;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const dueDate = new Date(dateString);
    dueDate.setHours(0, 0, 0, 0);
    
    const diffTime = dueDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  
  // Check if request is overdue
  static isOverdue(dateString) {
    const daysUntilDue = this.getDaysUntilDue(dateString);
    return daysUntilDue !== null && daysUntilDue < 0;
  }
  
  // Generate unique ID
  static generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
  
  // Validate form
  static validateForm(formData, requiredFields) {
    const errors = [];
    
    requiredFields.forEach(field => {
      if (!formData[field] || formData[field].trim() === '') {
        errors.push(`${field} is required`);
      }
    });
    
    return errors;
  }
}

// Export for use in other modules
window.Utils = Utils;