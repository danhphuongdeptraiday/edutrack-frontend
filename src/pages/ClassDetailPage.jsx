import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { TopNav } from '../components/TopNav.jsx';

function QuestionForm({ classId, levelId, lessonId, onAdded }) {
  const [content, setContent] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      await api.post(`/classes/${classId}/levels/${levelId}/lessons/${lessonId}/questions`, { content, correctAnswer });
      setContent('');
      setCorrectAnswer('');
      onAdded();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ flexDirection: 'row', marginTop: '0.5rem' }}>
      <input placeholder="Question" required value={content} onChange={(e) => setContent(e.target.value)} style={{ flex: 2 }} />
      <input placeholder="Answer" required value={correctAnswer} onChange={(e) => setCorrectAnswer(e.target.value)} style={{ flex: 1 }} />
      <button type="submit">Add</button>
      {error && <p className="error-banner">{error}</p>}
    </form>
  );
}

function LessonBlock({ classId, levelId, lesson }) {
  const [expanded, setExpanded] = useState(false);
  const [questions, setQuestions] = useState(null);

  function loadQuestions() {
    api.get(`/classes/${classId}/levels/${levelId}/lessons/${lesson.id}/questions`).then(setQuestions);
  }

  function toggle() {
    if (!expanded) loadQuestions();
    setExpanded(!expanded);
  }

  return (
    <div className="tree-lesson">
      <div className="row-between">
        <strong>Lesson {lesson.orderIndex}</strong>
        <button className="secondary" onClick={toggle}>
          {expanded ? 'Hide questions' : 'Show questions'}
        </button>
      </div>
      {expanded && questions && (
        <div style={{ marginTop: '0.5rem' }}>
          {questions.length === 0 && <p className="muted">No questions yet.</p>}
          {questions.map((q) => (
            <div className="question-block" key={q.id}>
              <div>{q.content}</div>
              <div className="muted">Answer: {q.correctAnswer}</div>
            </div>
          ))}
          {questions.length < 5 && (
            <QuestionForm classId={classId} levelId={levelId} lessonId={lesson.id} onAdded={loadQuestions} />
          )}
        </div>
      )}
    </div>
  );
}

function LevelBlock({ classId, level }) {
  const [expanded, setExpanded] = useState(false);
  const [lessons, setLessons] = useState(null);
  const [error, setError] = useState(null);

  function loadLessons() {
    api.get(`/classes/${classId}/levels/${level.id}/lessons`).then(setLessons);
  }

  function toggle() {
    if (!expanded) loadLessons();
    setExpanded(!expanded);
  }

  async function addLesson() {
    setError(null);
    try {
      await api.post(`/classes/${classId}/levels/${level.id}/lessons`);
      loadLessons();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="tree-level">
      <div className="row-between">
        <strong>Level {level.orderIndex}</strong>
        <button className="secondary" onClick={toggle}>
          {expanded ? 'Hide lessons' : 'Show lessons'}
        </button>
      </div>
      {error && <p className="error-banner">{error}</p>}
      {expanded && lessons && (
        <>
          {lessons.map((lesson) => (
            <LessonBlock key={lesson.id} classId={classId} levelId={level.id} lesson={lesson} />
          ))}
          {lessons.length < 5 && (
            <button className="secondary" onClick={addLesson}>
              + Add lesson
            </button>
          )}
        </>
      )}
    </div>
  );
}

function InviteForm({ classId, onInvited }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      const result = await api.post(`/classes/${classId}/invites`, { email });
      setMessage(
        result.pendingSignup
          ? `Invite sent to ${email} — they'll create an account to join.`
          : `${email} was invited and can accept from their dashboard.`
      );
      setEmail('');
      onInvited();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ flexDirection: 'row' }}>
      <input
        type="email"
        placeholder="student@example.com"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ flex: 1 }}
      />
      <button type="submit" disabled={submitting}>
        {submitting ? 'Inviting...' : 'Invite'}
      </button>
      {error && <p className="error-banner">{error}</p>}
      {message && <p className="success-banner">{message}</p>}
    </form>
  );
}

export default function ClassDetailPage() {
  const { classId } = useParams();
  const [cls, setCls] = useState(null);
  const [levels, setLevels] = useState(null);
  const [students, setStudents] = useState(null);
  const [joinRequests, setJoinRequests] = useState(null);
  const [error, setError] = useState(null);

  function refreshAll() {
    api.get(`/classes/${classId}`).then(setCls);
    api.get(`/classes/${classId}/levels`).then(setLevels);
    api.get(`/classes/${classId}/students`).then(setStudents);
    api
      .get(`/classes/${classId}/enrollments?initiatedBy=STUDENT&status=pending`)
      .then(setJoinRequests);
  }

  useEffect(refreshAll, [classId]);

  async function addLevel() {
    setError(null);
    try {
      await api.post(`/classes/${classId}/levels`);
      api.get(`/classes/${classId}/levels`).then(setLevels);
    } catch (err) {
      setError(err.message);
    }
  }

  async function decide(enrollmentId, action) {
    await api.patch(`/enrollments/${enrollmentId}`, { action });
    refreshAll();
  }

  return (
    <>
      <TopNav />
      <div className="container-wide">
        <h1>{cls?.name ?? 'Loading...'}</h1>
        {error && <p className="error-banner">{error}</p>}

        <div className="card">
          <h2>Levels & lessons</h2>
          {levels?.map((level) => (
            <LevelBlock key={level.id} classId={classId} level={level} />
          ))}
          {levels && levels.length < 3 && (
            <button className="secondary" onClick={addLevel}>
              + Add level
            </button>
          )}
        </div>

        <div className="card">
          <h2>Invite a student</h2>
          <InviteForm classId={classId} onInvited={refreshAll} />
        </div>

        {joinRequests?.length > 0 && (
          <div className="card">
            <h2>Join requests</h2>
            {joinRequests.map((req) => (
              <div className="list-item" key={req.id}>
                <span>
                  {req.student.name} ({req.student.email})
                </span>
                <div className="row">
                  <button onClick={() => decide(req.id, 'accept')}>Accept</button>
                  <button className="secondary" onClick={() => decide(req.id, 'reject')}>
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="card">
          <h2>Roster</h2>
          {students?.length === 0 && <p className="muted">No accepted students yet.</p>}
          {students?.map((s) => (
            <div className="list-item" key={s.student.id}>
              <div>
                <div>{s.student.name}</div>
                <div className="muted">{s.student.email}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className={`badge ${s.completionStatus === 'completed' ? 'completed' : 'unlocked'}`}>
                  {s.completionStatus === 'completed'
                    ? 'Completed'
                    : `Level ${s.currentLesson?.levelOrderIndex ?? '-'}, lesson ${s.currentLesson?.lessonOrderIndex ?? '-'}`}
                </span>
                <div className="muted">
                  {s.completedLessons}/{s.totalLessons} lessons · {s.currentLesson?.attemptsCount ?? 0} attempts on current
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
