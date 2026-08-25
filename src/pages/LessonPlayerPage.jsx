import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { TopNav } from '../components/TopNav.jsx';

export default function LessonPlayerPage() {
  const { classId, levelId, lessonId } = useParams();
  const [lesson, setLesson] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function loadLesson() {
    setResult(null);
    setAnswers({});
    api
      .get(`/my/classes/${classId}/levels/${levelId}/lessons/${lessonId}`)
      .then(setLesson)
      .catch((err) => setError(err.message));
  }

  useEffect(loadLesson, [classId, levelId, lessonId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const payload = { answers: lesson.questions.map((q) => ({ questionId: q.id, answer: answers[q.id] || '' })) };
      const res = await api.post(
        `/my/classes/${classId}/levels/${levelId}/lessons/${lessonId}/submissions`,
        payload
      );
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <TopNav />
      <div className="container">
        <p>
          <Link to={`/student/classes/${classId}`}>← Back to class</Link>
        </p>
        <h1>Lesson {lesson?.orderIndex ?? ''}</h1>
        {error && <p className="error-banner">{error}</p>}

        {result && (
          <div className={result.isPassed ? 'success-banner' : 'error-banner'} style={{ marginBottom: '1rem' }}>
            {result.isPassed ? (
              <>
                Correct! {result.score}/5. {result.classCompleted && ' You completed the whole class! Check your email 🎉'}
                {!result.classCompleted && result.unlockedNext && ' The next lesson is now unlocked.'}
              </>
            ) : (
              <>You got {result.score}/5 correct. You need 5/5 to pass — try again below.</>
            )}
          </div>
        )}

        {lesson && (
          <div className="card">
            <form onSubmit={handleSubmit}>
              {lesson.questions.map((q, i) => (
                <label key={q.id}>
                  {i + 1}. {q.content}
                  <input
                    required
                    value={answers[q.id] || ''}
                    onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                  />
                </label>
              ))}
              <button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit answers'}
              </button>
            </form>
          </div>
        )}
      </div>
    </>
  );
}
