// js/equipment.js
// Equipment management functionality

class EquipmentManager {
  constructor() {
    this.initialize();
  }
  
  initialize() {
    this.renderEquipmentGrid();
    this.updateStats();
    this.setupEventListeners();
  }
  
  renderEquipmentGrid() {
    const grid = document.getElementById('equipmentGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    window.GearGuardData.equipment.forEach(equipment => {
      const card = this.createEquipmentCard(equipment);
      grid.appendChild(card);
    });
    
    // Show empty state if no equipment
    if (window.GearGuardData.equipment.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon"><i class="fas fa-tools"></i></div>
          <h3>No Equipment Found</h3>
          <p>Add your first piece of equipment to get started with maintenance management.</p>
          <button class="btn btn-primary" id="addFirstEquipmentBtn">
            <i class="fas fa-plus"></i>
            Add Equipment
          </button>
        </div>
      `;
    }
  }
  
  createEquipmentCard(equipment) {
    const card = document.createElement('div');
    card.className = `card equipment-card ${equipment.isScrapped ? 'scrapped' : ''}`;
    
    // Get open requests count
    const openRequests = window.GearGuardData.getOpenRequestsCount(equipment.id);
    
    // Format dates
    const purchaseDate = Utils.formatDate(equipment.purchaseDate);
    const warrantyDate = Utils.formatDate(equipment.warranty);
    
    // Check if warranty is expired
    const isWarrantyExpired = equipment.warranty && new Date(equipment.warranty) < new Date();
    
    card.innerHTML = `
      ${equipment.isScrapped ? `
        <div class="equipment-status">
          <span class="badge badge-scrap">Scrapped</span>
        </div>
      ` : ''}
      
      <div class="equipment-image">
        <i class="${Utils.getEquipmentImage(equipment.image)}"></i>
      </div>
      
      <h3 class="card-title">${equipment.name}</h3>
      <p class="text-sm">${equipment.serialNumber}</p>
      
      <div class="equipment-details">
        <div class="equipment-detail">
          <span class="equipment-detail-label">Department</span>
          <span class="equipment-detail-value">${equipment.department}</span>
        </div>
        <div class="equipment-detail">
          <span class="equipment-detail-label">Location</span>
          <span class="equipment-detail-value">${equipment.location}</span>
        </div>
        <div class="equipment-detail">
          <span class="equipment-detail-label">Maintenance Team</span>
          <span class="equipment-detail-value">${equipment.maintenanceTeam}</span>
        </div>
        <div class="equipment-detail">
          <span class="equipment-detail-label">Purchase Date</span>
          <span class="equipment-detail-value">${purchaseDate}</span>
        </div>
        <div class="equipment-detail">
          <span class="equipment-detail-label">Warranty</span>
          <span class="equipment-detail-value ${isWarrantyExpired ? 'text-danger' : ''}">
            ${warrantyDate}
            ${isWarrantyExpired ? ' (Expired)' : ''}
          </span>
        </div>
      </div>
      
      <div class="d-flex justify-between align-center mt-3">
        <button class="btn btn-sm ${openRequests > 0 ? 'btn-primary' : 'btn-secondary'}" 
                data-equipment-id="${equipment.id}" 
                data-action="maintenance">
          <i class="fas fa-wrench"></i>
          Maintenance
          ${openRequests > 0 ? `<span class="badge badge-priority ml-1">${openRequests}</span>` : ''}
        </button>
        
        <div class="d-flex gap-1">
          <button class="btn btn-icon" data-equipment-id="${equipment.id}" data-action="edit">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn btn-icon" data-equipment-id="${equipment.id}" data-action="scrap">
            <i class="fas ${equipment.isScrapped ? 'fa-undo' : 'fa-trash-alt'}"></i>
          </button>
        </div>
      </div>
    `;
    
    return card;
  }
  
  updateStats() {
    const stats = {
      total: window.GearGuardData.equipment.length,
      active: window.GearGuardData.equipment.filter(eq => !eq.isScrapped).length,
      scrapped: window.GearGuardData.equipment.filter(eq => eq.isScrapped).length,
      underWarranty: window.GearGuardData.equipment.filter(eq => {
        if (!eq.warranty) return false;
        return new Date(eq.warranty) > new Date();
      }).length
    };
    
    // Update DOM
    document.getElementById('totalEquipmentCount').textContent = stats.total;
    document.getElementById('activeEquipmentCount').textContent = stats.active;
    document.getElementById('scrappedEquipmentCount').textContent = stats.scrapped;
    document.getElementById('underWarrantyCount').textContent = stats.underWarranty;
  }
  
  setupEventListeners() {
    // Add equipment button
    const addEquipmentBtn = document.getElementById('addEquipmentBtn');
    if (addEquipmentBtn) {
      addEquipmentBtn.addEventListener('click', () => {
        this.showAddEquipmentModal();
      });
    }
    
    // Export button
    const exportBtn = document.getElementById('exportEquipmentBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        this.exportEquipmentData();
      });
    }
    
    // Modal close buttons
    const closeModalBtn = document.getElementById('closeEquipmentModalBtn');
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => {
        this.hideAddEquipmentModal();
      });
    }
    
    const cancelBtn = document.getElementById('cancelEquipmentBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.hideAddEquipmentModal();
      });
    }
    
    // Save equipment button
    const saveBtn = document.getElementById('saveEquipmentBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        this.saveEquipment();
      });
    }
    
    // Event delegation for equipment card buttons
    document.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button) return;
      
      const equipmentId = button.dataset.equipmentId;
      const action = button.dataset.action;
      
      if (!equipmentId || !action) return;
      
      const id = parseInt(equipmentId);
      
      switch(action) {
        case 'maintenance':
          this.viewMaintenanceRequests(id);
          break;
        case 'edit':
          this.editEquipment(id);
          break;
        case 'scrap':
          this.toggleScrapStatus(id);
          break;
      }
    });
    
    // Add first equipment button (in empty state)
    document.addEventListener('click', (e) => {
      if (e.target.id === 'addFirstEquipmentBtn') {
        this.showAddEquipmentModal();
      }
    });
  }
  
  showAddEquipmentModal() {
    const modal = document.getElementById('addEquipmentModal');
    if (modal) {
      modal.classList.add('active');
      document.getElementById('equipmentForm').reset();
      
      // Set default dates
      const today = new Date().toISOString().split('T')[0];
      const nextYear = new Date();
      nextYear.setFullYear(nextYear.getFullYear() + 1);
      const nextYearStr = nextYear.toISOString().split('T')[0];
      
      document.getElementById('equipmentPurchaseDate').value = today;
      document.getElementById('equipmentWarranty').value = nextYearStr;
    }
  }
  
  hideAddEquipmentModal() {
    const modal = document.getElementById('addEquipmentModal');
    if (modal) {
      modal.classList.remove('active');
    }
  }
  
  saveEquipment() {
    // Validate form
    const formData = {
      name: document.getElementById('equipmentName').value.trim(),
      serialNumber: document.getElementById('equipmentSerial').value.trim(),
      department: document.getElementById('equipmentDepartment').value,
      location: document.getElementById('equipmentLocation').value.trim(),
      maintenanceTeam: document.getElementById('equipmentTeam').value,
      purchaseDate: document.getElementById('equipmentPurchaseDate').value,
      warranty: document.getElementById('equipmentWarranty').value
    };
    
    // Validate required fields
    const errors = Utils.validateForm(formData, ['name', 'serialNumber']);
    if (errors.length > 0) {
      errors.forEach(error => Utils.showToast(error, 'error'));
      return;
    }
    
    // Create new equipment object
    const newEquipment = {
      id: window.GearGuardData.equipment.length + 1,
      ...formData,
      assignedEmployee: 'Unassigned',
      isScrapped: false,
      image: 'cnc-machine' // Default image
    };
    
    // Add to data
    window.GearGuardData.equipment.push(newEquipment);
    
    // Show success message
    Utils.showToast('Equipment added successfully!', 'success');
    
    // Hide modal and refresh grid
    this.hideAddEquipmentModal();
    this.renderEquipmentGrid();
    this.updateStats();
  }
  
  viewMaintenanceRequests(equipmentId) {
    // Navigate to dashboard with filter applied
    const equipment = window.GearGuardData.getEquipmentById(equipmentId);
    if (equipment) {
      // Store filter in session storage
      sessionStorage.setItem('equipmentFilter', equipmentId);
      sessionStorage.setItem('equipmentName', equipment.name);
      
      // Navigate to dashboard
      window.location.href = 'index.html';
    }
  }
  
  editEquipment(equipmentId) {
    const equipment = window.GearGuardData.getEquipmentById(equipmentId);
    if (equipment) {
      Utils.showToast(`Editing equipment: ${equipment.name}`, 'info');
      
      // For demo, just show modal with equipment data
      this.showAddEquipmentModal();
      
      // Pre-fill form with equipment data
      setTimeout(() => {
        document.getElementById('equipmentName').value = equipment.name;
        document.getElementById('equipmentSerial').value = equipment.serialNumber;
        document.getElementById('equipmentDepartment').value = equipment.department;
        document.getElementById('equipmentLocation').value = equipment.location;
        document.getElementById('equipmentTeam').value = equipment.maintenanceTeam;
        document.getElementById('equipmentPurchaseDate').value = equipment.purchaseDate;
        document.getElementById('equipmentWarranty').value = equipment.warranty;
      }, 100);
    }
  }
  
  toggleScrapStatus(equipmentId) {
    const equipment = window.GearGuardData.getEquipmentById(equipmentId);
    if (!equipment) return;
    
    const newStatus = !equipment.isScrapped;
    const action = newStatus ? 'scrap' : 'restore';
    
    if (confirm(`Are you sure you want to ${action} this equipment?`)) {
      equipment.isScrapped = newStatus;
      
      // Also update any open maintenance requests
      window.GearGuardData.maintenanceRequests.forEach(request => {
        if (request.equipmentId === equipmentId && request.status !== 'Scrap') {
          request.status = newStatus ? 'Scrap' : 'New';
        }
      });
      
      Utils.showToast(`Equipment ${action === 'scrap' ? 'marked as scrapped' : 'restored'}`, 
                      action === 'scrap' ? 'warning' : 'success');
      
      this.renderEquipmentGrid();
      this.updateStats();
    }
  }
  
  exportEquipmentData() {
    // Create CSV data
    let csv = 'Equipment Name,Serial Number,Department,Location,Status,Maintenance Team,Purchase Date,Warranty\n';
    
    window.GearGuardData.equipment.forEach(equipment => {
      const row = [
        `"${equipment.name}"`,
        `"${equipment.serialNumber}"`,
        `"${equipment.department}"`,
        `"${equipment.location}"`,
        `"${equipment.isScrapped ? 'Scrapped' : 'Active'}"`,
        `"${equipment.maintenanceTeam}"`,
        `"${equipment.purchaseDate}"`,
        `"${equipment.warranty}"`
      ].join(',');
      
      csv += row + '\n';
    });
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `equipment_export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    Utils.showToast('Equipment data exported successfully', 'success');
  }
}