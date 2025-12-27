// js/calendar.js
// Calendar functionality for GearGuard

class MaintenanceCalendar {
  constructor() {
    this.currentDate = new Date();
    this.currentYear = this.currentDate.getFullYear();
    this.currentMonth = this.currentDate.getMonth();
    this.selectedDate = null;
    this.initialize();
  }
  
  initialize() {
    this.renderCalendar();
    this.updateStats();
    this.setupEventListeners();
    this.populateEquipmentSelect();
  }
  
  renderCalendar() {
    const calendarGrid = document.getElementById('calendarGrid');
    if (!calendarGrid) return;
    
    // Clear calendar
    calendarGrid.innerHTML = '';
    
    // Update month display
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    document.getElementById('currentMonth').textContent = 
      `${monthNames[this.currentMonth]} ${this.currentYear}`;
    
    // Create day headers
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayNames.forEach(day => {
      const dayHeader = document.createElement('div');
      dayHeader.className = 'calendar-day-header';
      dayHeader.textContent = day;
      calendarGrid.appendChild(dayHeader);
    });
    
    // Get first day of month and total days
    const firstDay = new Date(this.currentYear, this.currentMonth, 1).getDay();
    const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
    
    // Get today's date for comparison
    const today = new Date();
    const isToday = (day) => {
      return day === today.getDate() && 
             this.currentMonth === today.getMonth() && 
             this.currentYear === today.getFullYear();
    };
    
    // Add empty cells for days before first day of month
    for (let i = 0; i < firstDay; i++) {
      const emptyDay = document.createElement('div');
      emptyDay.className = 'calendar-day empty';
      calendarGrid.appendChild(emptyDay);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dayElement = document.createElement('div');
      dayElement.className = 'calendar-day';
      if (isToday(day)) {
        dayElement.classList.add('today');
      }
      
      dayElement.innerHTML = `<div class="calendar-day-number">${day}</div>`;
      
      // Add events for this day
      const events = this.getEventsForDay(day);
      events.forEach(event => {
        const eventElement = document.createElement('div');
        eventElement.className = 'calendar-event';
        eventElement.innerHTML = `
          <strong>${event.equipmentName}</strong><br>
          ${event.subject}
        `;
        eventElement.title = `${event.subject}\n${event.description || ''}`;
        eventElement.addEventListener('click', () => {
          this.viewEventDetails(event);
        });
        dayElement.appendChild(eventElement);
      });
      
      // Add click handler for scheduling
      dayElement.addEventListener('click', (e) => {
        if (!e.target.classList.contains('calendar-event')) {
          this.selectDate(day);
        }
      });
      
      calendarGrid.appendChild(dayElement);
    }
  }
  
  getEventsForDay(day) {
    const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    // Get preventive maintenance requests for this date
    return window.GearGuardData.maintenanceRequests.filter(request => {
      return request.requestType === 'Preventive' && 
             request.scheduledDate === dateStr;
    });
  }
  
  updateStats() {
    const today = new Date();
    const currentMonthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    
    // Count scheduled preventive maintenance
    const scheduledPreventive = window.GearGuardData.maintenanceRequests
      .filter(req => req.requestType === 'Preventive' && req.status !== 'Scrap')
      .length;
    
    // Count completed this month
    const completedThisMonth = window.GearGuardData.maintenanceRequests
      .filter(req => {
        if (req.requestType !== 'Preventive' || req.status !== 'Repaired') return false;
        
        const completedDate = new Date(req.scheduledDate);
        return completedDate.getFullYear() === today.getFullYear() &&
               completedDate.getMonth() === today.getMonth();
      })
      .length;
    
    // Count overdue preventive
    const overduePreventive = window.GearGuardData.maintenanceRequests
      .filter(req => {
        if (req.requestType !== 'Preventive' || req.status === 'Scrap') return false;
        
        const scheduledDate = new Date(req.scheduledDate);
        return scheduledDate < today && req.status !== 'Repaired';
      })
      .length;
    
    // Count upcoming this week
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const upcomingWeek = window.GearGuardData.maintenanceRequests
      .filter(req => {
        if (req.requestType !== 'Preventive' || req.status === 'Scrap' || req.status === 'Repaired') 
          return false;
        
        const scheduledDate = new Date(req.scheduledDate);
        return scheduledDate >= today && scheduledDate <= nextWeek;
      })
      .length;
    
    // Update DOM
    document.getElementById('scheduledPreventive').textContent = scheduledPreventive;
    document.getElementById('completedThisMonth').textContent = completedThisMonth;
    document.getElementById('overduePreventive').textContent = overduePreventive;
    document.getElementById('upcomingWeek').textContent = upcomingWeek;
  }
  
