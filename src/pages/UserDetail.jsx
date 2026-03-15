import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  ArrowLeft, 
  Save, 
  User, 
  Phone, 
  Hash, 
  Cylinder, 
  ShieldCheck, 
  AlertCircle,
  Loader2,
  CheckCircle,
  Clock,
  ShieldAlert,
  MapIcon
} from 'lucide-react';

export default function UserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    connectionId: '',
    cylindersAllotted: 12,
    cylindersRemaining: 0,
    accountStatus: 'pending'
  });
  console.log("formData", formData)

  useEffect(() => {
    async function fetchUser() {
      try {
        const docRef = doc(db, 'users', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUser({ id: docSnap.id, ...data });
          setFormData({
            name: data.name || '',
            phone: data.phone || '',
            address: data.address || '',
            connectionId: data.consumerNumber || '',
            cylindersAllotted: data.cylindersAllotted || 12,
            cylindersRemaining: data.cylindersRemaining || 0,
            accountStatus: data.accountStatus || 'pending'
          });
        } else {
          setError('User not found');
        }
      } catch (err) {
        console.error('Error fetching user:', err);
        setError('Failed to load user details');
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('cylinders') ? parseInt(value) || 0 : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const docRef = doc(db, 'users', id);
      await updateDoc(docRef, formData);
      setSuccess('User updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error updating user:', err);
      setError('Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-primary mb-4" size={48} />
        <p className="text-muted-foreground">Loading user details...</p>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-8 text-center">
        <AlertCircle className="mx-auto text-destructive mb-4" size={48} />
        <h3 className="text-xl font-bold text-destructive mb-2">Error</h3>
        <p className="text-muted-foreground mb-6">{error}</p>
        <button 
          onClick={() => navigate('/users')}
          className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors"
        >
          Back to Users
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Breadcrumb/Back */}
      <button 
        onClick={() => navigate('/users')}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors group"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        <span>Back to User Management</span>
      </button>

      <div className="bg-card shadow-lg rounded-2xl border border-border overflow-hidden">
        {/* Header Section */}
        <div className="bg-primary/5 px-8 py-10 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="h-20 w-20 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-3xl shadow-lg ring-4 ring-primary/10">
              {formData.name?.charAt(0) || 'U'}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">{formData.name || 'User Details'}</h2>
              <div className="flex items-center gap-2 mt-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                  formData.accountStatus === 'active' ? 'bg-green-100 text-green-800' :
                  formData.accountStatus === 'suspended' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {formData.accountStatus === 'active' && <CheckCircle size={14} />}
                  {formData.accountStatus === 'suspended' && <ShieldAlert size={14} />}
                  {formData.accountStatus === 'pending' && <Clock size={14} />}
                  {formData.accountStatus}
                </span>
                <span className="text-muted-foreground text-sm flex items-center gap-1">
                   • Connection ID: <span className="font-mono text-foreground font-medium">{formData.consumerNumber || 'N/A'}</span>
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex gap-3">
            {success && (
              <div className="flex items-center gap-2 text-green-600 font-medium animate-in fade-in slide-in-from-right-4">
                <CheckCircle size={20} />
                <span>Saved!</span>
              </div>
            )}
            <button 
              form="user-form"
              type="submit"
              disabled={saving}
              className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 disabled:opacity-50 transition-all shadow-md active:scale-95"
            >
              {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              Update Profile
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-8">
          {error && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl flex items-center gap-3">
              <AlertCircle size={20} />
              <p className="font-medium">{error}</p>
            </div>
          )}

          <form id="user-form" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div className="space-y-6">
              <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest border-b border-border pb-2 mb-4">Account Information</h3>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Hash size={16} className="text-primary" />
                  Connection ID
                </label>
                <input
                  type="text"
                  name="connectionId"
                  value={formData.connectionId}
                  onChange={handleChange}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-mono font-medium"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <User size={16} className="text-primary" />
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Phone size={16} className="text-primary" />
                  Phone Number
                </label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                  required
                />
              </div>


              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <MapIcon size={16} className="text-primary" />
                  Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                  required
                />
              </div>

              

              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <ShieldCheck size={16} className="text-primary" />
                  Account Status
                </label>
                <select
                  name="accountStatus"
                  value={formData.accountStatus}
                  onChange={handleChange}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium appearance-none"
                >
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest border-b border-border pb-2 mb-4">Cylinder Quota</h3>
              
              <div className="bg-muted/30 rounded-2xl p-6 border border-border">
                <div className="flex justify-between items-end mb-4">
                  <div>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Current Usage</p>
                    <p className="text-3xl font-black text-foreground">
                      {formData.cylindersRemaining} 
                      <span className="text-base font-medium text-muted-foreground ml-1">/ {formData.cylindersAllotted}</span>
                    </p>
                  </div>
                  <Cylinder className="text-primary opacity-20" size={48} />
                </div>
                
                <div className="w-full bg-background rounded-full h-3 border border-border overflow-hidden mb-6">
                  <div 
                    className="bg-primary h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (formData.cylindersRemaining / (formData.cylindersAllotted || 1)) * 100)}%` }}
                  ></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Allotted</label>
                    <input
                      type="number"
                      name="cylindersAllotted"
                      value={formData.cylindersAllotted}
                      onChange={handleChange}
                      className="w-full bg-background border border-input rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Remaining</label>
                    <input
                      type="number"
                      name="cylindersRemaining"
                      value={formData.cylindersRemaining}
                      onChange={handleChange}
                      className="w-full bg-background border border-input rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10">
                <h4 className="flex items-center gap-2 text-sm font-bold text-primary mb-3">
                  <AlertCircle size={16} />
                  Quick Actions
                </h4>
                <div className="flex flex-wrap gap-2">
                  <button 
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, cylindersRemaining: prev.cylindersAllotted }))}
                    className="bg-background border border-border text-xs font-bold px-4 py-2 rounded-lg hover:border-primary hover:text-primary transition-colors"
                  >
                    Reset Quota
                  </button>
                  <button 
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, accountStatus: 'suspended' }))}
                    className="bg-background border border-border text-xs font-bold px-4 py-2 rounded-lg hover:border-destructive hover:text-destructive transition-colors text-destructive"
                  >
                    Suspend User
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
