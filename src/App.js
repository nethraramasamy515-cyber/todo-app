import React, { useEffect, useRef, useState } from "react";
import "./App.css";

const STORAGE_KEY = "todo-tasks";

const PRIORITY_ORDER = ["low", "medium", "high"];
const CONFETTI = ["🎉", "✨", "🎊", "🌟", "💫", "🥳", "🎈", "⭐"];

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [text, setText] = useState("");
  const [priority, setPriority] = useState("medium");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [celebrate, setCelebrate] = useState(false);
  const [now, setNow] = useState(new Date());
  const inputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (editingId !== null) return;
    inputRef.current?.focus();
  }, [tasks.length, editingId]);

  const activeCount = tasks.filter((task) => !task.completed).length;
  const completedCount = tasks.length - activeCount;
  const progress = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;
  const allDone = tasks.length > 0 && activeCount === 0;

  useEffect(() => {
    if (allDone) {
      setCelebrate(true);
      const timer = setTimeout(() => setCelebrate(false), 4500);
      return () => clearTimeout(timer);
    }
  }, [allDone]);

  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening";
  const timeString = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  const addTask = (event) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setTasks((prev) => [
      ...prev,
      { id: Date.now(), text: trimmed, priority, completed: false },
    ]);
    setText("");
    setPriority("medium");
  };

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const deleteTask = (id) => {
    setRemovingId(id);
    setTimeout(() => {
      setTasks((prev) => prev.filter((task) => task.id !== id));
      if (editingId === id) setEditingId(null);
      setRemovingId(null);
    }, 300);
  };

  const cyclePriority = (id) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const next = PRIORITY_ORDER[(PRIORITY_ORDER.indexOf(task.priority) + 1) % PRIORITY_ORDER.length];
        return { ...task, priority: next };
      })
    );
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  const saveEdit = (id) => {
    const trimmed = editText.trim();
    if (trimmed) {
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? { ...task, text: trimmed } : task))
      );
    }
    setEditingId(null);
  };

  const clearCompleted = () => {
    setTasks((prev) => prev.filter((task) => !task.completed));
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  return (
    <div className="app">
      <div className="bg-orb orb1"></div>
      <div className="bg-orb orb2"></div>
      <div className="bg-orb orb3"></div>

      <div className="todo-card">
        <header className="todo-header">
          <div>
            <h1 className="todo-title">📝 To-Do List</h1>
            <p className="todo-subtitle">
              {greeting}! It's {timeString}
            </p>
          </div>
          <span className="todo-emoji">{allDone ? "🏆" : "💪"}</span>
        </header>

        <div className="progress-wrap">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
              data-testid="progress"
            />
          </div>
          <span className="progress-label">
            {completedCount}/{tasks.length} done ({progress}%)
          </span>
        </div>

        <form className="todo-form" onSubmit={addTask}>
          <input
            className="todo-input"
            type="text"
            placeholder="What needs to be done?"
            value={text}
            onChange={(event) => setText(event.target.value)}
            data-testid="todo-input"
            ref={inputRef}
          />
          <div className="priority-picker">
            <button
              type="button"
              className={`pbtn low${priority === "low" ? " selected" : ""}`}
              onClick={() => setPriority("low")}
            >
              Low
            </button>
            <button
              type="button"
              className={`pbtn medium${priority === "medium" ? " selected" : ""}`}
              onClick={() => setPriority("medium")}
            >
              Med
            </button>
            <button
              type="button"
              className={`pbtn high${priority === "high" ? " selected" : ""}`}
              onClick={() => setPriority("high")}
            >
              High
            </button>
          </div>
          <button className="todo-add" type="submit">Add</button>
        </form>

        <div className="todo-filters">
          <button
            className={`filter-button${filter === "all" ? " active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={`filter-button${filter === "active" ? " active" : ""}`}
            onClick={() => setFilter("active")}
          >
            Active
          </button>
          <button
            className={`filter-button${filter === "completed" ? " active" : ""}`}
            onClick={() => setFilter("completed")}
          >
            Completed
          </button>
        </div>

        {tasks.length === 0 ? (
          <p className="todo-empty">No tasks yet. Add your first task above!</p>
        ) : filteredTasks.length === 0 ? (
          <p className="todo-empty">No tasks in this view.</p>
        ) : (
          <ul className="todo-list">
            {filteredTasks.map((task) => (
              <li
                key={task.id}
                className={`todo-item priority-${task.priority}${
                  task.completed ? " completed" : ""
                }${removingId === task.id ? " removing" : ""}`}
              >
                <input
                  type="checkbox"
                  className="todo-checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                  aria-label={`Toggle ${task.text}`}
                />
                {editingId === task.id ? (
                  <input
                    className="edit-input"
                    value={editText}
                    autoFocus
                    onChange={(event) => setEditText(event.target.value)}
                    onBlur={() => saveEdit(task.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") saveEdit(task.id);
                      if (event.key === "Escape") setEditingId(null);
                    }}
                    aria-label="Edit task"
                  />
                ) : (
                  <span className="todo-text">{task.text}</span>
                )}
                <span className="priority-badge" onClick={() => cyclePriority(task.id)} title="Click to change priority">
                  {task.priority}
                </span>
                <button
                  className="todo-edit"
                  onClick={() => startEdit(task)}
                  aria-label={`Edit ${task.text}`}
                >
                  ✎
                </button>
                <button
                  className="todo-delete"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Delete ${task.text}`}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="todo-footer">
          <span className="todo-count">
            {activeCount} task{activeCount !== 1 ? "s" : ""} left
          </span>
          <button
            className="todo-clear"
            onClick={clearCompleted}
            disabled={activeCount === tasks.length}
          >
            Clear completed
          </button>
        </div>

        {allDone && (
          <div className="done-banner">
            🎉 Amazing! All tasks completed!
          </div>
        )}

        {celebrate && (
          <div className="confetti" aria-hidden="true">
            {CONFETTI.map((emoji, index) => (
              <span
                key={index}
                className="confetti-piece"
                style={{
                  left: `${(index * 11 + 4) % 100}%`,
                  animationDelay: `${(index * 0.15) % 1.2}s`,
                }}
              >
                {emoji}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
