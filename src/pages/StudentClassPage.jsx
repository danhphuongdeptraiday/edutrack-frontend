import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { TopNav } from '../components/TopNav.jsx';

function LevelBlock({ classId, level }) {
  const [expanded, setExpanded] = useState(level.status !== 'locked');
  const [lessons, setLessons] = useState(null);

  useEffect(() => {
    if (expanded) api.get(`/my/classes/${classId}/levels/${level.id}/lessons`).then(setLessons);
  }, [expanded, classId, level.id]);

  return (
    <div className="tree-level">
      <div className="row-between">
        <strong>Level {level.orderIndex}</strong>
        <div className="row">
          <span className={`badge ${level.status}`}>{level.status}</span>
          {level.status !== 'locked' && (
            <button className="secondary" onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Hide' : 'Show'} lessons
            </button>
          )}
        </div>
      </div>
      {expanded && lessons && (
        <div style={{ marginTop: '0.5rem' }}>
          {lessons.map((lesson) => (
            <div className="tree-lesson list-item" key={lesson.id}>
              <span>
                Lesson {lesson.orderIndex}{' '}
                {lesson.attemptsCount > 0 && <span className="muted">({lesson.attemptsCount} attempts)</span>}
              </span>
              <div className="row">
                <span className={`badge ${lesson.status}`}>{lesson.status}</span>
                {lesson.status !== 'locked' && (
                  <Link to={`/student/classes/${classId}/levels/${level.id}/lessons/${lesson.id}`}>
                    {lesson.status === 'completed' ? 'Review' : 'Start'} →
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function StudentClassPage() {
  const { classId } = useParams();
  const [cls, setCls] = useState(null);
  const [levels, setLevels] = useState(null);

  useEffect(() => {
    api.get(`/my/classes/${classId}`).then(setCls);
    api.get(`/my/classes/${classId}/levels`).then(setLevels);
  }, [classId]);

  return (
    <>
      <TopNav />
      <div className="container">
        <h1>{cls?.name ?? 'Loading...'}</h1>
        {cls?.completedAt && <p className="success-banner">You've completed this class! 🎉</p>}
        {levels?.map((level) => (
          <LevelBlock key={level.id} classId={classId} level={level} />
        ))}
      </div>
    </>
  );
}
