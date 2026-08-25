import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { TopNav } from '../components/TopNav.jsx';

function BrowseTeachers({ onRequested }) {
  const [teachers, setTeachers] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [classes, setClasses] = useState(null);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/teachers').then(setTeachers);
  }, []);

  function selectTeacher(teacher) {
    setSelectedTeacher(teacher);
    setClasses(null);
    api.get(`/teachers/${teacher.id}/classes`).then(setClasses);
  }

  async function requestJoin(classId) {
    setError(null);
    setMessage(null);
    try {
      await api.post(`/my/classes/${classId}/join-requests`);
      setMessage('Request sent — the teacher needs to approve it.');
      onRequested();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h2>Find a teacher to work with</h2>
      {error && <p className="error-banner">{error}</p>}
      {message && <p className="success-banner">{message}</p>}
      {!selectedTeacher && (
        <>
          {teachers === null && <p className="muted">Loading...</p>}
          {teachers?.map((t) => (
            <div className="list-item" key={t.id}>
              <span>{t.name}</span>
              <button className="secondary" onClick={() => selectTeacher(t)}>
                View classes
              </button>
            </div>
          ))}
        </>
      )}
      {selectedTeacher && (
        <>
          <div className="row-between">
            <strong>{selectedTeacher.name}'s classes</strong>
            <button className="secondary" onClick={() => setSelectedTeacher(null)}>
              ← Back to teachers
            </button>
          </div>
          {classes?.length === 0 && <p className="muted">This teacher has no classes yet.</p>}
          {classes?.map((c) => (
            <div className="list-item" key={c.id}>
              <span>{c.name}</span>
              <button onClick={() => requestJoin(c.id)}>Request to join</button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default function StudentDashboardPage() {
  const [classes, setClasses] = useState(null);
  const [pendingInvites, setPendingInvites] = useState(null);

  function refresh() {
    api.get('/my/classes').then(setClasses);
    api.get('/my/enrollments?initiatedBy=TEACHER&status=pending').then(setPendingInvites);
  }

  useEffect(refresh, []);

  async function decide(enrollmentId, action) {
    await api.patch(`/enrollments/${enrollmentId}`, { action });
    refresh();
  }

  return (
    <>
      <TopNav />
      <div className="container">
        <h1>Your classes</h1>

        {pendingInvites?.length > 0 && (
          <div className="card">
            <h2>Invitations waiting for you</h2>
            {pendingInvites.map((inv) => (
              <div className="list-item" key={inv.id}>
                <span>
                  {inv.class.name} — invited by {inv.class.teacher.name}
                </span>
                <div className="row">
                  <button onClick={() => decide(inv.id, 'accept')}>Accept</button>
                  <button className="secondary" onClick={() => decide(inv.id, 'reject')}>
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="card">
          {classes === null && <p className="muted">Loading...</p>}
          {classes?.length === 0 && <p className="muted">You're not enrolled in any classes yet.</p>}
          {classes?.map((cls) => {
            const pct = cls.totalLessons ? Math.round((cls.completedLessons / cls.totalLessons) * 100) : 0;
            return (
              <div className="list-item" key={cls.id}>
                <div style={{ flex: 1 }}>
                  <div>{cls.name}</div>
                  <div className="progress-bar" style={{ marginTop: '0.35rem' }}>
                    <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="muted">
                    {cls.completedLessons}/{cls.totalLessons} lessons {cls.completedAt ? '· Completed!' : ''}
                  </div>
                </div>
                <Link to={`/student/classes/${cls.id}`}>Open →</Link>
              </div>
            );
          })}
        </div>

        <BrowseTeachers onRequested={refresh} />
      </div>
    </>
  );
}
