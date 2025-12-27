// js/teams.js
// Teams management functionality

class TeamManager {
  constructor() {
    this.initialize();
  }
  
  initialize() {
    this.renderTeamsGrid();
    this.updateStats();
    this.setupEventListeners();
  }
  
  renderTeamsGrid() {
    const grid = document.getElementById('teamsGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    window.GearGuardData.teams.forEach(team => {
      const card = this.createTeamCard(team);
      grid.appendChild(card);
    });
    
    // Show empty state if no teams
    if (window.GearGuardData.teams.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon"><i class="fas fa-users"></i></div>
          <h3>No Teams Found</h3>
          <p>Create your first maintenance team to assign work and track performance.</p>
          <button class="btn btn-primary" id="addFirstTeamBtn">
            <i class="fas fa-plus"></i>
            Create Team
          </button>
        </div>
      `;
    }
  }
  
  createTeamCard(team) {
    const card = document.createElement('div');
    card.className = 'card team-card';
    
    // Calculate team statistics
    const stats = this.calculateTeamStats(team);
    
    card.innerHTML = `
      <div class="team-header">
        <div class="avatar avatar-lg" style="background-color: ${Utils.getAvatarColor(team.teamName)}">
          ${Utils.getInitials(team.teamName)}
        </div>
        <div>
          <h3 class="team-name">${team.teamName}</h3>
          <p class="text-sm">${team.members.length} members • ${stats.activeAssignments} active assignments</p>
        </div>
      </div>
      
      <div class="team-members">
        ${team.members.map(member => `
          <div class="team-member">
            ${Utils.createAvatar(member.name, 'sm').outerHTML}
            <div class="member-info">
              <div class="member-name">${member.name}</div>
              <div class="member-role">${member.role}</div>
            </div>
            <span class="badge ${member.requests > 0 ? 'badge-in-progress' : ''}">
              ${member.requests} tasks
            </span>
          </div>
        `).join('')}
      </div>
      
      <div class="d-flex justify-between align-center mt-3">
        <div>
          <span class="text-sm">Completion Rate:</span>
          <div class="progress-bar mt-1">
            <div class="progress-fill" style="width: ${stats.completionRate}%"></div>
          </div>
          <span class="text-sm">${stats.completionRate}%</span>
        </div>
        
        <div class="d-flex gap-1">
          <button class="btn btn-icon" data-team-id="${team.id}" data-action="edit">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn btn-icon" data-team-id="${team.id}" data-action="assign">
            <i class="fas fa-tasks"></i>
          </button>
        </div>
      </div>
    `;
    
    // Add progress bar styles
    const style = document.createElement('style');
    style.textContent = `
      .progress-bar {
        width: 100px;
        height: 8px;
        background-color: var(--light-color);
        border-radius: 4px;
        overflow: hidden;
      }
      .progress-fill {
        height: 100%;
        background-color: var(--success-color);
        transition: width 0.3s ease;
      }
    `;
    card.appendChild(style);
    
    return card;
  }
  
  calculateTeamStats(team) {
    // Get all requests for this team
    const teamRequests = window.GearGuardData.maintenanceRequests.filter(
      req => req.team === team.teamName
    );
    
    // Calculate completion rate
    const totalRequests = teamRequests.length;
    const completedRequests = teamRequests.filter(req => req.status === 'Repaired').length;
    const completionRate = totalRequests > 0 ? Math.round((completedRequests / totalRequests) * 100) : 0;
    
    // Count active assignments
    const activeAssignments = teamRequests.filter(
      req => req.status === 'New' || req.status === 'In Progress'
    ).length;
    
    // Count requests per member
    team.members.forEach(member => {
      member.requests = teamRequests.filter(req => req.technician === member.name).length;
    });
    
    return {
      totalRequests,
      completedRequests,
      completionRate,
      activeAssignments
    };
  }
  
  updateStats() {
    const stats = {
      totalTeams: window.GearGuardData.teams.length,
      totalTechnicians: window.GearGuardData.teams.reduce(
        (total, team) => total + team.members.length, 0
      ),
      activeAssignments: window.GearGuardData.maintenanceRequests.filter(
        req => req.status === 'New' || req.status === 'In Progress'
      ).length
    };
    
    // Calculate average completion rate
    let totalCompletion = 0;
    window.GearGuardData.teams.forEach(team => {
      const teamStats = this.calculateTeamStats(team);
      totalCompletion += teamStats.completionRate;
    });
    
    stats.avgCompletion = window.GearGuardData.teams.length > 0 
      ? Math.round(totalCompletion / window.GearGuardData.teams.length) 
      : 0;
    
    // Update DOM
    document.getElementById('totalTeams').textContent = stats.totalTeams;
    document.getElementById('totalTechnicians').textContent = stats.totalTechnicians;
    document.getElementById('activeAssignments').textContent = stats.activeAssignments;
    document.getElementById('avgCompletion').textContent = `${stats.avgCompletion}%`;
  }
  
  setupEventListeners() {
    // Add team button
    const addTeamBtn = document.getElementById('addTeamBtn');
    if (addTeamBtn) {
      addTeamBtn.addEventListener('click', () => {
        this.showAddTeamModal();
      });
    }
    
    // Assign workload button
    const assignWorkloadBtn = document.getElementById('assignWorkloadBtn');
    if (assignWorkloadBtn) {
      assignWorkloadBtn.addEventListener('click', () => {
        this.assignWorkload();
      });
    }
    
    // Modal close buttons
    const closeModalBtn = document.getElementById('closeTeamModalBtn');
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => {
        this.hideAddTeamModal();
      });
    }
    
    const cancelBtn = document.getElementById('cancelTeamBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.hideAddTeamModal();
      });
    }
    
    // Save team button
    const saveBtn = document.getElementById('saveTeamBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        this.saveTeam();
      });
    }
    
    // Add member button
    const addMemberBtn = document.getElementById('addMemberBtn');
    if (addMemberBtn) {
      addMemberBtn.addEventListener('click', () => {
        this.addMemberField();
      });
    }
    
    // Event delegation for team card buttons
    document.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button) return;
      
      const teamId = button.dataset.teamId;
      const action = button.dataset.action;
      
      if (!teamId || !action) return;
      
      const id = parseInt(teamId);
      
      switch(action) {
        case 'edit':
          this.editTeam(id);
          break;
        case 'assign':
          this.assignToTeam(id);
          break;
      }
      
      // Remove member button in modal
      if (button.classList.contains('remove-member-btn')) {
        const memberForm = button.closest('.team-member-form');
        if (memberForm && memberForm.parentElement.children.length > 1) {
          memberForm.remove();
        }
      }
    });
    
    // Add first team button (in empty state)
    document.addEventListener('click', (e) => {
      if (e.target.id === 'addFirstTeamBtn') {
        this.showAddTeamModal();
      }
    });
  }
  
  showAddTeamModal() {
    const modal = document.getElementById('addTeamModal');
    if (modal) {
      modal.classList.add('active');
      document.getElementById('teamForm').reset();
      
      // Reset members container to one member
      const container = document.getElementById('teamMembersContainer');
      container.innerHTML = `
        <div class="team-member-form">
          <div class="d-flex gap-2 mb-2">
            <input type="text" class="form-control member-name" placeholder="Member Name" required>
            <input type="text" class="form-control member-role" placeholder="Role" required>
            <button type="button" class="btn btn-danger btn-sm remove-member-btn" disabled>
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
      `;
    }
  }
  
  hideAddTeamModal() {
    const modal = document.getElementById('addTeamModal');
    if (modal) {
      modal.classList.remove('active');
    }
  }
  
  addMemberField() {
    const container = document.getElementById('teamMembersContainer');
    if (!container) return;
    
    const memberForm = document.createElement('div');
    memberForm.className = 'team-member-form';
    memberForm.innerHTML = `
      <div class="d-flex gap-2 mb-2">
        <input type="text" class="form-control member-name" placeholder="Member Name" required>
        <input type="text" class="form-control member-role" placeholder="Role" required>
        <button type="button" class="btn btn-danger btn-sm remove-member-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;
    
    container.appendChild(memberForm);
    
    // Enable remove button on first member if there are multiple
    const firstRemoveBtn = container.querySelector('.team-member-form:first-child .remove-member-btn');
    if (firstRemoveBtn && container.children.length > 1) {
      firstRemoveBtn.disabled = false;
    }
  }
  
