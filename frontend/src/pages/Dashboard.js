import { useEffect, useState } from "react";
import API from "../services/api";
import AddApplication from "./AddApplication";
import "../App.css";

function Dashboard({ userId, logout }) {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & filters
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  // Modals
  const [selectedApp, setSelectedApp] = useState(null);
  const [editingApp, setEditingApp] = useState(null);

  /* =========================
     NOTIFICATION PERMISSION
     ========================= */
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  /* =========================
     FETCH APPLICATIONS
     ========================= */
  const fetchApplications = async () => {
    try {
      setLoading(true);

      const res = await API.get(`/applications/${userId}`);

      setApps(res.data);
    } catch (error) {
      console.error("Failed to fetch applications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [userId]);

  /* =========================
     UPDATE STATUS
     ========================= */
  const updateStatus = async (id, status) => {
    try {
      await API.put(`/applications/status/${id}`, { status });
      await fetchApplications();
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  /* =========================
     DELETE APPLICATION
     ========================= */
  const deleteApplication = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/applications/${id}`);
      await fetchApplications();
    } catch (error) {
      console.error("Failed to delete application:", error);
    }
  };

  /* =========================
     LOGOUT
     ========================= */
  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
    }
  };

  /* =========================
     SEARCH & FILTER
     ========================= */
  const filteredApps = apps.filter((app) => {
    const companyName = app.companyName || "";
    const role = app.role || "";

    const matchSearch =
      companyName.toLowerCase().includes(searchText.toLowerCase()) ||
      role.toLowerCase().includes(searchText.toLowerCase());

    const matchStatus =
      statusFilter === "All" || app.status === statusFilter;

    const matchType =
      typeFilter === "All" || app.type === typeFilter;

    return matchSearch && matchStatus && matchType;
  });

  /* =========================
     ANALYTICS
     ========================= */
  const totalCount = apps.length;

  const appliedCount = apps.filter(
    (app) => app.status === "Applied"
  ).length;

  const interviewCount = apps.filter(
    (app) => app.status === "Interview"
  ).length;

  const selectedCount = apps.filter(
    (app) => app.status === "Selected"
  ).length;

  const rejectedCount = apps.filter(
    (app) => app.status === "Rejected"
  ).length;

  /* =========================
     STATUS PERCENTAGES
     ========================= */
  const getPercentage = (count) => {
    if (totalCount === 0) return 0;

    return Math.round((count / totalCount) * 100);
  };

  return (
    <div className="app-page">

      {/* =====================================================
          TOP HEADER
          ===================================================== */}

      <header className="dashboard-header">

        <div className="brand-area">
          <div className="brand-icon">
            A
          </div>

          <div>
            <h2>ApplyOnce</h2>
            <span>Career Management</span>
          </div>
        </div>

        <div className="header-actions">

          <button
            className="notification-btn"
            title="Notifications"
          >
            🔔
          </button>

          <div className="profile-area">
            <div className="profile-avatar">
              U
            </div>

            <div className="profile-info">
              <strong>My Account</strong>
              <span>Job Seeker</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="header-logout"
          >
            Logout
          </button>

        </div>

      </header>


      {/* =====================================================
          MAIN CONTENT
          ===================================================== */}

      <main className="dashboard-content">

        {/* PAGE INTRO */}

        <section className="dashboard-intro">

          <div>
            <span className="eyebrow">
              YOUR CAREER DASHBOARD
            </span>

            <h1>
              Welcome back 👋
            </h1>

            <p>
              Keep track of your applications and stay organized
              throughout your job search.
            </p>
          </div>

          <div className="dashboard-date">
            <span>Applications tracked</span>
            <strong>{totalCount}</strong>
          </div>

        </section>


        {/* =====================================================
            STATISTICS
            ===================================================== */}

        <section className="stats-grid">

          <div className="stat-card-new">
            <div className="stat-top">
              <div className="stat-icon total-icon">
                📋
              </div>

              <span className="stat-label">
                TOTAL
              </span>
            </div>

            <h2>{totalCount}</h2>

            <p>
              All applications
            </p>
          </div>


          <div className="stat-card-new">
            <div className="stat-top">
              <div className="stat-icon applied-icon">
                📤
              </div>

              <span className="stat-label">
                APPLIED
              </span>
            </div>

            <h2>{appliedCount}</h2>

            <p>
              Applications submitted
            </p>
          </div>


          <div className="stat-card-new">
            <div className="stat-top">
              <div className="stat-icon interview-icon">
                💬
              </div>

              <span className="stat-label">
                INTERVIEWS
              </span>
            </div>

            <h2>{interviewCount}</h2>

            <p>
              Interview stage
            </p>
          </div>


          <div className="stat-card-new">
            <div className="stat-top">
              <div className="stat-icon selected-icon">
                🎯
              </div>

              <span className="stat-label">
                SELECTED
              </span>
            </div>

            <h2>{selectedCount}</h2>

            <p>
              Successful applications
            </p>
          </div>

        </section>


        {/* =====================================================
            ANALYTICS + QUICK OVERVIEW
            ===================================================== */}

        <section className="dashboard-grid">

          {/* APPLICATION PIPELINE */}

          <div className="dashboard-panel">

            <div className="panel-header">

              <div>
                <h3>Application Pipeline</h3>

                <p>
                  Current status of your applications
                </p>
              </div>

              <span className="panel-badge">
                {totalCount} total
              </span>

            </div>


            <div className="pipeline">

              <div className="pipeline-row">

                <div className="pipeline-name">
                  <span className="pipeline-dot applied-dot"></span>
                  <span>Applied</span>
                </div>

                <strong>{appliedCount}</strong>

                <div className="pipeline-bar">
                  <div
                    className="pipeline-fill applied-fill"
                    style={{
                      width: `${getPercentage(appliedCount)}%`
                    }}
                  ></div>
                </div>

                <span className="pipeline-percent">
                  {getPercentage(appliedCount)}%
                </span>

              </div>


              <div className="pipeline-row">

                <div className="pipeline-name">
                  <span className="pipeline-dot interview-dot"></span>
                  <span>Interview</span>
                </div>

                <strong>{interviewCount}</strong>

                <div className="pipeline-bar">
                  <div
                    className="pipeline-fill interview-fill"
                    style={{
                      width: `${getPercentage(interviewCount)}%`
                    }}
                  ></div>
                </div>

                <span className="pipeline-percent">
                  {getPercentage(interviewCount)}%
                </span>

              </div>


              <div className="pipeline-row">

                <div className="pipeline-name">
                  <span className="pipeline-dot selected-dot"></span>
                  <span>Selected</span>
                </div>

                <strong>{selectedCount}</strong>

                <div className="pipeline-bar">
                  <div
                    className="pipeline-fill selected-fill"
                    style={{
                      width: `${getPercentage(selectedCount)}%`
                    }}
                  ></div>
                </div>

                <span className="pipeline-percent">
                  {getPercentage(selectedCount)}%
                </span>

              </div>


              <div className="pipeline-row">

                <div className="pipeline-name">
                  <span className="pipeline-dot rejected-dot"></span>
                  <span>Rejected</span>
                </div>

                <strong>{rejectedCount}</strong>

                <div className="pipeline-bar">
                  <div
                    className="pipeline-fill rejected-fill"
                    style={{
                      width: `${getPercentage(rejectedCount)}%`
                    }}
                  ></div>
                </div>

                <span className="pipeline-percent">
                  {getPercentage(rejectedCount)}%
                </span>

              </div>

            </div>

          </div>


          {/* QUICK INSIGHT */}

          <div className="dashboard-panel insight-panel">

            <div className="panel-header">

              <div>
                <h3>Job Search Overview</h3>

                <p>
                  A quick look at your progress
                </p>
              </div>

              <div className="insight-icon">
                ✨
              </div>

            </div>


            <div className="insight-content">

              <div className="insight-number">
                {selectedCount}
              </div>

              <h4>
                Successful applications
              </h4>

              <p>
                Keep applying consistently and update your
                application status as you progress.
              </p>

            </div>


            <div className="insight-footer">
              <span>
                Interview conversion
              </span>

              <strong>
                {totalCount > 0
                  ? Math.round((interviewCount / totalCount) * 100)
                  : 0}
                %
              </strong>
            </div>

          </div>

        </section>


        {/* =====================================================
            APPLICATION SEARCH
            ===================================================== */}

        <section className="applications-section">

          <div className="section-heading">

            <div>
              <span className="eyebrow">
                APPLICATIONS
              </span>

              <h2>
                My Applications
              </h2>

              <p>
                Search, filter and manage your job applications.
              </p>
            </div>

          </div>


          {/* SEARCH */}

          <div className="search-panel">

            <div className="search-wrapper">

              <span className="search-icon">
                🔍
              </span>

              <input
                type="text"
                placeholder="Search by company or role..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />

            </div>


            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>


            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Types</option>
              <option value="Internship">Internship</option>
              <option value="Summer Internship">
                Summer Internship
              </option>
              <option value="Full-Time Job">
                Full-Time Job
              </option>
              <option value="Scholarship">
                Scholarship
              </option>
            </select>

          </div>


          {/* =====================================================
              ADD APPLICATION
              ===================================================== */}

          <AddApplication
            userId={userId}
            refresh={setApps}
          />


          {/* =====================================================
              APPLICATION LIST
              ===================================================== */}

          <div className="applications-list">

            {loading ? (

              <div className="empty-state">
                <div className="loading-spinner"></div>

                <h3>Loading applications...</h3>

                <p>
                  Please wait while we load your applications.
                </p>
              </div>

            ) : filteredApps.length === 0 ? (

              <div className="empty-state">

                <div className="empty-icon">
                  📂
                </div>

                <h3>
                  No applications found
                </h3>

                <p>
                  Try changing your search or filters,
                  or add a new application above.
                </p>

              </div>

            ) : (

              filteredApps.map((app) => (

                <div
                  key={app._id}
                  className="application-row"
                >

                  {/* COMPANY */}

                  <div className="company-section">

                    <div className="company-avatar">
                      {(app.companyName || "A")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>

                      <h3>
                        {app.companyName}
                      </h3>

                      <p>
                        {app.role}
                      </p>

                    </div>

                  </div>


                  {/* TYPE */}

                  <div className="application-type">

                    <span>
                      {app.type}
                    </span>

                  </div>


                  {/* STATUS */}

                  <div>

                    <select
                      value={app.status}
                      onChange={(e) =>
                        updateStatus(
                          app._id,
                          e.target.value
                        )
                      }
                      className={`status-select status-${(
                        app.status || "Applied"
                      ).toLowerCase()}`}
                    >

                      <option>Applied</option>
                      <option>Interview</option>
                      <option>Selected</option>
                      <option>Rejected</option>

                    </select>

                  </div>


                  {/* ACTIONS */}

                  <div className="application-actions">

                    <button
                      className="action-view"
                      onClick={() =>
                        setSelectedApp(app)
                      }
                    >
                      View
                    </button>

                    <button
                      className="action-edit"
                      onClick={() =>
                        setEditingApp(app)
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="action-delete"
                      onClick={() =>
                        deleteApplication(app._id)
                      }
                    >
                      Delete
                    </button>

                  </div>

                </div>

              ))

            )}

          </div>

        </section>

      </main>


      {/* =====================================================
          VIEW MODAL
          ===================================================== */}

      {selectedApp && (

        <div
          className="modal-overlay"
          onClick={() => setSelectedApp(null)}
        >

          <div
            className="modern-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">

              <div>
                <span className="eyebrow">
                  APPLICATION
                </span>

                <h2>
                  Application Details
                </h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setSelectedApp(null)}
              >
                ×
              </button>

            </div>


            <div className="modal-company">

              <div className="large-company-avatar">
                {(selectedApp.companyName || "A")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>

                <h3>
                  {selectedApp.companyName}
                </h3>

                <p>
                  {selectedApp.role}
                </p>

              </div>

            </div>


            <div className="details-grid">

              <div className="detail-item">
                <span>Company</span>
                <strong>
                  {selectedApp.companyName}
                </strong>
              </div>

              <div className="detail-item">
                <span>Role</span>
                <strong>
                  {selectedApp.role}
                </strong>
              </div>

              <div className="detail-item">
                <span>Application Type</span>
                <strong>
                  {selectedApp.type}
                </strong>
              </div>

              <div className="detail-item">
                <span>Status</span>
                <strong>
                  {selectedApp.status}
                </strong>
              </div>

              <div className="detail-item">
                <span>Username / Email</span>
                <strong>
                  {selectedApp.appUsername || "Not provided"}
                </strong>
              </div>

              <div className="detail-item">
                <span>Notes</span>
                <strong>
                  {selectedApp.notes || "No notes added"}
                </strong>
              </div>

            </div>


            <button
              className="modal-primary-btn"
              onClick={() => setSelectedApp(null)}
            >
              Done
            </button>

          </div>

        </div>

      )}


      {/* =====================================================
          EDIT MODAL
          ===================================================== */}

      {editingApp && (

        <div
          className="modal-overlay"
          onClick={() => setEditingApp(null)}
        >

          <div
            className="modern-modal edit-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">

              <div>
                <span className="eyebrow">
                  UPDATE APPLICATION
                </span>

                <h2>
                  Edit Application
                </h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setEditingApp(null)}
              >
                ×
              </button>

            </div>


            <div className="edit-company-name">
              {editingApp.companyName}
            </div>


            <div className="edit-form">

              <label>
                Job Role
              </label>

              <input
                value={editingApp.role || ""}
                onChange={(e) =>
                  setEditingApp({
                    ...editingApp,
                    role: e.target.value
                  })
                }
                placeholder="Job role"
              />


              <label>
                Notes
              </label>

              <textarea
                value={editingApp.notes || ""}
                onChange={(e) =>
                  setEditingApp({
                    ...editingApp,
                    notes: e.target.value
                  })
                }
                placeholder="Add notes about this application..."
              />

            </div>


            <div className="modal-actions">

              <button
                className="modal-secondary-btn"
                onClick={() => setEditingApp(null)}
              >
                Cancel
              </button>

              <button
                className="modal-primary-btn"
                onClick={async () => {

                  try {

                    await API.put(
                      `/applications/edit/${editingApp._id}`,
                      editingApp
                    );

                    await fetchApplications();

                    setEditingApp(null);

                  } catch (error) {

                    console.error(
                      "Failed to edit application:",
                      error
                    );

                  }

                }}
              >
                Save Changes
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Dashboard;