import { useState, useEffect } from 'react';
import { getTodos, createTodo, deleteTodo, login, getBackendVersion } from './api';

// Set at build time by the Dockerfile; "dev" when running locally.
const FRONTEND_VERSION = import.meta.env.VITE_APP_VERSION || 'dev';

function VersionFooter() {
  const [backendVersion, setBackendVersion] = useState('...');

  useEffect(() => {
    getBackendVersion()
      .then(({ version }) => setBackendVersion(version))
      .catch(() => setBackendVersion('unknown'));
  }, []);

  return (
    <footer dir="ltr" style={{ marginTop: '2rem', fontSize: '0.8rem', color: '#888', textAlign: 'center' }}>
      frontend {FRONTEND_VERSION} · backend {backendVersion}
    </footer>
  );
}

function App() {
  const [todos, setTodos] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [title, setTitle] = useState('');
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [error, setError] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginFailed, setLoginFailed] = useState(false);

  useEffect(() => {
    if (!token) return;

    let active = true;
    getTodos(page)
      .then(({ todos: data, totalPages: pages }) => {
        if (!active) return;
        if (page > pages && pages > 0) {
          setPage(pages);
          return;
        }
        setTodos(data);
        setTotalPages(Math.max(pages, 1));
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
        if (err.status === 401) {
          localStorage.removeItem('token');
          setToken(null);
          setTodos([]);
        }
      });

    return () => {
      active = false;
    };
  }, [token, page]);

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!title) return;
    try {
      await createTodo(title);
      const result = await getTodos(page);
      setTotalPages(Math.max(result.totalPages, 1));
      if (result.totalPages > page) {
        setPage(result.totalPages);
      } else {
        setTodos(result.todos);
      }
      setTitle('');
      setError('');
    } catch (err) {
      setError(err.message);
      if (err.status === 401) {
        localStorage.removeItem('token');
        setToken(null);
        setTodos([]);
      }
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTodo(id);
      const result = await getTodos(page);
      setTotalPages(Math.max(result.totalPages, 1));
      if (page > result.totalPages && result.totalPages > 0) {
        setPage(result.totalPages);
      } else {
        setTodos(result.todos);
      }
      setError('');
    } catch (err) {
      setError(err.message);
      if (err.status === 401) {
        localStorage.removeItem('token');
        setToken(null);
        setTodos([]);
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setTodos([]);
    setError('');
    setLoginFailed(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { token: authToken } = await login(username, password);
      localStorage.setItem('token', authToken);
      setToken(authToken);
      setError('');
    } catch (err) {
      if (err.status === 401) {
        setLoginFailed(true);
      } else {
        setError(err.message);
      }
    }
  };

  if (!token) {
    if (loginFailed) {
      return (<>
      <h1>Login failed. Please try again.</h1>
      <a href="https://www.google.com/">Google</a>hh
      </>)
    }
    return (
      <div style={{ padding: '2rem', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto' }}>
        <h1>התחברות</h1>
        {error && <p role="alert">{error}</p>}
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="שם משתמש"
            autoComplete="username"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="סיסמה"
            autoComplete="current-password"
            required
          />
          <button type="submit">התחברות</button>
        </form>
        <VersionFooter />
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      <h1>✅✅ משימות CI/CD</h1>
      <h1>Ben was here</h1>
      <button onClick={handleLogout}>התנתקות</button>
      {error && <p role="alert">{error}</p>}
      <form onSubmit={handleAddTodo} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <input 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
          placeholder="משימה חדשה..." 
          style={{ flex: 1, padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} 
        />
        <button type="submit" style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>הוסף</button>
      </form>
      
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {todos.map(todo => (
          <li key={todo.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', borderBottom: '1px solid #eee' }}>
            <span>{todo.title}</span>
            <button onClick={() => handleDelete(todo.id)} style={{ color: 'white', backgroundColor: '#dc3545', border: 'none', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer' }}>
              מחק
            </button>
          </li>
        ))}
      </ul>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem' }}>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>הקודם</button>
        <span>עמוד {page} מתוך {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>הבא</button>
      </div>
      <VersionFooter />
    </div>
  );
}

export default App;