  saveTeam() {
    // Validate form
    const teamName = document.getElementById('teamName').value.trim();
    
    if (!teamName) {
      Utils.showToast('Team name is required', 'error');
      return;
    }
    
    // Collect members
    const members = [];
    const memberForms = document.querySelectorAll('.team-member-form');
    
    memberForms.forEach(form => {
      const nameInput = form.querySelector('.member-name');
      const roleInput = form.querySelector('.member-role');
      
      if (nameInput.value.trim() && roleInput.value.trim()) {
        members.push({
          name: nameInput.value.trim(),
          role: roleInput.value.trim(),
          avatar: `avatar${Math.floor(Math.random() * 9) + 1}`
        });
      }
    });
    
    if (members.length === 0) {
      Utils.showToast('At least one team member is required', 'error');
      return;
    }
    
    // Create new team object
    const newTeam = {
      id: window.GearGuardData.teams.length + 1,
      teamName: teamName,
      members: members
    };
    
    // Add to data
    window.GearGuardData.teams.push(newTeam);
    
    // Show success message
    Utils.showToast('Team created successfully!', 'success');
    
    // Hide modal and refresh grid
    this.hideAddTeamModal();
    this.renderTeamsGrid();
    this.updateStats();
  }
  
  editTeam(teamId) {
    const team = window.GearGuardData.teams.find(t => t.id === teamId);
    if (team) {
      Utils.showToast(`Editing team: ${team.teamName}`, 'info');
      
      // For demo, just show modal with team data
      this.showAddTeamModal();
      
      // Pre-fill form with team data
      setTimeout(() => {
        document.getElementById('teamName').value = team.teamName;
        
        const container = document.getElementById('teamMembersContainer');
        container.innerHTML = '';
        
        team.members.forEach((member, index) => {
          const memberForm = document.createElement('div');
          memberForm.className = 'team-member-form';
          memberForm.innerHTML = `
            <div class="d-flex gap-2 mb-2">
              <input type="text" class="form-control member-name" placeholder="Member Name" 
                     value="${member.name}" required>
              <input type="text" class="form-control member-role" placeholder="Role" 
                     value="${member.role}" required>
              <button type="button" class="btn btn-danger btn-sm remove-member-btn"
                      ${index === 0 && team.members.length > 1 ? '' : 'disabled'}>
                <i class="fas fa-times"></i>
              </button>
            </div>
          `;
          container.appendChild(memberForm);
        });
      }, 100);
    }
  }
  
