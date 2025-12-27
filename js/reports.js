// js/reports.js
// Reports and analytics functionality for GearGuard

class ReportManager {
  constructor() {
    this.charts = {};
    this.initialize();
  }
  
  initialize() {
    this.renderCharts();
    this.updateMetrics();
    this.setupEventListeners();
  }
  
  renderCharts() {
    // Destroy existing charts
    Object.values(this.charts).forEach(chart => {
      if (chart) chart.destroy();
    });
    
    // Create new charts
    this.charts.statusChart = this.createStatusChart();
    this.charts.typeChart = this.createTypeChart();
    this.charts.teamChart = this.createTeamChart();
    this.charts.equipmentChart = this.createEquipmentChart();
  }
  
  createStatusChart() {
    const ctx = document.getElementById('statusChart');
    if (!ctx) return null;
    
    // Get data by status
    const statuses = ['New', 'In Progress', 'Repaired', 'Scrap'];
    const data = statuses.map(status => 
      window.GearGuardData.getRequestsByStatus(status).length
    );
    
    return new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: statuses,
        datasets: [{
          data: data,
          backgroundColor: [
            'rgba(52, 152, 219, 0.8)',
            'rgba(243, 156, 18, 0.8)',
            'rgba(39, 174, 96, 0.8)',
            'rgba(231, 76, 60, 0.8)'
          ],
          borderColor: [
            'rgb(52, 152, 219)',
            'rgb(243, 156, 18)',
            'rgb(39, 174, 96)',
            'rgb(231, 76, 60)'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom'
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const value = context.raw || 0;
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const percentage = Math.round((value / total) * 100);
                return `${label}: ${value} (${percentage}%)`;
              }
            }
          }
        }
      }
    });
  }
  
  createTypeChart() {
    const ctx = document.getElementById('typeChart');
    if (!ctx) return null;
    
    // Get data by type
    const types = ['Corrective', 'Preventive'];
    const data = types.map(type => 
      window.GearGuardData.getRequestsByType(type).length
    );
    
    return new Chart(ctx, {
      type: 'bar',
      data: {
        labels: types,
        datasets: [{
          label: 'Number of Requests',
          data: data,
          backgroundColor: [
            'rgba(231, 76, 60, 0.8)',
            'rgba(52, 152, 219, 0.8)'
          ],
          borderColor: [
            'rgb(231, 76, 60)',
            'rgb(52, 152, 219)'
          ],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Number of Requests'
            }
          }
        },
        plugins: {
          legend: {
            display: false
          }
        }
      }
    });
  }
  
  createTeamChart() {
    const ctx = document.getElementById('teamChart');
    if (!ctx) return null;
    
    // Get team performance data
    const teams = window.GearGuardData.teams.map(team => team.teamName);
    const completed = [];
    const inProgress = [];
    
    teams.forEach(teamName => {
      const teamRequests = window.GearGuardData.maintenanceRequests.filter(
        req => req.team === teamName
      );
      
      completed.push(teamRequests.filter(req => req.status === 'Repaired').length);
      inProgress.push(teamRequests.filter(req => req.status === 'In Progress').length);
    });
    
    return new Chart(ctx, {
      type: 'bar',
      data: {
        labels: teams,
        datasets: [
          {
            label: 'Completed',
            data: completed,
            backgroundColor: 'rgba(39, 174, 96, 0.8)',
            borderColor: 'rgb(39, 174, 96)',
            borderWidth: 1
          },
          {
            label: 'In Progress',
            data: inProgress,
            backgroundColor: 'rgba(243, 156, 18, 0.8)',
            borderColor: 'rgb(243, 156, 18)',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        scales: {
          x: {
            stacked: true
          },
          y: {
            stacked: true,
            beginAtZero: true,
            title: {
              display: true,
              text: 'Number of Requests'
            }
          }
        },
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }
  
  createEquipmentChart() {
    const ctx = document.getElementById('equipmentChart');
    if (!ctx) return null;
    
    // Get equipment maintenance frequency
    const equipmentData = [];
    
    window.GearGuardData.equipment.forEach(equipment => {
      if (!equipment.isScrapped) {
        const requestCount = window.GearGuardData.getRequestsByEquipmentId(equipment.id).length;
        if (requestCount > 0) {
          equipmentData.push({
            name: equipment.name,
            count: requestCount
          });
        }
      }
    });
    
    // Sort by count and take top 5
    equipmentData.sort((a, b) => b.count - a.count);
    const topEquipment = equipmentData.slice(0, 5);
    
    return new Chart(ctx, {
      type: 'line',
      data: {
        labels: topEquipment.map(eq => eq.name),
        datasets: [{
          label: 'Maintenance Requests',
          data: topEquipment.map(eq => eq.count),
          backgroundColor: 'rgba(155, 89, 182, 0.2)',
          borderColor: 'rgb(155, 89, 182)',
          borderWidth: 3,
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Number of Requests'
            }
          }
        },
        plugins: {
          legend: {
            display: false
          }
        }
      }
    });
  }
  
  updateMetrics() {
    const allRequests = window.GearGuardData.maintenanceRequests;
    
    // Calculate average resolution time (in hours)
    const repairedRequests = allRequests.filter(req => req.status === 'Repaired' && req.duration > 0);
    const avgResolutionTime = repairedRequests.length > 0
      ? Math.round(repairedRequests.reduce((sum, req) => sum + req.duration, 0) / repairedRequests.length)
      : 0;
    
    // Calculate preventive ratio
    const preventiveRequests = allRequests.filter(req => req.requestType === 'Preventive').length;
    const totalRequests = allRequests.length;
    const preventiveRatio = totalRequests > 0
      ? Math.round((preventiveRequests / totalRequests) * 100)
      : 0;
    
    // Calculate downtime reduction (simulated)
    const downtimeReduction = Math.min(100, Math.round(preventiveRatio * 1.5));
    
    // Calculate cost savings (simulated)
    const costSavings = preventiveRequests * 500; // $500 savings per preventive maintenance
    
    // Update DOM
    document.getElementById('avgResolutionTime').textContent = `${avgResolutionTime} hrs`;
    document.getElementById('preventiveRatio').textContent = `${preventiveRatio}%`;
    document.getElementById('downtimeReduction').textContent = `${downtimeReduction}%`;
    document.getElementById('costSavings').textContent = `$${costSavings.toLocaleString()}`;
  }
  
  setupEventListeners() {
    // Generate report button
    const generateReportBtn = document.getElementById('generateReportBtn');
    if (generateReportBtn) {
      generateReportBtn.addEventListener('click', () => {
        this.generateReport();
      });
    }
    
    // Refresh reports button
    const refreshBtn = document.getElementById('refreshReportsBtn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        this.refreshReports();
      });
    }
    
    // Report period change
    const periodSelect = document.getElementById('reportPeriod');
    if (periodSelect) {
      periodSelect.addEventListener('change', () => {
        this.refreshReports();
      });
    }
  }
  
  refreshReports() {
    // For now, just re-render charts with current data
    // In a real app, this would filter data based on selected period
    this.renderCharts();
    this.updateMetrics();
    Utils.showToast('Reports refreshed', 'info');
  }
  
  generateReport() {
    // Create report data
    const reportData = {
      generated: new Date().toISOString(),
      summary: {
        totalEquipment: window.GearGuardData.equipment.length,
        activeEquipment: window.GearGuardData.equipment.filter(eq => !eq.isScrapped).length,
        totalTeams: window.GearGuardData.teams.length,
        totalTechnicians: window.GearGuardData.teams.reduce((sum, team) => sum + team.members.length, 0),
        totalRequests: window.GearGuardData.maintenanceRequests.length,
        preventiveRatio: Math.round(
          (window.GearGuardData.maintenanceRequests.filter(req => req.requestType === 'Preventive').length /
          window.GearGuardData.maintenanceRequests.length) * 100
        )
      },
      statusBreakdown: {},
      teamPerformance: {},
      equipmentMaintenance: {}
    };
    
    // Add status breakdown
    ['New', 'In Progress', 'Repaired', 'Scrap'].forEach(status => {
      reportData.statusBreakdown[status] = window.GearGuardData.getRequestsByStatus(status).length;
    });
    
    // Add team performance
    window.GearGuardData.teams.forEach(team => {
      const teamRequests = window.GearGuardData.maintenanceRequests.filter(
        req => req.team === team.teamName
      );
      
      reportData.teamPerformance[team.teamName] = {
        total: teamRequests.length,
        completed: teamRequests.filter(req => req.status === 'Repaired').length,
        completionRate: teamRequests.length > 0 
          ? Math.round((teamRequests.filter(req => req.status === 'Repaired').length / teamRequests.length) * 100)
          : 0
      };
    });
    
    // Add equipment maintenance
    window.GearGuardData.equipment.forEach(equipment => {
      if (!equipment.isScrapped) {
        const requests = window.GearGuardData.getRequestsByEquipmentId(equipment.id);
        if (requests.length > 0) {
          reportData.equipmentMaintenance[equipment.name] = {
            totalRequests: requests.length,
            lastMaintenance: requests.sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate))[0]?.scheduledDate,
            status: requests.some(req => req.status === 'New' || req.status === 'In Progress') ? 'Needs Attention' : 'OK'
          };
        }
      }
    });
    
    // For demo, just show the report data in an alert
    const reportText = `GearGuard Maintenance Report\n\n` +
      `Generated: ${new Date().toLocaleString()}\n\n` +
      `Summary:\n` +
      `- Total Equipment: ${reportData.summary.totalEquipment}\n` +
      `- Active Equipment: ${reportData.summary.activeEquipment}\n` +
      `- Maintenance Teams: ${reportData.summary.totalTeams}\n` +
      `- Total Requests: ${reportData.summary.totalRequests}\n` +
      `- Preventive Ratio: ${reportData.summary.preventiveRatio}%\n\n` +
      `Full report data has been generated and would be exported in a real application.`;
    
    alert(reportText);
    
    // In a real app, you would:
    // 1. Create a PDF or Excel file
    // 2. Generate charts as images
    // 3. Provide download link
    
    Utils.showToast('Report generated successfully', 'success');
  }
}