  setupEventListeners() {
    // Navigation buttons
    const prevMonthBtn = document.getElementById('prevMonthBtn');
    if (prevMonthBtn) {
      prevMonthBtn.addEventListener('click', () => {
        this.navigateMonth(-1);
      });
    }
    
    const nextMonthBtn = document.getElementById('nextMonthBtn');
    if (nextMonthBtn) {
      nextMonthBtn.addEventListener('click', () => {
        this.navigateMonth(1);
      });
    }
    
    // Add preventive button
    const addPreventiveBtn = document.getElementById('addPreventiveBtn');
    if (addPreventiveBtn) {
      addPreventiveBtn.addEventListener('click', () => {
        this.showScheduleModal();
      });
    }
    
    // Modal buttons
    const closeModalBtn = document.getElementById('closeScheduleModalBtn');
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => {
        this.hideScheduleModal();
      });
    }
    
    const cancelBtn = document.getElementById('cancelScheduleBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.hideScheduleModal();
      });
    }
    
    // Save schedule button
    const saveBtn = document.getElementById('saveScheduleBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        this.savePreventiveSchedule();
      });
    }
    
    // Date input change
    const scheduleDateInput = document.getElementById('scheduleDate');
    if (scheduleDateInput) {
      // Set default to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      scheduleDateInput.value = tomorrow.toISOString().split('T')[0];
      
      scheduleDateInput.addEventListener('change', (e) => {
        // Update calendar to selected date
        const selectedDate = new Date(e.target.value);
        this.currentYear = selectedDate.getFullYear();
        this.currentMonth = selectedDate.getMonth();
        this.renderCalendar();
      });
    }
  }
  
  populateEquipmentSelect() {
    const select = document.getElementById('scheduleEquipment');
    if (!select) return;
    
    // Clear existing options except first
    while (select.options.length > 1) select.remove(1);
    
    // Add equipment options (only active equipment)
    window.GearGuardData.equipment.forEach(equipment => {
      if (!equipment.isScrapped) {
        const option = document.createElement('option');
        option.value = equipment.id;
        option.textContent = `${equipment.name} (${equipment.serialNumber})`;
        select.appendChild(option);
      }
    });
  }
  
  navigateMonth(delta) {
    this.currentMonth += delta;
    
    // Adjust year if needed
    if (this.currentMonth < 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else if (this.currentMonth > 11) {
      this.currentMonth = 0;
      this.currentYear++;
    }
    
    this.renderCalendar();
  }
  
  selectDate(day) {
    this.selectedDate = new Date(this.currentYear, this.currentMonth, day);
    
    // Format date for input
    const year = this.selectedDate.getFullYear();
    const month = String(this.selectedDate.getMonth() + 1).padStart(2, '0');
    const dayStr = String(this.selectedDate.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${dayStr}`;
    
    // Show schedule modal with selected date
    this.showScheduleModal();
    
    // Set date in form
    setTimeout(() => {
      document.getElementById('scheduleDate').value = dateStr;
    }, 100);
    
    Utils.showToast(`Selected date: ${Utils.formatDate(dateStr)}`, 'info');
  }
  
  showScheduleModal() {
    const modal = document.getElementById('scheduleModal');
    if (modal) {
      modal.classList.add('active');
      document.getElementById('scheduleForm').reset();
      
      // Set default date to tomorrow if no date selected
      if (!this.selectedDate) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        document.getElementById('scheduleDate').value = tomorrow.toISOString().split('T')[0];
      }
    }
  }
  
  hideScheduleModal() {
    const modal = document.getElementById('scheduleModal');
    if (modal) {
      modal.classList.remove('active');
      this.selectedDate = null;
    }
  }
  
  savePreventiveSchedule() {
    // Validate form
    const formData = {
      equipmentId: document.getElementById('scheduleEquipment').value,
      date: document.getElementById('scheduleDate').value,
      subject: document.getElementById('scheduleSubject').value.trim(),
      description: document.getElementById('scheduleDescription').value.trim(),
      team: document.getElementById('scheduleTeam').value,
      recurrence: document.getElementById('scheduleRecurrence').value
    };
    
    // Validate required fields
    const errors = Utils.validateForm(formData, ['equipmentId', 'date', 'subject']);
    if (errors.length > 0) {
      errors.forEach(error => Utils.showToast(error, 'error'));
      return;
    }
    
    // Get equipment details
    const equipment = window.GearGuardData.getEquipmentById(parseInt(formData.equipmentId));
    if (!equipment) {
      Utils.showToast('Selected equipment not found', 'error');
      return;
    }
    
    // Create preventive maintenance request
    const newRequest = {
      subject: formData.subject,
      equipmentId: parseInt(formData.equipmentId),
      equipmentName: equipment.name,
      requestType: 'Preventive',
      team: formData.team || equipment.maintenanceTeam,
      technician: 'Unassigned',
      technicianAvatar: 'avatar' + Math.floor(Math.random() * 9 + 1),
      scheduledDate: formData.date,
      duration: 0,
      status: 'New',
      priority: 'Medium',
      isOverdue: Utils.isOverdue(formData.date),
      createdAt: new Date().toISOString().split('T')[0],
      description: formData.description
    };
    
    // Add to data
    window.GearGuardData.addRequest(newRequest);
    
    // Handle recurrence if specified
    if (formData.recurrence !== 'none') {
      this.createRecurringSchedules(newRequest, formData.recurrence);
    }
    
    // Show success message
    Utils.showToast('Preventive maintenance scheduled successfully!', 'success');
    
    // Hide modal and refresh calendar
    this.hideScheduleModal();
    this.renderCalendar();
    this.updateStats();
  }
  
  createRecurringSchedules(baseRequest, recurrence) {
    const baseDate = new Date(baseRequest.scheduledDate);
    const schedules = [];
    
    // Create schedules for next 11 occurrences (1 year total)
    for (let i = 1; i <= 11; i++) {
      const newDate = new Date(baseDate);
      
      switch(recurrence) {
        case 'weekly':
          newDate.setDate(newDate.getDate() + (i * 7));
          break;
        case 'monthly':
          newDate.setMonth(newDate.getMonth() + i);
          break;
        case 'quarterly':
          newDate.setMonth(newDate.getMonth() + (i * 3));
          break;
        case 'yearly':
          newDate.setFullYear(newDate.getFullYear() + i);
          break;
      }
      
      const newRequest = {...baseRequest};
      newRequest.scheduledDate = newDate.toISOString().split('T')[0];
      newRequest.isOverdue = Utils.isOverdue(newRequest.scheduledDate);
      
      schedules.push(newRequest);
    }
    
    // Add all recurring schedules
    schedules.forEach(schedule => {
      window.GearGuardData.addRequest(schedule);
    });
    
    Utils.showToast(`Created ${schedules.length} additional recurring schedules`, 'info');
  }
  
  viewEventDetails(event) {
    const modalContent = `
      <div class="card">
        <h3>${event.subject}</h3>
        <p><strong>Equipment:</strong> ${event.equipmentName}</p>
        <p><strong>Scheduled Date:</strong> ${Utils.formatDate(event.scheduledDate)}</p>
        <p><strong>Status:</strong> <span class="badge badge-${event.status.toLowerCase().replace(' ', '-')}">${event.status}</span></p>
        <p><strong>Team:</strong> ${event.team}</p>
        <p><strong>Technician:</strong> ${event.technician}</p>
        ${event.description ? `<p><strong>Description:</strong><br>${event.description}</p>` : ''}
      </div>
    `;
    
    // Create a simple alert for demo purposes
    alert(`Event Details:\n\nSubject: ${event.subject}\nEquipment: ${event.equipmentName}\nDate: ${Utils.formatDate(event.scheduledDate)}\nStatus: ${event.status}\nTeam: ${event.team}`);
  }
}