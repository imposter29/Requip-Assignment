import { Link, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import UsersPage from './pages/UsersPage';
import UserFormPage from './pages/UserFormPage';

function App() {
  return (
    <div className="min-h-full">
      <Toaster position="top-right" />

      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-600 text-sm font-bold text-white">
              UM
            </span>
            <span className="text-lg font-semibold text-gray-900">
              User Management System
            </span>
          </Link>
          <nav className="text-sm">
            <Link
              to="/"
              className="font-medium text-indigo-600 hover:text-indigo-800"
            >
              Users
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<UsersPage />} />
          <Route path="/users/new" element={<UserFormPage mode="create" />} />
          <Route
            path="/users/:id/edit"
            element={<UserFormPage mode="edit" />}
          />
          <Route
            path="*"
            element={
              <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-gray-500">
                Page not found.{' '}
                <Link to="/" className="text-indigo-600 hover:underline">
                  Go home
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
