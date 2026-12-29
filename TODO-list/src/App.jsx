import { useEffect, useState } from "react";
import "./App.css";

// Wahi backend API jo humne Postman me test ki thi!
const API_URL = "http://localhost:5000/todos";

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // 1. GET /todos - Page khulte hi MongoDB se saare todos laao
  async function fetchTodos() {
    try {
      setError("");
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) {
        throw new Error("Todos load nahi ho paye");
      }
      const data = await res.json();
      setTodos(data);
    } catch {
      setError(
        "Backend se connect nahi ho pa raha. Check karo ki 'cd backend' me 'npm run dev' chal raha hai."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    async function loadInitialTodos() {
      try {
        const res = await fetch(API_URL);
        if (!res.ok) {
          throw new Error("Todos load nahi ho paye");
        }
        const data = await res.json();
        if (!ignore) {
          setTodos(data);
        }
      } catch {
        if (!ignore) {
          setError(
            "Backend se connect nahi ho pa raha. Check karo ki 'cd backend' me 'npm run dev' chal raha hai."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadInitialTodos();
    return () => {
      ignore = true;
    };
  }, []);

  // 2. POST /todos - Naya todo backend -> MongoDB me save karo
  async function handleAddTodo(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    try {
      setError("");
      setSubmitting(true);
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Todo add nahi ho paya");
      }

      // Naya todo list ke top par add karo
      setTodos((prev) => [data, ...prev]);
      setTitle("");
    } catch (err) {
      setError(err.message || "Todo add karne me error aaya");
    } finally {
      setSubmitting(false);
    }
  }

  // 3. PUT /todos/:id - Checkbox click karne pe completed true/false karo
  async function handleToggleTodo(todo) {
    try {
      setError("");
      const res = await fetch(`${API_URL}/${todo._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed }),
      });

      const updated = await res.json();
      if (!res.ok) {
        throw new Error(updated.error || "Todo update nahi ho paya");
      }

      setTodos((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      setError(err.message || "Todo update karne me error aaya");
    }
  }

  // 4. DELETE /todos/:id - Delete button dabane pe MongoDB se todo hatao
  async function handleDeleteTodo(id) {
    try {
      setError("");
      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Todo delete nahi ho paya");
      }

      setTodos((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message || "Todo delete karne me error aaya");
    }
  }

  const completedCount = todos.filter((t) => t.completed).length;
  const pendingCount = todos.length - completedCount;

  return (
    <main className="app-shell">
      <section className="todo-card">
        <header className="header">
          <span className="badge">MERN Stack</span>
          <h1>My To-Do List</h1>
          <p className="subtitle">
            React → Express/Node → MongoDB Atlas
          </p>
        </header>

        <form className="add-form" onSubmit={handleAddTodo}>
          <input
            type="text"
            className="todo-input"
            placeholder="Naya kaam likho..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={submitting}
          />
          <button
            type="submit"
            className="add-btn"
            disabled={submitting || !title.trim()}
          >
            {submitting ? "Adding..." : "Add"}
          </button>
        </form>

        <div className="stats">
          <span className="stat-pill">Total: {todos.length}</span>
          <span className="stat-pill done">Done: {completedCount}</span>
          <span className="stat-pill pending">Pending: {pendingCount}</span>
        </div>

        {error && (
          <div className="error-box" role="alert">
            <span>{error}</span>
            <button type="button" className="retry-btn" onClick={fetchTodos}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <p className="state-text">Todos load ho rahe hain...</p>
        ) : todos.length === 0 ? (
          <p className="state-text">Abhi koi kaam nahi hai. Upar se add karo!</p>
        ) : (
          <ul className="todo-list">
            {todos.map((todo) => (
              <li
                key={todo._id}
                className={`todo-item ${todo.completed ? "completed" : ""}`}
              >
                <label className="todo-label">
                  <input
                    type="checkbox"
                    className="todo-checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggleTodo(todo)}
                  />
                  <span className="todo-title">{todo.title}</span>
                </label>

                <button
                  type="button"
                  className="delete-btn"
                  onClick={() => handleDeleteTodo(todo._id)}
                  aria-label={`Delete ${todo.title}`}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default App;