  assignToTeam(teamId) {
    const team = window.GearGuardData.teams.find(t => t.id === teamId);
    if (!team) return;
    
    // Get unassigned requests
    const unassignedRequests = window.GearGuardData.maintenanceRequests.filter(
      req => req.status === 'New' && (!req.team || req.team === '')
    );
    
    if (unassignedRequests.length === 0) {
      Utils.showToast('No unassigned requests available', 'info');
      return;
    }
    
    // Assign first 3 unassigned requests to this team
    let assignedCount = 0;
    unassignedRequests.slice(0, 3).forEach(request => {
      request.team = team.teamName;
      // Assign to a random team member
      const randomMember = team.members[Math.floor(Math.random() * team.members.length)];
      request.technician = randomMember.name;
      request.technicianAvatar = randomMember.avatar;
      assignedCount++;
    });
    
    Utils.showToast(`Assigned ${assignedCount} requests to ${team.teamName}`, 'success');
    this.renderTeamsGrid();
    this.updateStats();
  }
  
  assignWorkload() {
    // Auto-assign unassigned requests to teams based on workload
    const unassignedRequests = window.GearGuardData.maintenanceRequests.filter(
      req => req.status === 'New' && (!req.team || req.team === '')
    );
    
    if (unassignedRequests.length === 0) {
      Utils.showToast('All requests are already assigned', 'info');
      return;
    }
    
    // Calculate current workload per team
    const teamWorkloads = {};
    window.GearGuardData.teams.forEach(team => {
      const activeRequests = window.GearGuardData.maintenanceRequests.filter(
        req => req.team === team.teamName && 
               (req.status === 'New' || req.status === 'In Progress')
      ).length;
      teamWorkloads[team.teamName] = activeRequests;
    });
    
    // Assign each unassigned request to team with least workload
    unassignedRequests.forEach(request => {
      // Find team with least workload
      let minTeam = null;
      let minWorkload = Infinity;
      
      Object.entries(teamWorkloads).forEach(([teamName, workload]) => {
        if (workload < minWorkload) {
          minWorkload = workload;
          minTeam = teamName;
        }
      });
      
      if (minTeam) {
        request.team = minTeam;
        teamWorkloads[minTeam]++;
        
        // Assign to a random member of the team
        const team = window.GearGuardData.getTeamByName(minTeam);
        if (team && team.members.length > 0) {
          const randomMember = team.members[Math.floor(Math.random() * team.members.length)];
          request.technician = randomMember.name;
          request.technicianAvatar = randomMember.avatar;
        }
      }
    });
    
    Utils.showToast(`Auto-assigned ${unassignedRequests.length} requests to teams`, 'success');
    this.renderTeamsGrid();
    this.updateStats();
  }
}