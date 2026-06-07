
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [isEditing, setIsEditing] = useState(false);

  if (!user) {
    return <div>Loading profile...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-slate-dark dark:text-brand-white">My Profile</h1>
      
      <Card>
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="relative">
            <img src={user.avatar} alt="User Avatar" className="w-32 h-32 rounded-full object-cover border-4 border-emerald-green" />
            <button className="absolute bottom-0 right-0 bg-emerald-green text-white p-2 rounded-full hover:bg-emerald-green/90 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H3a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h9z"/><path d="m16 16-4-4 4-4"/><path d="m12 12-4-4 4-4"/></svg>
            </button>
          </div>
          <div className="flex-1 w-full">
            {isEditing ? (
              <Input 
                id="name"
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            ) : (
              <h2 className="text-3xl font-bold text-slate-dark dark:text-brand-white">{name}</h2>
            )}
            <p className="text-slate-dark dark:text-slate-light mt-1">{user.email}</p>
            <p className="text-sm text-slate-dark dark:text-slate-light mt-2">Member since: {user.joinDate}</p>
            <div className="mt-4">
              {isEditing ? (
                 <div className="flex gap-2">
                    <Button onClick={() => setIsEditing(false)}>Save</Button>
                    <Button variant="secondary" onClick={() => { setIsEditing(false); setName(user.name); }}>Cancel</Button>
                 </div>
              ) : (
                <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
              )}
            </div>
          </div>
        </div>
      </Card>
      
      <Card title="Activity Summary">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            <div>
                <p className="text-3xl font-bold text-emerald-green">42</p>
                <p className="text-slate-dark dark:text-slate-light">Total Chats</p>
            </div>
             <div>
                <p className="text-3xl font-bold text-emerald-green">15</p>
                <p className="text-slate-dark dark:text-slate-light">Saved Insights</p>
            </div>
             <div>
                <p className="text-3xl font-bold text-emerald-green">8</p>
                <p className="text-slate-dark dark:text-slate-light">Watchlisted Stocks</p>
            </div>
        </div>
      </Card>
    </div>
  );
};

export default Profile;
   