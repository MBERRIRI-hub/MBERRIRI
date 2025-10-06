import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

// ⚙️ Configure Supabase (replace with your project values)
const supabaseUrl = 'https://YOUR_SUPABASE_URL.supabase.co';
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function EmployeePortal() {
  const [user, setUser] = useState(null);
  const [apps, setApps] = useState([]);
  const [search, setSearch] = useState('');
  const [newApp, setNewApp] = useState({ name: '', url: '', category: '' });

  // 🧑‍💻 Auth via Google (Supabase Auth)
  useEffect(() => {
    const session = supabase.auth.getSession().then(({ data }) => {
      setUser(data?.session?.user || null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // 🔗 Load apps from Supabase
  useEffect(() => {
    const fetchApps = async () => {
      const { data, error } = await supabase.from('apps').select('*');
      if (!error) setApps(data);
    };
    fetchApps();
  }, []);

  const filteredApps = apps.filter(app =>
    app.name.toLowerCase().includes(search.toLowerCase()) ||
    app.category.toLowerCase().includes(search.toLowerCase())
  );

  const addApp = async () => {
    if (!newApp.name || !newApp.url) return;
    const { data, error } = await supabase.from('apps').insert([newApp]).select();
    if (!error && data) setApps([...apps, ...data]);
    setNewApp({ name: '', url: '', category: '' });
  };

  const signIn = async () => {
    await supabase.auth.signInWithOAuth({ provider: 'google' });
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  if (!user)
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
        <h1 className="text-3xl font-semibold mb-4">Employee Portal</h1>
        <Button onClick={signIn}>Sign in with Google</Button>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Welcome, {user.email}</h1>
        <Button variant="outline" onClick={signOut}>Sign Out</Button>
      </div>

      <div className="mb-6 flex gap-2">
        <Input
          placeholder="Search apps..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredApps.map((app) => (
          <Card key={app.id} className="hover:shadow-md transition">
            <CardContent className="p-4">
              <h2 className="text-lg font-semibold mb-2">{app.name}</h2>
              <p className="text-sm text-gray-500 mb-3">{app.category}</p>
              <a href={app.url} target="_blank" rel="noreferrer">
                <Button className="w-full">Open</Button>
              </a>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 border-t pt-4">
        <h2 className="text-lg font-semibold mb-2">Add New App</h2>
        <div className="flex gap-2 flex-wrap">
          <Input
            placeholder="Name"
            value={newApp.name}
            onChange={(e) => setNewApp({ ...newApp, name: e.target.value })}
          />
          <Input
            placeholder="URL"
            value={newApp.url}
            onChange={(e) => setNewApp({ ...newApp, url: e.target.value })}
          />
          <Input
            placeholder="Category"
            value={newApp.category}
            onChange={(e) => setNewApp({ ...newApp, category: e.target.value })}
          />
          <Button onClick={addApp}>Add</Button>
        </div>
      </div>
    </div>
  );
}
