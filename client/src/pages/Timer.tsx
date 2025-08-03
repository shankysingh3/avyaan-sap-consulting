import React, { useState, useEffect } from 'react';
import { PlayIcon, StopIcon, PauseIcon } from '@heroicons/react/24/outline';

const Timer: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [projectName, setProjectName] = useState('');
  const [taskDescription, setTaskDescription] = useState('');

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isRunning) {
      interval = setInterval(() => {
        setSeconds(seconds => seconds + 1);
      }, 1000);
    } else if (!isRunning && seconds !== 0) {
      if (interval) clearInterval(interval);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, seconds]);

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    setIsRunning(true);
  };

  const handleStop = () => {
    setIsRunning(false);
    setSeconds(0);
    setProjectName('');
    setTaskDescription('');
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Time Tracker</h1>
        <p className="mt-2 text-sm text-gray-600">
          Track your work time for accurate billing
        </p>
      </div>

      <div className="card">
        <div className="card-body">
          {/* Timer Display */}
          <div className="text-center mb-8">
            <div className="text-6xl font-mono font-bold text-gray-900 mb-4">
              {formatTime(seconds)}
            </div>
            <div className="text-lg text-gray-600">
              {isRunning ? (
                <span className="text-green-600">● Recording</span>
              ) : seconds > 0 ? (
                <span className="text-yellow-600">⏸ Paused</span>
              ) : (
                <span className="text-gray-400">⏹ Stopped</span>
              )}
            </div>
          </div>

          {/* Project and Task Info */}
          <div className="space-y-4 mb-8">
            <div>
              <label className="label">Project</label>
              <input
                type="text"
                className="input"
                placeholder="Select or enter project name"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                disabled={isRunning}
              />
            </div>
            <div>
              <label className="label">Task Description</label>
              <textarea
                className="input"
                rows={3}
                placeholder="What are you working on?"
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                disabled={isRunning}
              />
            </div>
          </div>

          {/* Timer Controls */}
          <div className="flex justify-center space-x-4">
            {!isRunning ? (
              <button
                onClick={handleStart}
                disabled={!projectName || !taskDescription}
                className="btn-primary btn-lg"
              >
                <PlayIcon className="h-5 w-5 mr-2" />
                Start Timer
              </button>
            ) : (
              <button
                onClick={handlePause}
                className="btn-secondary btn-lg"
              >
                <PauseIcon className="h-5 w-5 mr-2" />
                Pause
              </button>
            )}
            
            {seconds > 0 && (
              <button
                onClick={handleStop}
                className="btn-danger btn-lg"
              >
                <StopIcon className="h-5 w-5 mr-2" />
                Stop & Save
              </button>
            )}
          </div>

          {/* Quick Stats */}
          {seconds > 0 && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-gray-900">
                    {(seconds / 3600).toFixed(1)}
                  </div>
                  <div className="text-sm text-gray-500">Hours</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">
                    €{((seconds / 3600) * 85).toFixed(2)}
                  </div>
                  <div className="text-sm text-gray-500">Est. Value</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">
                    {Math.floor(seconds / 60)}
                  </div>
                  <div className="text-sm text-gray-500">Minutes</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Time Entries */}
      <div className="mt-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Entries</h2>
        <div className="card">
          <div className="card-body text-center text-gray-500 py-12">
            <p>No recent time entries</p>
            <p className="text-sm">Your tracked time will appear here</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Timer;