import { useGetCallerUserRole, useIsCallerAdmin } from '../hooks/useQueries';
import { Landmark, Shield, Users } from 'lucide-react';

export default function GovernmentPage() {
  const { data: userRole, isLoading: roleLoading } = useGetCallerUserRole();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();

  return (
    <div className="page-container">
      <div className="page-header">
        <Landmark size={24} />
        <h1 className="page-title">GOVERNMENT</h1>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">GOVERNANCE STATUS</span>
        </div>
        <div className="panel-content">
          <div className="gov-info">
            <div className="info-row">
              <div className="info-label">SYSTEM:</div>
              <div className="info-value">EXPERIMENTAL DICTATORSHIP</div>
            </div>
            <div className="info-row">
              <div className="info-label">YOUR ROLE:</div>
              <div className="info-value">
                {roleLoading ? 'LOADING...' : userRole?.toUpperCase() || 'GUEST'}
              </div>
            </div>
            {isAdmin && (
              <div className="admin-badge-large">
                <Shield size={20} />
                <span>DICTATOR / ADMIN</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">ABOUT THE EXPERIMENT</span>
        </div>
        <div className="panel-content">
          <div className="info-text">
            <p>
              This is an experimental online country where governance evolves with participation.
            </p>
            <p>
              <strong>Current Phase:</strong> Foundation Building
            </p>
            <p>
              <strong>Government Formation:</strong> Triggers at 10 citizens
            </p>
            <p>
              <strong>Future Plans:</strong> Democratic elections and citizen voting
            </p>
          </div>
        </div>
      </div>

      {isAdmin && (
        <div className="terminal-panel">
          <div className="panel-header">
            <span className="panel-title">ADMIN CONTROLS</span>
          </div>
          <div className="panel-content">
            <div className="info-text">
              <p>• Review business applications</p>
              <p>• Approve news outlet registrations</p>
              <p>• Manage citizen roles</p>
              <p>• Monitor territory claims</p>
              <p>• Prepare for democratic transition</p>
            </div>
          </div>
        </div>
      )}

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">CITIZEN STATISTICS</span>
        </div>
        <div className="panel-content">
          <div className="stats-grid">
            <div className="stat-item">
              <Users size={20} />
              <div className="stat-label">TOTAL CITIZENS</div>
              <div className="stat-value">TBD</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
