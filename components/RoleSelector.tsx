
import React from 'react';
import { Role } from '../types';

interface RoleSelectorProps {
  currentRole: Role;
  onRoleChange: (role: Role) => void;
}

const RoleSelector: React.FC<RoleSelectorProps> = ({ currentRole, onRoleChange }) => {
  const roles = [
    { value: Role.ADMIN, label: 'Admin', color: 'bg-indigo-600' },
    { value: Role.MANAGER, label: 'Manager', color: 'bg-emerald-600' },
    { value: Role.OPERATIVE, label: 'Operative', color: 'bg-slate-600' }
  ];

  return (
    <div className="flex p-1 bg-slate-100 rounded-xl">
      {roles.map(role => (
        <button
          key={role.value}
          onClick={() => onRoleChange(role.value)}
          className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
            currentRole === role.value 
            ? `${role.color} text-white shadow-md` 
            : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {role.label}
        </button>
      ))}
    </div>
  );
};

export default RoleSelector;
