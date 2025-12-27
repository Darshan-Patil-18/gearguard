// js/kanban.js
// Kanban board functionality for GearGuard

class KanbanBoard {
  constructor() {
    this.currentFilter = '';
    this.draggedCard = null;
    this.initialize();
  }
  
  initialize() {
    this.renderBoard();
    this.setupEventListeners();
    this.updateStats();
    this.populateEquipmentFilter();
    this.setupDragAndDrop();
  }
  
  renderBoard() {
    // Clear all columns first
    const columns = ['newColumn', 'inProgressColumn', 'repairedColumn', 'scrapColumn'];
    columns.forEach(colId => {
      const column = document.getElementById(colId);
      if (column) {
        // Remove all cards but keep empty state if present
        const emptyState = column.querySelector('.empty-state');
        column.innerHTML = '';
        if (emptyState) column.appendChild(emptyState);
      }
    });
    
    // Filter requests if filter is active
    let requests = window.GearGuardData.maintenanceRequests;
    if (this.currentFilter) {
      const equipmentId = parseInt(this.currentFilter);
      requests = requests.filter(req => req.equipmentId === equipmentId);
    }
    
    // Render cards in appropriate columns
    requests.forEach(request => {
      const card = this.createRequestCard(request);
      const columnId = this.getColumnIdForStatus(request.status);
      const column = document.getElementById(columnId);
      
      if (column) {
        // Remove empty state if it exists
        const emptyState = column.querySelector('.empty-state');
        if (emptyState) {
          emptyState.remove();
        }
        column.appendChild(card);
      }
    });
    
    // Update column counts
    this.updateColumnCounts();
  }
  
  createRequestCard(request) {
    const card = document.createElement('div');
    card.className = `card request-card ${request.isOverdue ? 'overdue' : ''}`;
    card.dataset.id = request.id;
    card.dataset.status = request.status;
    card.dataset.equipmentId = request.equipmentId;
    card.draggable = true;
    
    // Get equipment details
    const equipment = window.GearGuardData.getEquipmentById(request.equipmentId);
    const equipmentName = equipment ? equipment.name : 'Unknown Equipment';
    
    // Format dates
    const scheduledDate = Utils.formatDate(request.scheduledDate);
    const createdDate = Utils.formatDate(request.createdAt);
    
    // Priority indicator
    const priorityClass = `priority-${request.priority.toLowerCase()}`;
    
    card.innerHTML = `
      <div class="request-status-strip"></div>
      <div class="request-header">
        <h4 class="request-subject">${request.subject}</h4>
        <span class="badge ${priorityClass}">
          <span class="priority-indicator ${priorityClass}"></span>
          ${request.priority}
        </span>
      </div>
      <div class="request-body">
        <div class="request-equipment">
          <div><strong>${equipmentName}</strong></div>
          <div class="text-sm">${request.requestType} • ${scheduledDate}</div>
        </div>
        ${Utils.createAvatar(request.technician, 'sm').outerHTML}
      </div>
      <div class="request-details">
        <div class="detail-row">
          <span class="detail-label">Created:</span>
          <span class="detail-value">${createdDate}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Team:</span>
          <span class="detail-value">${request.team}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Duration:</span>
          <span class="detail-value">${Utils.formatDuration(request.duration)}</span>
        </div>
        ${request.isOverdue ? `
          <div class="detail-row">
            <span class="detail-label">Status:</span>
            <span class="detail-value badge-overdue">OVERDUE</span>
          </div>
        ` : ''}
      </div>
      <div class="duration-input">
        <input type="number" min="0.5" max="24" step="0.5" 
               placeholder="Enter actual duration in hours">
      </div>
      <div class="request-actions">
        <button class="action-btn" data-action="view">
          <i class="fas fa-eye"></i>
        </button>
        <button class="action-btn" data-action="edit">
          <i class="fas fa-edit"></i>
        </button>
        ${request.status !== 'Scrap' ? `
          <button class="action-btn" data-action="scrap">
            <i class="fas fa-trash-alt"></i>
          </button>
        ` : ''}
      </div>
    `;
    
    return card;
  }
  
  getColumnIdForStatus(status) {
    switch(status) {
      case 'New': return 'newColumn';
      case 'In Progress': return 'inProgressColumn';
      case 'Repaired': return 'repairedColumn';
      case 'Scrap': return 'scrapColumn';
      default: return 'newColumn';
    }
  }
  
