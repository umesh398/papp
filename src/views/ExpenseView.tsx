import React, { useState } from 'react';
import { Quote, Plus, Trash2, DollarSign, PieChart, Receipt, Calendar, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, Bill, BillItem } from '../types';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

interface ExpenseViewProps {
  state: AppState;
  updateState: (updater: (prev: AppState) => AppState) => void;
}

export default function ExpenseView({ state, updateState }: ExpenseViewProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [billName, setBillName] = useState('');
  const [currentItems, setCurrentItems] = useState<Omit<BillItem, 'id'>[]>([]);
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');

  const addItemToBill = () => {
    if (!itemName || !itemPrice) return;
    setCurrentItems([...currentItems, { name: itemName, price: parseFloat(itemPrice) }]);
    setItemName('');
    setItemPrice('');
  };

  const saveBill = () => {
    if (currentItems.length === 0) return;
    const total = currentItems.reduce((acc, item) => acc + item.price, 0);
    const newBill: Bill = {
      id: Math.random().toString(36).substr(2, 9),
      name: billName || `Bill ${format(new Date(), 'MMM d')}`,
      date: Date.now(),
      items: currentItems.map(item => ({ ...item, id: Math.random().toString(36).substr(2, 9) })),
      total
    };

    updateState(prev => ({
      ...prev,
      bills: [newBill, ...prev.bills]
    }));

    setIsAdding(false);
    setBillName('');
    setCurrentItems([]);
  };

  const deleteBill = (id: string) => {
    updateState(prev => ({
      ...prev,
      bills: prev.bills.filter(b => b.id !== id)
    }));
  };

  const currentMonthBills = state.bills.filter(b => 
    new Date(b.date).getMonth() === new Date().getMonth() &&
    new Date(b.date).getFullYear() === new Date().getFullYear()
  );

  const monthTotal = currentMonthBills.reduce((acc, b) => acc + b.total, 0);

  return (
    <div className="space-y-6">
      {/* Monthly Summary Card */}
      <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5 transform translate-x-4 -translate-y-4">
          <DollarSign size={120} strokeWidth={1} className="text-indigo-600" />
        </div>
        
        <div className="relative z-10 flex justify-between items-end">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Monthly Allocation</p>
            <div className="flex items-baseline gap-1">
              <span className="text-sm font-bold text-slate-400">$</span>
              <span className="text-4xl font-bold tracking-tighter text-slate-900">{monthTotal.toLocaleString()}</span>
            </div>
            <p className="text-[10px] text-indigo-600 bg-indigo-50 w-fit px-2 py-1 rounded-md font-bold uppercase mt-2 tracking-wider">{format(new Date(), 'MMMM yyyy')}</p>
          </div>
          <div className="text-right">
             <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
               <Receipt size={24} />
             </div>
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <button 
          onClick={() => setIsAdding(true)}
          className="flex-1 bg-indigo-600 text-white rounded-2xl py-4 px-6 flex items-center justify-center gap-2 font-bold shadow-lg shadow-indigo-100 transition-transform active:scale-95"
        >
          <Plus size={20} />
          Record New Bill
        </button>
      </div>

      {/* Bill List */}
      <div className="space-y-4">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-2">Expense Log Registry</h3>
        {state.bills.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
            <p className="text-xs font-semibold text-slate-400">Database empty.</p>
          </div>
        ) : (
          state.bills.map(bill => (
            <div key={bill.id} className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm hover:shadow-md transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-indigo-600 transition-colors">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{bill.name}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{format(new Date(bill.date), 'MMM d, yyyy')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-slate-900 font-mono tracking-tighter">${bill.total.toFixed(2)}</span>
                  <button onClick={() => deleteBill(bill.id)} className="p-2 text-slate-200 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="space-y-2 pt-4 border-t border-slate-50">
                {bill.items.map(item => (
                  <div key={item.id} className="flex justify-between text-[11px] font-medium text-slate-500">
                    <span className="flex items-center gap-2">
                       <div className="w-1 h-1 rounded-full bg-slate-200" />
                       {item.name}
                    </span>
                    <span className="font-mono text-slate-400">${item.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Bill Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-end bg-slate-900/40 backdrop-blur-sm p-4">
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white rounded-[3rem] w-full max-w-md p-8 flex flex-col gap-6 shadow-2xl"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold tracking-tight text-slate-900">New Transaction</h2>
                <button onClick={() => setIsAdding(false)} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-slate-900 transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-5">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase ml-2 tracking-widest">Description</p>
                  <input
                    type="text"
                    placeholder="e.g. Monthly Subscriptions"
                    value={billName}
                    onChange={(e) => setBillName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-bold placeholder:font-normal"
                  />
                </div>

                <div className="bg-slate-50 rounded-[2.5rem] p-6 space-y-4 border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Bill breakdown</p>
                  
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Item"
                      value={itemName}
                      onChange={(e) => setItemName(e.target.value)}
                      className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
                    />
                    <input
                      type="number"
                      placeholder="$"
                      value={itemPrice}
                      onChange={(e) => setItemPrice(e.target.value)}
                      className="w-20 bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs outline-none font-mono focus:ring-2 focus:ring-indigo-600 transition-all"
                    />
                    <button 
                      onClick={addItemToBill}
                      className="p-3 bg-indigo-600 text-white rounded-xl active:scale-95 transition-transform shadow-lg shadow-indigo-100"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <div className="max-h-40 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                    {currentItems.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-[11px] p-3 bg-white rounded-xl border border-slate-100 animate-in fade-in slide-in-from-bottom-2">
                        <span className="font-bold text-slate-700">{item.name}</span>
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-slate-900">${item.price.toFixed(2)}</span>
                          <button onClick={() => setCurrentItems(currentItems.filter((_, i) => i !== idx))}>
                            <Trash2 size={12} className="text-slate-200 hover:text-red-500 transition-colors" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Sum</span>
                    <span className="text-2xl font-bold font-mono tracking-tighter text-slate-900">
                      ${currentItems.reduce((acc, i) => acc + i.price, 0).toFixed(2)}
                    </span>
                  </div>
                </div>

                <button 
                  onClick={saveBill}
                  className="w-full bg-indigo-600 text-white rounded-2xl py-4 font-bold shadow-xl shadow-indigo-100 active:scale-95 transition-all text-sm uppercase tracking-widest"
                >
                  Finalize Record
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
