import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, updateDoc, doc, addDoc, deleteDoc, serverTimestamp, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Package, Plus, Save, AlertCircle, Edit3, Truck, Calendar, Hash, User, History, Trash2, X } from 'lucide-react';
import { format } from 'date-fns';

export default function Inventory() {
  const [stock, setStock] = useState([]);
  const [deliveryLogs, setDeliveryLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddingDelivery, setIsAddingDelivery] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState(false);
  
  const [newItem, setNewItem] = useState({ name: '', quantity: 0, price: '' });
  const [editingItem, setEditingItem] = useState(null);
  const [newDelivery, setNewDelivery] = useState({
    itemId: '',
    tenderNumber: '',
    quantity: '',
    driverName: '',
    deliveryDate: format(new Date(), 'yyyy-MM-dd')
  });
  

  useEffect(() => {
    // Sync Stock
    const stockQuery = query(collection(db, 'inventory'));
    const unsubscribeStock = onSnapshot(stockQuery, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setStock(items);
      setLoading(false);
    });

    // Sync Delivery Logs
    const logQuery = query(collection(db, 'delivery-logs'), orderBy('createdAt', 'desc'), limit(50));
    const unsubscribeLogs = onSnapshot(logQuery, (snapshot) => {
      const logs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setDeliveryLogs(logs);
    });

    return () => {
      unsubscribeStock();
      unsubscribeLogs();
    };
  }, []);

  const handleAddDelivery = async (e) => {
    e.preventDefault();
    try {
      const selectedItem = stock.find(s => s.id === newDelivery.itemId);
      if (!selectedItem) return;

      const qty = parseInt(newDelivery.quantity);
      
      // 1. Record the delivery log
      await addDoc(collection(db, 'delivery-logs'), {
        ...newDelivery,
        itemName: selectedItem.name,
        quantity: qty,
        createdAt: serverTimestamp()
      });

      // 2. Update the main stock level
      const stockRef = doc(db, 'inventory', newDelivery.itemId);
      await updateDoc(stockRef, {
        quantity: (selectedItem.quantity || 0) + qty,
        updatedAt: serverTimestamp()
      });

      setNewDelivery({
        itemId: '',
        tenderNumber: '',
        quantity: '',
        driverName: '',
        deliveryDate: format(new Date(), 'yyyy-MM-dd')
      });
      setIsAddingDelivery(false);
    } catch (error) {
      console.error("Error adding delivery:", error);
    }
  };

  const handleAddNewItem = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        const itemRef = doc(db, 'inventory', editingItem.id);
        await updateDoc(itemRef, {
          name: newItem.name,
          price: parseFloat(newItem.price),
          updatedAt: serverTimestamp()
        });
        setEditingItem(null);
      } else {
        await addDoc(collection(db, 'inventory'), {
          name: newItem.name,
          quantity: parseInt(newItem.quantity),
          price: parseFloat(newItem.price),
          createdAt: serverTimestamp()
        });
      }
      setNewItem({ name: '', quantity: 0, price: '' });
      setIsAddingItem(false);
    } catch (error) {
      console.error("Error saving stock item:", error);
    }
  };

  const handleDeleteItem = async (id) => {
    if (window.confirm('Are you sure you want to delete this cylinder type? This action cannot be undone.')) {
      try {
        await deleteDoc(doc(db, 'inventory', id));
      } catch (error) {
        console.error("Error deleting stock item:", error);
      }
    }
  };

  const startEditing = (item) => {
    setEditingItem(item);
    setNewItem({ name: item.name, quantity: item.quantity, price: item.price });
    setIsAddingItem(true);
    setIsAddingDelivery(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Inventory & Logistics</h1>
          <p className="text-muted-foreground mt-1 text-lg">Manage cylinder stock and track incoming shipments.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => { setIsAddingDelivery(!isAddingDelivery); setIsAddingItem(false); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all shadow-sm ${isAddingDelivery ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground hover:opacity-90'}`}
          >
            <Truck size={20} />
            {isAddingDelivery ? 'Cancel' : 'Record Delivery'}
          </button>
          <button 
            onClick={() => { 
              setIsAddingItem(!isAddingItem); 
              setIsAddingDelivery(false); 
              if (isAddingItem) {
                setEditingItem(null);
                setNewItem({ name: '', quantity: 0, price: '' });
              }
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all shadow-sm ${isAddingItem ? 'bg-muted text-muted-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}
          >
            <Plus size={20} />
            {isAddingItem ? 'Cancel' : 'New Item Type'}
          </button>
        </div>
      </div>

      {/* Forms Section */}
      <div className="space-y-6">
        {isAddingDelivery && (
          <div className="bg-card p-8 rounded-2xl border border-border shadow-md animate-in slide-in-from-top-4 duration-300">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Truck className="text-primary" /> Delivery Entry Form
            </h2>
            <form onSubmit={handleAddDelivery} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold mb-2 flex items-center gap-1.5"><Package size={14}/> Cylinder Type</label>
                <select 
                  required
                  value={newDelivery.itemId}
                  onChange={(e) => setNewDelivery({...newDelivery, itemId: e.target.value})}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 focus:ring-2 focus:ring-ring outline-none transition-all"
                >
                  <option value="">Select cylinder...</option>
                  {stock.map(s => <option key={s.id} value={s.id}>{s.name} (Cur: {s.quantity})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 flex items-center gap-1.5"><Hash size={14}/> Tender Number</label>
                <input 
                  type="text" required placeholder="T-9821-XX"
                  value={newDelivery.tenderNumber}
                  onChange={(e) => setNewDelivery({...newDelivery, tenderNumber: e.target.value})}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 focus:ring-2 focus:ring-ring outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 flex items-center gap-1.5"><Package size={14}/> Quantity Delivered</label>
                <input 
                  type="number" required placeholder="Number of units"
                  value={newDelivery.quantity}
                  onChange={(e) => setNewDelivery({...newDelivery, quantity: e.target.value})}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 focus:ring-2 focus:ring-ring outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 flex items-center gap-1.5"><User size={14}/> Driver Name</label>
                <input 
                  type="text" required placeholder="Enter driver name"
                  value={newDelivery.driverName}
                  onChange={(e) => setNewDelivery({...newDelivery, driverName: e.target.value})}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 focus:ring-2 focus:ring-ring outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 flex items-center gap-1.5"><Calendar size={14}/> Delivery Date</label>
                <input 
                  type="date" required
                  value={newDelivery.deliveryDate}
                  onChange={(e) => setNewDelivery({...newDelivery, deliveryDate: e.target.value})}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 focus:ring-2 focus:ring-ring outline-none"
                />
              </div>
              <div className="flex items-end">
                <button type="submit" className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-bold shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2">
                  <Save size={20} /> Save Delivery Record
                </button>
              </div>
            </form>
          </div>
        )}

        {isAddingItem && (
          <div className="bg-card p-8 rounded-2xl border border-border shadow-md animate-in slide-in-from-top-4 duration-300">
             <div className="flex justify-between items-center mb-6">
               <h2 className="text-xl font-bold flex items-center gap-2">
                {editingItem ? <Edit3 className="text-secondary" /> : <Plus className="text-secondary" />} 
                {editingItem ? 'Edit Cylinder Configuration' : 'New Cylinder Configuration'}
              </h2>
              {editingItem && (
                <button 
                  onClick={() => {
                    setEditingItem(null);
                    setNewItem({ name: '', quantity: 0, price: '' });
                    setIsAddingItem(false);
                  }}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X size={20} />
                </button>
              )}
             </div>
            <form onSubmit={handleAddNewItem} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold mb-2 text-muted-foreground">Name</label>
                <input 
                  type="text" required placeholder="e.g. 19kg Commercial"
                  value={newItem.name}
                  onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                  className="w-full bg-background border border-input rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-ring outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-muted-foreground">Price (₹)</label>
                <input 
                  type="number" step="0.01" required
                  value={newItem.price}
                  onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                  className="w-full bg-background border border-input rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-ring outline-none"
                />
              </div>
              {!editingItem && (
                <div>
                  <label className="block text-sm font-semibold mb-2 text-muted-foreground">Initial Quantity</label>
                  <input 
                    type="number" required
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({...newItem, quantity: e.target.value})}
                    className="w-full bg-background border border-input rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-ring outline-none"
                  />
                </div>
              )}
              <div className={`flex items-end ${editingItem ? 'md:col-span-1' : 'md:col-span-3 lg:col-span-1'}`}>
                <button type="submit" className="w-full bg-secondary text-secondary-foreground py-2.5 rounded-lg font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2">
                  <Save size={18} /> {editingItem ? 'Update Configuration' : 'Add Cylinder Type'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Main Stock Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          Array(4).fill(0).map((_, i) => <div key={i} className="h-48 bg-card animate-pulse rounded-2xl border border-border" />)
        ) : (
          stock.map(item => (
            <div key={item.id} className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col relative overflow-hidden">
               {item.quantity < 10 && (
                <div className="absolute top-0 right-0 p-2">
                  <span className="flex h-3 w-3 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-destructive"></span>
                  </span>
                </div>
              )}
              
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-primary/10 rounded-2xl text-primary group-hover:scale-110 transition-transform">
                  <Package size={28} />
                </div>
                <div className="flex flex-col items-end">
                  <div className="flex gap-1 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => startEditing(item)}
                      className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-colors"
                      title="Edit Item"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button 
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-destructive transition-colors"
                      title="Delete Item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-foreground">₹{item.price}</span>
                    <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mt-1">Price/Unit</p>
                  </div>
                </div>
              </div>
              
              <h3 className="text-xl font-black mb-1 text-foreground leading-tight">{item.name}</h3>
              <p className="text-xs text-muted-foreground mb-6 font-medium">Available Quantity</p>
              
              <div className="mt-auto">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-2xl font-black ${item.quantity < 10 ? 'text-destructive' : 'text-primary'}`}>
                      {item.quantity}
                    </span>
                    {item.quantity < 10 && <AlertCircle size={18} className="text-destructive animate-pulse" />}
                    <span className="text-sm font-bold opacity-70 text-muted-foreground">({item.name})</span>
                  </div>
                  <span className="text-[10px] font-bold text-muted-foreground bg-muted px-2 py-1 rounded-md uppercase tracking-tighter">Units in Hub</span>
                </div>
                <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${item.quantity < 10 ? 'bg-destructive' : 'bg-primary'}`}
                    style={{ width: `${Math.min(100, (item.quantity / 200) * 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delivery Logs Table */}
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-border bg-muted/30 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2"><History className="text-primary" /> Delivery History Log</h2>
            <p className="text-xs text-muted-foreground mt-1">Recent incoming shipments recorded by admin.</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-[11px] uppercase tracking-widest font-black text-muted-foreground border-b border-border bg-muted/10">
              <tr>
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4">Tender No.</th>
                <th className="px-8 py-4">Quantity & Type</th>
                <th className="px-8 py-4">Driver</th>
                <th className="px-8 py-4 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50 text-sm">
              {deliveryLogs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-8 py-10 text-center text-muted-foreground italic">No delivery history recorded yet.</td>
                </tr>
              ) : (
                deliveryLogs.map(log => (
                  <tr key={log.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-8 py-4">
                      <span className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-tight flex items-center w-fit gap-1">
                        <Package size={10} /> Received
                      </span>
                    </td>
                    <td className="px-8 py-4 font-black font-mono text-primary text-xs">{log.tenderNumber || 'N/A'}</td>
                    <td className="px-8 py-4">
                      <div className="flex flex-col">
                        <span className="font-black text-foreground text-lg">+{log.quantity}</span>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase">{log.itemName}</span>
                      </div>
                    </td>
                    <td className="px-8 py-4 font-medium text-muted-foreground flex items-center gap-2">
                      <User size={14} /> {log.driverName}
                    </td>
                    <td className="px-8 py-4 text-right font-medium text-muted-foreground">
                      {log.deliveryDate ? format(new Date(log.deliveryDate), 'MMM dd, yyyy') : 'N/A'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