  updateColumnCounts() {
    const statuses = ['New', 'In Progress', 'Repaired', 'Scrap'];
    
    statuses.forEach(status => {
      let requests = window.GearGuardData.getRequestsByStatus(status);
      
      // Apply filter if active
      if (this.currentFilter) {
        const equipmentId = parseInt(this.currentFilter);
        requests = requests.filter(req => req.equipmentId === equipmentId);
      }
      
      const countElement = document.getElementById(`${status.toLowerCase().replace(' ', '')}Count`);
      if (countElement) {
        countElement.textContent = requests.length;
      }
      
      const columnCountElement = document.getElementById(`${status.toLowerCase().replace(' ', '')}ColumnCount`);
      if (columnCountElement) {
        columnCountElement.textContent = requests.length;
      }
    });
  }
  
  updateStats() {
    const stats = {
      new: 0,
      inProgress: 0,
      repaired: 0,
      overdue: 0,
      equipment: 0
    };
    
    // Count requests by status
    stats.new = window.GearGuardData.getRequestsByStatus('New').length;
    stats.inProgress = window.GearGuardData.getRequestsByStatus('In Progress').length;
    stats.repaired = window.GearGuardData.getRequestsByStatus('Repaired').length;
    
    // Count overdue requests
    stats.overdue = window.GearGuardData.maintenanceRequests.filter(req => req.isOverdue).length;
    
    // Count active equipment
    stats.equipment = window.GearGuardData.equipment.filter(eq => !eq.isScrapped).length;
    
    // Update DOM
    document.getElementById('newRequestsCount').textContent = stats.new;
    document.getElementById('inProgressCount').textContent = stats.inProgress;
    document.getElementById('repairedCount').textContent = stats.repaired;
    document.getElementById('overdueCount').textContent = stats.overdue;
    document.getElementById('equipmentCount').textContent = stats.equipment;
  }
  
  populateEquipmentFilter() {
    const filterSelect = document.getElementById('equipmentFilter');
    const modalSelect = document.getElementById('requestEquipment');
    
    if (!filterSelect || !modalSelect) return;
    
    // Clear existing options except first
    while (filterSelect.options.length > 1) filterSelect.remove(1);
    while (modalSelect.options.length > 1) modalSelect.remove(1);
    
    // Add equipment options
    window.GearGuardData.equipment.forEach(equipment => {
      if (!equipment.isScrapped) {
        const option = document.createElement('option');
        option.value = equipment.id;
        option.textContent = `${equipment.name} (${equipment.serialNumber})`;
        
        filterSelect.appendChild(option.cloneNode(true));
        modalSelect.appendChild(option);
      }
    });
  }
  
