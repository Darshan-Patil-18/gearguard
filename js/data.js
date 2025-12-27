// js/data.js
// Mock data for GearGuard Maintenance Management System

const GearGuardData = {
  // Equipment Data
  equipment: [
    {
      id: 1,
      name: "CNC Milling Machine",
      serialNumber: "CNC-2023-001",
      department: "Manufacturing",
      assignedEmployee: "John Smith",
      maintenanceTeam: "Team Alpha",
      purchaseDate: "2023-03-15",
      warranty: "2026-03-15",
      location: "Factory Floor A",
      isScrapped: false,
      image: "cnc-machine"
    },
    {
      id: 2,
      name: "Industrial Robotic Arm",
      serialNumber: "ROB-2022-045",
      department: "Assembly",
      assignedEmployee: "Maria Garcia",
      maintenanceTeam: "Team Beta",
      purchaseDate: "2022-08-22",
      warranty: "2025-08-22",
      location: "Assembly Line 3",
      isScrapped: false,
      image: "robotic-arm"
    },
    {
      id: 3,
      name: "HVAC System",
      serialNumber: "HVAC-2021-078",
      department: "Facilities",
      assignedEmployee: "Robert Chen",
      maintenanceTeam: "Team Gamma",
      purchaseDate: "2021-05-10",
      warranty: "2024-05-10",
      location: "Main Building",
      isScrapped: false,
      image: "hvac-system"
    },
    {
      id: 4,
      name: "Forklift T40",
      serialNumber: "FLT-2020-112",
      department: "Warehouse",
      assignedEmployee: "David Wilson",
      maintenanceTeam: "Team Alpha",
      purchaseDate: "2020-11-30",
      warranty: "2023-11-30",
      location: "Warehouse B",
      isScrapped: true,
      image: "forklift"
    },
    {
      id: 5,
      name: "Packaging Machine",
      serialNumber: "PKG-2023-023",
      department: "Packaging",
      assignedEmployee: "Sarah Johnson",
      maintenanceTeam: "Team Beta",
      purchaseDate: "2023-01-20",
      warranty: "2026-01-20",
      location: "Packaging Area",
      isScrapped: false,
      image: "packaging-machine"
    }
  ],

  // Maintenance Teams
  teams: [
    {
      id: 1,
      teamName: "Team Alpha",
      members: [
        { name: "Alex Turner", avatar: "avatar1", role: "Lead Technician" },
        { name: "Jamie Rivera", avatar: "avatar2", role: "Electronics Specialist" },
        { name: "Casey Kim", avatar: "avatar3", role: "Mechanical Engineer" }
      ]
    },
    {
      id: 2,
      teamName: "Team Beta",
      members: [
        { name: "Jordan Lee", avatar: "avatar4", role: "Lead Technician" },
        { name: "Taylor Morgan", avatar: "avatar5", role: "Software Engineer" },
        { name: "Riley Patel", avatar: "avatar6", role: "Field Technician" }
      ]
    },
    {
      id: 3,
      teamName: "Team Gamma",
      members: [
        { name: "Morgan West", avatar: "avatar7", role: "Lead Technician" },
        { name: "Drew Simmons", avatar: "avatar8", role: "HVAC Specialist" },
        { name: "Blake Foster", avatar: "avatar9", role: "General Technician" }
      ]
    }
  ],

  // Maintenance Requests
  maintenanceRequests: [
    {
      id: 1,
      subject: "Calibration Required",
      equipmentId: 1,
      equipmentName: "CNC Milling Machine",
      requestType: "Preventive",
      team: "Team Alpha",
      technician: "Alex Turner",
      technicianAvatar: "avatar1",
      scheduledDate: "2024-12-15",
      duration: 2,
      status: "New",
      priority: "High",
      isOverdue: false,
      createdAt: "2024-12-10",
      description: "Monthly calibration required for precision maintenance."
    },
    {
      id: 2,
      subject: "Motor Overheating",
      equipmentId: 2,
      equipmentName: "Industrial Robotic Arm",
      requestType: "Corrective",
      team: "Team Beta",
      technician: "Jordan Lee",
      technicianAvatar: "avatar4",
      scheduledDate: "2024-12-12",
      duration: 4,
      status: "In Progress",
      priority: "Urgent",
      isOverdue: true,
      createdAt: "2024-12-05",
      description: "Motor temperature exceeding safe limits during operation."
    },
    {
      id: 3,
      subject: "Routine Inspection",
      equipmentId: 3,
      equipmentName: "HVAC System",
      requestType: "Preventive",
      team: "Team Gamma",
      technician: "Morgan West",
      technicianAvatar: "avatar7",
      scheduledDate: "2024-12-20",
      duration: 3,
      status: "Repaired",
      priority: "Medium",
      isOverdue: false,
      createdAt: "2024-11-28",
      description: "Quarterly system inspection and filter replacement."
    },
    {
      id: 4,
      subject: "Hydraulic Leak",
      equipmentId: 5,
      equipmentName: "Packaging Machine",
      requestType: "Corrective",
      team: "Team Alpha",
      technician: "Casey Kim",
      technicianAvatar: "avatar3",
      scheduledDate: "2024-12-08",
      duration: 5,
      status: "Scrap",
      priority: "High",
      isOverdue: true,
      createdAt: "2024-12-01",
      description: "Major hydraulic leak, component replacement needed."
    },
    {
      id: 5,
      subject: "Software Update",
      equipmentId: 2,
      equipmentName: "Industrial Robotic Arm",
      requestType: "Preventive",
      team: "Team Beta",
      technician: "Taylor Morgan",
      technicianAvatar: "avatar5",
      scheduledDate: "2024-12-18",
      duration: 1,
      status: "New",
      priority: "Low",
      isOverdue: false,
      createdAt: "2024-12-10",
      description: "Install latest firmware update for improved performance."
    },
    {
      id: 6,
      subject: "Belt Replacement",
      equipmentId: 1,
      equipmentName: "CNC Milling Machine",
      requestType: "Corrective",
      team: "Team Alpha",
      technician: "Jamie Rivera",
      technicianAvatar: "avatar2",
      scheduledDate: "2024-12-14",
      duration: 3,
      status: "In Progress",
      priority: "Medium",
      isOverdue: false,
      createdAt: "2024-12-09",
      description: "Drive belt showing signs of wear and tear."
    }
  ],

  // Get equipment by ID
  getEquipmentById: function(id) {
    return this.equipment.find(eq => eq.id === id);
  },

  // Get requests by equipment ID
  getRequestsByEquipmentId: function(equipmentId) {
    return this.maintenanceRequests.filter(req => req.equipmentId === equipmentId);
  },

  // Get open requests count for equipment
  getOpenRequestsCount: function(equipmentId) {
    const openStatuses = ['New', 'In Progress'];
    const requests = this.getRequestsByEquipmentId(equipmentId);
    return requests.filter(req => openStatuses.includes(req.status)).length;
  },

  // Update request status
  updateRequestStatus: function(requestId, newStatus) {
    const request = this.maintenanceRequests.find(req => req.id === requestId);
    if (request) {
      request.status = newStatus;
      return true;
    }
    return false;
  },

  // Add new request
  addRequest: function(newRequest) {
    newRequest.id = this.maintenanceRequests.length + 1;
    this.maintenanceRequests.push(newRequest);
    return newRequest.id;
  },

  // Get requests by status
  getRequestsByStatus: function(status) {
    return this.maintenanceRequests.filter(req => req.status === status);
  },

  // Get requests by type
  getRequestsByType: function(type) {
    return this.maintenanceRequests.filter(req => req.requestType === type);
  },

  // Get team by name
  getTeamByName: function(teamName) {
    return this.teams.find(team => team.teamName === teamName);
  }
};

// Initialize data on page load
document.addEventListener('DOMContentLoaded', function() {
  // Store data in global scope for all modules to access
  window.GearGuardData = GearGuardData;
  
  // Initialize any data-related UI if needed
  if (typeof initializeDataUI === 'function') {
    initializeDataUI();
  }
});