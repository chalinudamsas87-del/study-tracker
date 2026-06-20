import React, { useState, useEffect } from 'react';
import './StudyTracker.css';

const StudyTracker = () => {
  const studySchedule = {
    'Monday': ['Japan', 'ICT', 'History'],
    'Tuesday': ['Science', 'Maths', 'Sinhala'],
    'Wednesday': ['English', 'Art', 'Buddhism'],
    'Thursday': ['Japan', 'ICT', 'History'],
    'Friday': ['Science', 'Maths', 'Sinhala'],
    'Saturday': ['Japan', 'Science', 'Maths'],
    'Sunday': ['ICT', 'Art', 'History']
  };

  const studyTimes = [
    { start: '05:40', end: '06:00', period: 1 },
    { start: '19:00', end: '19:20', period: 2 },
    { start: '22:00', end: '22:20', period: 3 }
  ];

  const [currentTime, setCurrentTime] = useState(new Date());
  const [studyLog, setStudyLog] = useState({});
  const [activeSession, setActiveSession] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(null);

  // Initialize study log from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('studyLog');
    if (saved) {
      setStudyLog(JSON.parse(saved));
    }
  }, []);

  // Save study log
  useEffect(() => {
    localStorage.setItem('studyLog', JSON.stringify(studyLog));
  }, [studyLog]);

  // Update current time
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Check if we're in an active study session
  useEffect(() => {
    const now = new Date();
    const timeStr = now.getHours().toString().padStart(2, '0') + ':' + 
                    now.getMinutes().toString().padStart(2, '0');
    
    let inSession = null;
    for (let slot of studyTimes) {
      if (timeStr >= slot.start && timeStr < slot.end) {
        inSession = slot.period;
        const [startH, startM] = slot.start.split(':');
        const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 
                                   parseInt(startH), parseInt(startM), 0);
        const endDate = new Date(startDate.getTime() + 20 * 60000);
        const remaining = Math.max(0, Math.ceil((endDate - now) / 1000));
        setTimeRemaining(remaining);
        break;
      }
    }
    setActiveSession(inSession);
  }, [currentTime]);

  const getDayKey = (date) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayStr = days[date.getDay()];
    const dateStr = date.getFullYear() + '-' + 
                   (date.getMonth() + 1).toString().padStart(2, '0') + '-' + 
                   date.getDate().toString().padStart(2, '0');
    return `${dayStr}_${dateStr}`;
  };

  const getTodaySubjects = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return studySchedule[days[currentTime.getDay()]];
  };

  const getLogKey = (subject) => {
    const dayKey = getDayKey(currentTime);
    return `${dayKey}_${subject}`;
  };

  const handleStatusChange = (subject, status) => {
    const key = getLogKey(subject);
    setStudyLog(prev => ({
      ...prev,
      [key]: status
    }));
  };

  const getSubjectStatus = (subject) => {
    const key = getLogKey(subject);
    return studyLog[key] || 'pending';
  };

  const calculateWeeklyStats = () => {
    let totalMinutes = 0;
    const endDate = new Date(currentTime);
    const startDate = new Date(currentTime);
    startDate.setDate(startDate.getDate() - 7);

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dayKey = getDayKey(new Date(d));
      const subjects = getTodaySubjects();
      
      subjects.forEach(subject => {
        const logKey = `${dayKey}_${subject}`;
        if (studyLog[logKey] === 'completed') {
          totalMinutes += 20;
        }
      });
    }

    return totalMinutes;
  };

  const isTimeSlotActive = (slotStart) => {
    const [h, m] = slotStart.split(':');
    const slotDate = new Date(currentTime.getFullYear(), currentTime.getMonth(), 
                              currentTime.getDate(), parseInt(h), parseInt(m), 0);
    const slotEnd = new Date(slotDate.getTime() + 20 * 60000);
    return currentTime >= slotDate && currentTime < slotEnd;
  };

  const formatTime = (date) => {
    return date.getHours().toString().padStart(2, '0') + ':' + 
           date.getMinutes().toString().padStart(2, '0') + ':' +
           date.getSeconds().toString().padStart(2, '0');
  };

  const todaySubjects = getTodaySubjects();
  const weeklyMinutes = calculateWeeklyStats();

  return (
    <div className="study-tracker">
      {/* Header with Clock */}
      <div className="header">
        <div className="clock">
          <i className="ti ti-clock"></i>
          <span>{formatTime(currentTime)}</span>
        </div>
        <h1>Study Tracker</h1>
      </div>

      {/* Weekly Stats */}
      <div className="stats-container">
        <div className="stat-card">
          <p className="stat-label">Weekly Study Time</p>
          <p className="stat-value">{weeklyMinutes} min</p>
          <p className="stat-hours">{(weeklyMinutes / 60).toFixed(1)} hours</p>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="schedule-container">
        <h2>Today's Schedule</h2>
        <div className="days-info">
          <span className="day-badge">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][currentTime.getDay()]}
          </span>
        </div>

        <div className="study-sessions">
          {studyTimes.map((slot, idx) => (
            <div 
              key={idx} 
              className={`session-block ${isTimeSlotActive(slot.start) ? 'active-slot' : ''}`}
            >
              <div className="session-time">
                <i className="ti ti-clock-hour-4"></i>
                <span>{slot.start} - {slot.end}</span>
              </div>

              {activeSession === slot.period && timeRemaining !== null && (
                <div className="studying-indicator">
                  <div className="studying-text">Studying</div>
                  <div className="time-remaining">{timeRemaining}s left</div>
                </div>
              )}

              <div className="subjects-in-slot">
                {todaySubjects.map((subject, subIdx) => {
                  if (subIdx !== slot.period - 1) return null;
                  const status = getSubjectStatus(subject);

                  return (
                    <div key={subject} className="subject-item">
                      <div className="subject-header">
                        <span className="subject-name">{subject}</span>
                        <div className="status-buttons">
                          <button
                            className={`status-btn ${status === 'completed' ? 'active' : ''}`}
                            onClick={() => handleStatusChange(subject, 'completed')}
                            title="Mark as completed"
                          >
                            <i className="ti ti-check"></i>
                          </button>
                          <button
                            className={`status-btn missed ${status === 'missed' ? 'active' : ''}`}
                            onClick={() => handleStatusChange(subject, 'missed')}
                            title="Mark as missed"
                          >
                            <i className="ti ti-x"></i>
                          </button>
                        </div>
                      </div>
                      <div className="status-badge" data-status={status}>
                        {status === 'completed' && (
                          <>
                            <i className="ti ti-check-circle-filled"></i>
                            Completed
                          </>
                        )}
                        {status === 'missed' && (
                          <>
                            <i className="ti ti-alert-circle"></i>
                            Missed
                          </>
                        )}
                        {status === 'pending' && (
                          <>
                            <i className="ti ti-circle"></i>
                            Pending
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Overview */}
      <div className="weekly-overview">
        <h2>Weekly Progress</h2>
        <div className="week-grid">
          {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day, idx) => {
            let dayMinutes = 0;
            for (let i = 0; i < 7; i++) {
              const d = new Date(currentTime);
              d.setDate(d.getDate() - (currentTime.getDay() - idx));
              const dayKey = getDayKey(d);
              studySchedule[day].forEach(subject => {
                const logKey = `${dayKey}_${subject}`;
                if (studyLog[logKey] === 'completed') {
                  dayMinutes += 20;
                }
              });
            }

            return (
              <div key={day} className="day-progress">
                <span className="day-label">{day.slice(0, 3)}</span>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ height: `${(dayMinutes / 60) * 100}%` }}
                  ></div>
                </div>
                <span className="progress-text">{dayMinutes}m</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StudyTracker;
