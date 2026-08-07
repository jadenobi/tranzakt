import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { FiHome, FiLogIn, FiUserPlus, FiLogOut, FiSettings, FiUsers, FiBarChart2, FiFileText, FiUser } from 'react-icons/fi';

interface Command {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  action: () => void;
  group: string;
}

const CommandPalette: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuthStore();

  const commands: Command[] = [
    // Public commands
    {
      id: 'home',
      label: 'Home',
      description: 'Go to home page',
      icon: <FiHome size={16} />,
      action: () => {
        navigate('/');
        setOpen(false);
      },
      group: 'Navigation',
    },
    ...(isAuthenticated
      ? [
          {
            id: 'dashboard',
            label: 'Dashboard',
            description: 'View your dashboard',
            icon: <FiBarChart2 size={16} />,
            action: () => {
              navigate('/dashboard');
              setOpen(false);
            },
            group: 'Navigation',
          },
          {
            id: 'profile',
            label: 'Profile',
            description: 'View your profile',
            icon: <FiUser size={16} />,
            action: () => {
              navigate('/profile');
              setOpen(false);
            },
            group: 'Navigation',
          },
          {
            id: 'admin-dashboard',
            label: 'Admin Panel',
            description: 'Go to admin dashboard',
            icon: <FiSettings size={16} />,
            action: () => {
              navigate('/faithningmai');
              setOpen(false);
            },
            group: 'Admin',
          },
          {
            id: 'user-management',
            label: 'User Management',
            description: 'Manage users',
            icon: <FiUsers size={16} />,
            action: () => {
              navigate('/faithningmai/users');
              setOpen(false);
            },
            group: 'Admin',
          },
          {
            id: 'analytics',
            label: 'Analytics',
            description: 'View analytics',
            icon: <FiBarChart2 size={16} />,
            action: () => {
              navigate('/faithningmai/analytics');
              setOpen(false);
            },
            group: 'Admin',
          },
          {
            id: 'audit-logs',
            label: 'Audit Logs',
            description: 'View audit logs',
            icon: <FiFileText size={16} />,
            action: () => {
              navigate('/faithningmai/audit-logs');
              setOpen(false);
            },
            group: 'Admin',
          },
          {
            id: 'logout',
            label: 'Logout',
            description: 'Log out of your account',
            icon: <FiLogOut size={16} />,
            action: () => {
              logout();
              navigate('/login');
              setOpen(false);
            },
            group: 'Account',
          },
        ]
      : [
          {
            id: 'login',
            label: 'Login',
            description: 'Sign in to your account',
            icon: <FiLogIn size={16} />,
            action: () => {
              navigate('/login');
              setOpen(false);
            },
            group: 'Account',
          },
          {
            id: 'register',
            label: 'Register',
            description: 'Create a new account',
            icon: <FiUserPlus size={16} />,
            action: () => {
              navigate('/register');
              setOpen(false);
            },
            group: 'Account',
          },
        ]),
  ];

  const filteredCommands = commands.filter((cmd) =>
    cmd.label.toLowerCase().includes(search.toLowerCase()) ||
    cmd.description.toLowerCase().includes(search.toLowerCase())
  );

  // Group commands by category
  const groupedCommands = filteredCommands.reduce(
    (acc, cmd) => {
      if (!acc[cmd.group]) acc[cmd.group] = [];
      acc[cmd.group].push(cmd);
      return acc;
    },
    {} as Record<string, Command[]>
  );

  // Keyboard shortcut to open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(!open);
        setSearch('');
        setSelectedIndex(0);
      }
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20">
      <div
        className="absolute inset-0 bg-black opacity-50"
        onClick={() => setOpen(false)}
      />
      <div className="relative w-full max-w-md rounded-lg shadow-xl" style={{ background: '#1a2744', border: '1px solid #10b981' }}>
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: '#10b981' }}>
          <span style={{ color: '#10b981' }}>⌘K</span>
          <input
            type="text"
            placeholder="Type a command..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            className="flex-1 bg-transparent outline-none"
            style={{ color: '#f8fafc' }}
            autoFocus
          />
        </div>

        {/* Commands List */}
        <div className="max-h-96 overflow-y-auto p-2">
          {Object.entries(groupedCommands).map(([group, cmds]) => (
            <div key={group}>
              <div
                className="px-3 py-1.5 text-xs font-semibold uppercase"
                style={{ color: '#64748b' }}
              >
                {group}
              </div>
              {cmds.map((cmd) => (
                <button
                  key={cmd.id}
                  onClick={cmd.action}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition"
                  style={{
                    background:
                      filteredCommands.indexOf(cmd) === selectedIndex
                        ? 'rgba(16, 185, 129, 0.2)'
                        : 'transparent',
                    color: filteredCommands.indexOf(cmd) === selectedIndex ? '#10b981' : '#cbd5e1',
                  }}
                  onMouseEnter={() => setSelectedIndex(filteredCommands.indexOf(cmd))}
                >
                  <span>{cmd.icon}</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{cmd.label}</div>
                    <div className="text-xs" style={{ color: '#64748b' }}>
                      {cmd.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div
          className="border-t px-4 py-3 text-xs text-center"
          style={{ borderColor: '#10b981', color: '#64748b' }}
        >
          Press <kbd style={{ background: '#0a1e3f', padding: '2px 6px', borderRadius: '4px' }}>ESC</kbd> to close
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
