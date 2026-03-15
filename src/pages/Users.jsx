import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Search, Edit2, ShieldAlert, CheckCircle, Clock } from 'lucide-react';

export default function Users() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching users:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const statusColors = {
    active: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
    suspended: 'bg-destructive/10 text-destructive',
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300'
  };

  const StatusIcon = ({ status }) => {
    switch (status) {
      case 'active': return <CheckCircle size={14} className="text-green-600" />;
      case 'suspended': return <ShieldAlert size={14} className="text-destructive" />;
      case 'pending': return <Clock size={14} className="text-yellow-600" />;
      default: return null;
    }
  };

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.connectionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.phone?.includes(searchTerm)
  );

  return (
    <div className="bg-card shadow-sm rounded-xl border border-border overflow-hidden min-h-[500px] flex flex-col">
      {/* Header */}
      <div className="px-6 py-5 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Manage Users</h3>
          <p className="text-sm text-muted-foreground mt-1">View and manage customer accounts and cylinder quotas.</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input 
              type="text" 
              placeholder="Search by name, ID, or phone..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-input rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary bg-background text-foreground placeholder:text-muted-foreground transition-all"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto">
        {loading ? (
          <div className="flex justify-center items-center h-64 text-muted-foreground">Loading users...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex justify-center items-center h-64 text-muted-foreground">No users found.</div>
        ) : (
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-muted/50 border-b border-border text-muted-foreground text-xs uppercase font-medium tracking-wider">
              <tr>
                <th className="px-6 py-4">Customer Info</th>
                <th className="px-6 py-4">Connection ID</th>
                <th className="px-6 py-4">Cylinders (Rem/Allotted)</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg mr-3 shrink-0">
                        {user.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <div className="font-medium text-foreground">{user.name || 'Unknown User'}</div>
                        <div className="text-muted-foreground text-xs">{user.phone || 'No phone'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground font-medium">
                    {user.connectionId || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-muted rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-primary h-full rounded-full" 
                          style={{ width: `${Math.min(100, Math.max(0, ((user.cylindersRemaining || 0) / (user.cylindersAllotted || 12)) * 100))}%` }}
                        ></div>
                      </div>
                      <span className="font-medium text-foreground">{user.cylindersRemaining || 0} / {user.cylindersAllotted || 12}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusColors[user.accountStatus] || statusColors.pending}`}>
                      <StatusIcon status={user.accountStatus} />
                      {user.accountStatus || 'pending'}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => navigate(`/users/${user.id}`)}
                      className="text-muted-foreground hover:text-primary transition-colors p-1.5 rounded-md hover:bg-primary/10"
                    >
                      <Edit2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