  setupDragAndDrop() {
    // Card drag events
    document.addEventListener('dragstart', (e) => {
      if (e.target.classList.contains('request-card')) {
        this.draggedCard = e.target;
        e.target.classList.add('dragging');
        
        // Set drag data
        e.dataTransfer.setData('text/plain', e.target.dataset.id);
        e.dataTransfer.effectAllowed = 'move';
      }
    });
    
    document.addEventListener('dragend', (e) => {
      if (e.target.classList.contains('request-card')) {
        e.target.classList.remove('dragging');
        this.draggedCard = null;
        
        // Remove drop zone highlights
        document.querySelectorAll('.kanban-column.drop-zone').forEach(col => {
          col.classList.remove('drop-zone');
        });
      }
    });
    
    // Column drag events
    document.querySelectorAll('.kanban-column-content').forEach(column => {
      column.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        
        // Highlight column
        column.parentElement.classList.add('drop-zone');
      });
      
      column.addEventListener('dragleave', (e) => {
        if (!column.contains(e.relatedTarget)) {
          column.parentElement.classList.remove('drop-zone');
        }
      });
      
      column.addEventListener('drop', (e) => {
        e.preventDefault();
        
        if (this.draggedCard) {
          const newStatus = column.parentElement.dataset.status;
          const requestId = parseInt(this.draggedCard.dataset.id);
          
          // Update request status
          if (window.GearGuardData.updateRequestStatus(requestId, newStatus)) {
            // If moving to Scrap, also mark equipment as scrapped
            if (newStatus === 'Scrap') {
              const equipmentId = parseInt(this.draggedCard.dataset.equipmentId);
              const equipment = window.GearGuardData.getEquipmentById(equipmentId);
              if (equipment) {
                equipment.isScrapped = true;
              }
            }
            
            // Show toast notification
            Utils.showToast(`Request moved to ${newStatus}`, 'success');
            
            // Re-render board
            this.renderBoard();
            this.updateStats();
          }
        }
        
        column.parentElement.classList.remove('drop-zone');
      });
    });
  }
  
  setupEventListeners() {
    // Filter change
    const equipmentFilter = document.getElementById('equipmentFilter');
    if (equipmentFilter) {
      equipmentFilter.addEventListener('change', (e) => {
        this.currentFilter = e.target.value;
        this.renderBoard();
        this.updateStats();
      });
    }
    
    // Clear filter
    const clearFilterBtn = document.getElementById('clearFilterBtn');
    if (clearFilterBtn) {
      clearFilterBtn.addEventListener('click', () => {
        this.currentFilter = '';
        if (equipmentFilter) equipmentFilter.value = '';
        this.renderBoard();
        this.updateStats();
      });
    }
    
    // Create request button
    const createRequestBtn = document.getElementById('createRequestBtn');
    if (createRequestBtn) {
      createRequestBtn.addEventListener('click', () => {
        this.showCreateRequestModal();
      });
    }
    
    // Refresh button
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        this.renderBoard();
        this.updateStats();
        Utils.showToast('Dashboard refreshed', 'info');
      });
    }
    
    // Modal close button
    const closeModalBtn = document.getElementById('closeModalBtn');
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => {
        this.hideCreateRequestModal();
      });
    }
    
    // Cancel button
    const cancelBtn = document.getElementById('cancelBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.hideCreateRequestModal();
      });
    }
    
    // Submit request button
    const submitRequestBtn = document.getElementById('submitRequestBtn');
    if (submitRequestBtn) {
      submitRequestBtn.addEventListener('click', () => {
        this.submitNewRequest();
      });
    }
    
    // Equipment selection change (auto-fill team)
    const requestEquipment = document.getElementById('requestEquipment');
    if (requestEquipment) {
      requestEquipment.addEventListener('change', (e) => {
        this.updateTeamAndTechnician(e.target.value);
      });
    }
    
    // Team selection change (auto-fill technician)
    const requestTeam = document.getElementById('requestTeam');
    if (requestTeam) {
      requestTeam.addEventListener('change', (e) => {
        this.updateTechnicians(e.target.value);
      });
    }
    
    // Request type change (set default date for preventive)
    const requestType = document.getElementById('requestType');
    if (requestType) {
      requestType.addEventListener('change', (e) => {
        if (e.target.value === 'Preventive') {
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          document.getElementById('requestDate').value = tomorrow.toISOString().split('T')[0];
        }
      });
    }
    
    // Event delegation for card actions
    document.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('.action-btn');
      if (!actionBtn) return;
      
      const card = actionBtn.closest('.request-card');
      if (!card) return;
      
      const requestId = parseInt(card.dataset.id);
      const action = actionBtn.dataset.action;
      
      switch(action) {
        case 'view':
          this.viewRequest(requestId);
          break;
        case 'edit':
          this.editRequest(requestId);
          break;
        case 'scrap':
          this.scrapRequest(requestId);
          break;
      }
    });
    
    // Card click to expand details
    document.addEventListener('click', (e) => {
      const card = e.target.closest('.request-card');
      if (!card || e.target.closest('.action-btn')) return;
      
      card.classList.toggle('expanded');
    });
  }
  
  updateTeamAndTechnician(equipmentId) {
    const equipment = window.GearGuardData.getEquipmentById(parseInt(equipmentId));
    const teamSelect = document.getElementById('requestTeam');
    const technicianSelect = document.getElementById('requestTechnician');
    
    if (!equipment || !teamSelect || !technicianSelect) return;
    
    // Enable and populate team select
    teamSelect.disabled = false;
    teamSelect.innerHTML = '<option value="">Select Team</option>';
    
    const teamOption = document.createElement('option');
    teamOption.value = equipment.maintenanceTeam;
    teamOption.textContent = equipment.maintenanceTeam;
    teamSelect.appendChild(teamOption);
    teamSelect.value = equipment.maintenanceTeam;
    
    // Update technicians based on selected team
    this.updateTechnicians(equipment.maintenanceTeam);
  }
  
  updateTechnicians(teamName) {
    const technicianSelect = document.getElementById('requestTechnician');
    if (!technicianSelect) return;
    
    technicianSelect.disabled = false;
    technicianSelect.innerHTML = '<option value="">Select Technician</option>';
    
    const team = window.GearGuardData.getTeamByName(teamName);
    if (team) {
      team.members.forEach(member => {
        const option = document.createElement('option');
        option.value = member.name;
        option.textContent = `${member.name} (${member.role})`;
        technicianSelect.appendChild(option);
      });
    }
  }
  
  showCreateRequestModal() {
    const modal = document.getElementById('createRequestModal');
    if (modal) {
      modal.classList.add('active');
      document.getElementById('requestForm').reset();
      
      // Reset disabled states
      document.getElementById('requestTeam').disabled = true;
      document.getElementById('requestTechnician').disabled = true;
      
      // Set default date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      document.getElementById('requestDate').value = tomorrow.toISOString().split('T')[0];
    }
  }
  
  hideCreateRequestModal() {
    const modal = document.getElementById('createRequestModal');
    if (modal) {
      modal.classList.remove('active');
    }
  }
  
  submitNewRequest() {
    // Validate form
    const formData = {
      subject: document.getElementById('requestSubject').value.trim(),
      equipmentId: document.getElementById('requestEquipment').value,
      requestType: document.getElementById('requestType').value,
      team: document.getElementById('requestTeam').value,
      technician: document.getElementById('requestTechnician').value,
      scheduledDate: document.getElementById('requestDate').value,
      priority: document.getElementById('requestPriority').value,
      description: document.getElementById('requestDescription').value.trim()
    };
    
    // Validate required fields
    const errors = Utils.validateForm(formData, ['subject', 'equipmentId', 'requestType']);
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
    
    // Create new request object
    const newRequest = {
      subject: formData.subject,
      equipmentId: parseInt(formData.equipmentId),
      equipmentName: equipment.name,
      requestType: formData.requestType,
      team: formData.team || equipment.maintenanceTeam,
      technician: formData.technician || 'Unassigned',
      technicianAvatar: 'avatar' + Math.floor(Math.random() * 9 + 1),
      scheduledDate: formData.scheduledDate,
      duration: 0,
      status: 'New',
      priority: formData.priority,
      isOverdue: Utils.isOverdue(formData.scheduledDate),
      createdAt: new Date().toISOString().split('T')[0],
      description: formData.description
    };
    
    // Add to data
    window.GearGuardData.addRequest(newRequest);
    
    // Show success message
    Utils.showToast('Maintenance request created successfully!', 'success');
    
    // Hide modal and refresh board
    this.hideCreateRequestModal();
    this.renderBoard();
    this.updateStats();
  }
  
  viewRequest(requestId) {
    const request = window.GearGuardData.maintenanceRequests.find(r => r.id === requestId);
    if (request) {
      alert(`Viewing request: ${request.subject}\n\nDescription: ${request.description}`);
    }
  }
  
  editRequest(requestId) {
    const request = window.GearGuardData.maintenanceRequests.find(r => r.id === requestId);
    if (request) {
      // For demo purposes, just show an alert
      Utils.showToast(`Editing request: ${request.subject}`, 'info');
      
      // In a real application, you would populate and show an edit modal
      this.showCreateRequestModal();
      
      // Pre-fill form with request data
      setTimeout(() => {
        document.getElementById('requestSubject').value = request.subject;
        document.getElementById('requestEquipment').value = request.equipmentId;
        document.getElementById('requestType').value = request.requestType;
        // ... populate other fields
      }, 100);
    }
  }
  
  scrapRequest(requestId) {
    if (confirm('Are you sure you want to mark this request as Scrap? This will also mark the equipment as unusable.')) {
      if (window.GearGuardData.updateRequestStatus(requestId, 'Scrap')) {
        const request = window.GearGuardData.maintenanceRequests.find(r => r.id === requestId);
        if (request) {
          const equipment = window.GearGuardData.getEquipmentById(request.equipmentId);
          if (equipment) {
            equipment.isScrapped = true;
          }
        }
        
        Utils.showToast('Request marked as Scrap', 'warning');
        this.renderBoard();
        this.updateStats();
      }
    }
  }
}

// Initialize Kanban when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.kanbanBoard = new KanbanBoard();
});