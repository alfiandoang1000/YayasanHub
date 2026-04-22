import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  onSnapshot, 
  addDoc, 
  serverTimestamp,
  getDocs,
  where
} from 'firebase/firestore';
import { db, auth, ensureAuthenticated } from './lib/firebase';
import { 
  MessageCircle, 
  Files, 
  LogOut, 
  Send, 
  Plus, 
  Image as ImageIcon, 
  FileText,
  Share2,
  Lock,
  User as UserIcon,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';

// --- Types ---
interface Staff {
  id: string;
  name: string;
  pin: string;
  role: 'admin' | 'staff';
}

interface Message {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  type: 'text' | 'image' | 'file';
  createdAt: any;
}

interface VaultFile {
  id: string;
  name: string;
  url: string;
  type: string;
  uploadedBy: string;
  uploaderName: string;
  createdAt: any;
}

// --- Components ---

const PIN_LENGTH = 4;

function Login({ onLogin }: { onLogin: (user: Staff) => void }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAuthDisabled, setIsAuthDisabled] = useState(false);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== PIN_LENGTH) return;

    setLoading(true);
    setError('');

    try {
      await ensureAuthenticated();
      const q = query(collection(db, 'staff'), where('pin', '==', pin));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setError('PIN salah. Silakan coba lagi.');
        setPin('');
      } else {
        const staffDoc = querySnapshot.docs[0];
        onLogin({ id: staffDoc.id, ...staffDoc.data() } as Staff);
      }
    } catch (err: any) {
      if (err.code === 'auth/admin-restricted-operation') {
        setIsAuthDisabled(true);
      } else {
        setError('Terjadi kesalahan koneksi database.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (isAuthDisabled) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4 text-center">
        <div className="bg-white p-10 rounded-[2.5rem] border-2 border-amber-200 shadow-2xl max-w-md">
          <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6 text-amber-600">
            <Lock size={40} />
          </div>
          <h2 className="text-2xl font-black mb-4">Aktivasi Diperlukan</h2>
          <p className="text-slate-600 mb-8 leading-relaxed">
            Firebase Auth "Anonymous" belum aktif. Agar sistem PIN bisa bekerja, Anda perlu mengaktifkannya sekali di Firebase Console.
          </p>
          <div className="space-y-3">
            <a 
              href="https://console.firebase.google.com/project/gen-lang-client-0125562318/authentication/providers" 
              target="_blank" 
              className="block w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100"
            >
              BUKA SETTING FIREBASE
            </a>
            <button 
              onClick={() => window.location.reload()}
              className="block w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold text-xs uppercase tracking-widest"
            >
              SAYA SUDAH AKTIFKAN (REFRESH)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4 font-sans">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-2xl w-full max-w-sm text-center"
      >
        <div className="mx-auto w-20 h-20 bg-indigo-50 border border-indigo-100 rounded-3xl flex items-center justify-center mb-8 text-indigo-600 shadow-inner">
          <Lock size={40} className="drop-shadow-sm" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2 tracking-tight text-center">YayasanHub</h1>
        <p className="text-slate-400 font-medium mb-10 text-center">Keamanan Akses Internal</p>
        
        <form onSubmit={handlePinSubmit}>
          <div className="flex justify-center gap-3 mb-10">
            {[...Array(PIN_LENGTH)].map((_, i) => (
              <div 
                key={i}
                className={`w-14 h-20 border-2 rounded-2xl flex items-center justify-center text-3xl font-bold transition-all duration-300 ${
                  pin.length > i 
                    ? 'border-indigo-500 bg-indigo-50/50 scale-105 shadow-lg shadow-indigo-100 text-indigo-600' 
                    : 'border-slate-100 bg-slate-50 opacity-50'
                }`}
              >
                {pin.length > i ? '•' : ''}
              </div>
            ))}
          </div>
          
          <input 
            type="tel"
            maxLength={PIN_LENGTH}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            autoFocus
            className="sr-only"
          />

          {error && <p className="text-red-500 text-sm mb-6 font-medium bg-red-50 py-2 rounded-lg">{error}</p>}

          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, 'OK'].map((val) => (
              <button
                key={val}
                type={val === 'OK' ? 'submit' : 'button'}
                onClick={() => {
                  if (typeof val === 'number') {
                    if (pin.length < PIN_LENGTH) setPin(p => p + val);
                  } else if (val === 'C') {
                    setPin('');
                  }
                }}
                disabled={loading}
                className={`h-16 rounded-2xl font-bold text-xl transition-all active:scale-95 ${
                  val === 'OK' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700' 
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/50'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function ChatRoom({ user, onBackToWA }: { user: Staff, onBackToWA: (msg: string) => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(50));
    return onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message)).reverse();
      setMessages(msgs);
    });
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const text = inputText;
    setInputText('');

    await addDoc(collection(db, 'messages'), {
      text,
      senderId: auth.currentUser?.uid,
      senderName: user.name,
      type: 'text',
      createdAt: serverTimestamp()
    });
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="p-4 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center backdrop-blur-md">
        <div className="flex items-center space-x-3">
          <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
          <span className="text-sm font-bold tracking-tight">Grup Koordinasi Yayasan</span>
        </div>
        <button 
          onClick={() => window.open('https://wa.me/', '_blank')}
          className="text-[11px] bg-indigo-50 text-indigo-600 px-4 py-2 rounded-full font-bold hover:bg-indigo-100 transition-colors"
        >
          SYNC TO WHATSAPP
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.senderId === auth.currentUser?.uid ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-3 max-w-[75%] ${msg.senderId === auth.currentUser?.uid ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 shadow-sm ${
                msg.senderId === auth.currentUser?.uid ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-600'
              }`}>
                {msg.senderName.substring(0, 1).toUpperCase()}
              </div>
              <div className={`group relative p-4 rounded-3xl shadow-sm ${
                msg.senderId === auth.currentUser?.uid 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-slate-100 text-slate-800 rounded-tl-none'
              }`}>
                <div className={`text-[10px] font-bold opacity-70 mb-1 flex items-center gap-2 ${
                  msg.senderId === auth.currentUser?.uid ? 'justify-end' : 'justify-start'
                }`}>
                  {msg.senderName} • {msg.createdAt && format(msg.createdAt.toDate(), 'HH:mm')}
                </div>
                <div className="text-sm leading-relaxed">{msg.text}</div>
                
                <button 
                  onClick={() => onBackToWA(msg.text)}
                  className={`absolute top-0 ${msg.senderId === auth.currentUser?.uid ? '-left-8' : '-right-8'} p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:text-indigo-600`}
                >
                  <Share2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} className="p-5 bg-white border-t border-slate-100 flex gap-4">
        <button type="button" className="text-slate-400 hover:text-indigo-600 transition-colors p-1">
          <Plus size={24} />
        </button>
        <input 
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Tulis pesan internal..."
          className="flex-1 px-5 py-3 bg-slate-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500/20 placeholder-slate-400"
        />
        <button type="submit" className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all">
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}

function FileVault({ user, onBackToWA }: { user: Staff, onBackToWA: (msg: string) => void }) {
  const [files, setFiles] = useState<VaultFile[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'vault'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      setFiles(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as VaultFile)));
    });
  }, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;
    
    setUploading(true);
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const simulatedUrl = file.type.startsWith('image') 
        ? `https://picsum.photos/seed/${Math.random()}/800/600`
        : 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

      await addDoc(collection(db, 'vault'), {
        name: file.name,
        url: simulatedUrl,
        type: file.type,
        uploadedBy: auth.currentUser?.uid,
        uploaderName: user.name,
        createdAt: serverTimestamp()
      });
    }
    setUploading(false);
  };

  return (
    <div className="p-6 space-y-8 bg-white h-full overflow-y-auto">
      <div 
        onClick={() => document.getElementById('file-upload')?.click()}
        className="group border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-[2rem] p-10 text-center transition-all cursor-pointer bg-slate-50/50 hover:bg-indigo-50/30"
      >
        <input 
          type="file" 
          id="file-upload" 
          className="hidden" 
          multiple 
          onChange={handleFileSelect} 
        />
        <div className="mx-auto w-16 h-16 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center justify-center mb-4 text-indigo-500 group-hover:scale-110 transition-transform">
          <Plus size={32} />
        </div>
        <p className="text-sm font-bold text-slate-700">
          {uploading ? 'SEDANG MENGUNGGAH...' : 'UNGGAH BERKAS BARU'}
        </p>
        <p className="text-xs text-slate-400 mt-2">Pilih foto, laporan dinas, atau dokumen yayasan</p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-extrabold tracking-tight text-slate-900 uppercase text-[12px]">Semua Berkas</h3>
          <span className="text-[10px] bg-slate-100 px-3 py-1 rounded-full font-bold text-slate-500">{files.length} ITEMS</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
          {files.map((file) => (
            <motion.div 
              key={file.id} 
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="group relative bg-white rounded-[1.5rem] overflow-hidden border border-slate-200/60 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 transition-all"
            >
              <div className="aspect-[4/3] overflow-hidden relative">
                {file.type.startsWith('image') ? (
                  <img src={file.url} alt={file.name} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                ) : (
                  <div className="w-full h-full bg-slate-50 flex flex-col items-center justify-center text-slate-300">
                    <FileText size={48} strokeWidth={1.5} />
                    <span className="text-[10px] mt-2 font-bold uppercase tracking-widest">{file.type.split('/')[1] || 'DOC'}</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-indigo-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button onClick={() => onBackToWA(file.url)} className="w-10 h-10 bg-white rounded-xl text-indigo-600 flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                    <Share2 size={18} />
                  </button>
                </div>
              </div>
              <div className="p-4 border-t border-slate-50">
                <p className="text-[11px] font-extrabold truncate text-slate-800 uppercase tracking-tight">{file.name}</p>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-[9px] font-bold text-slate-400">{file.uploaderName.toUpperCase()}</p>
                  <p className="text-[9px] text-slate-300">
                    {file.createdAt && format(file.createdAt.toDate(), 'dd MMM')}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<Staff | null>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'files'>('chat');
  const [showWAImport, setShowWAImport] = useState(false);
  const [waText, setWaText] = useState('');
  const [staffOnline, setStaffOnline] = useState<Staff[]>([]);

  useEffect(() => {
    // Seed and Listeners only when user is authenticated (even anonymously)
    let unsubscribeStaff: (() => void) | undefined;

    const setupData = async () => {
      try {
        await ensureAuthenticated();
        
        // Seed initial staff if empty
        const qSeed = query(collection(db, 'staff'), limit(1));
        const snapshot = await getDocs(qSeed);
        if (snapshot.empty) {
          const initialStaff = [
            { name: 'Admin Yayasan', pin: '1234', role: 'admin' },
            { name: 'Staf Lapangan', pin: '1111', role: 'staff' },
            { name: 'Sekretaris', pin: '2222', role: 'staff' }
          ];
          for (const s of initialStaff) {
            await addDoc(collection(db, 'staff'), {
              ...s,
              createdAt: serverTimestamp()
            });
          }
        }

        // Only listen for staff when we have a current user logged in
        if (currentUser) {
          const qStaff = query(collection(db, 'staff'), limit(10));
          unsubscribeStaff = onSnapshot(qStaff, (snap) => {
            setStaffOnline(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Staff)));
          }, (err) => console.error("Staff list error:", err));
        }
      } catch (err) {
        console.error("Auth/Seed error:", err);
      }
    };

    setupData();

    return () => {
      if (unsubscribeStaff) unsubscribeStaff();
    };
  }, [currentUser]);

  const sendToWA = (text: string) => {
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleWAImport = async () => {
    if (!waText.trim()) return;
    await addDoc(collection(db, 'messages'), {
      text: `[Diteruskan dari WA]: ${waText}`,
      senderId: auth.currentUser?.uid,
      senderName: currentUser?.name || 'Staff',
      type: 'text',
      createdAt: serverTimestamp(),
      whatsappRef: true
    });
    setWaText('');
    setShowWAImport(false);
    setActiveTab('chat');
  };

  if (!currentUser) {
    return <Login onLogin={setCurrentUser} />;
  }

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-sans text-slate-800 overflow-hidden">
      {/* Sidebar Rail */}
      <nav className="w-24 bg-slate-900 flex flex-col items-center py-10 space-y-8 shrink-0">
        <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-white font-extrabold text-2xl mb-4 shadow-xl shadow-indigo-500/20">Y</div>
        
        <button 
          onClick={() => setActiveTab('chat')}
          className={`p-4 rounded-2xl transition-all ${activeTab === 'chat' ? 'bg-slate-800 text-indigo-400 shadow-inner' : 'text-slate-400 hover:text-white'}`}
        >
          <MessageCircle size={28} strokeWidth={2} />
        </button>
        
        <button 
          onClick={() => setActiveTab('files')}
          className={`p-4 rounded-2xl transition-all ${activeTab === 'files' ? 'bg-slate-800 text-indigo-400 shadow-inner' : 'text-slate-400 hover:text-white'}`}
        >
          <Files size={28} strokeWidth={2} />
        </button>

        <button 
          onClick={() => setCurrentUser(null)}
          className="mt-auto p-4 text-slate-500 hover:text-red-400 transition-colors"
        >
          <LogOut size={28} strokeWidth={2} />
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 sticky top-0 z-10">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 uppercase leading-none"> Portal Internal Yayasan </h1>
            <span className="px-3 py-1 bg-green-50/50 border border-green-100 text-green-700 text-[10px] font-extrabold uppercase rounded-lg tracking-widest flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              WHATSAPP SYNC ACTIVE
            </span>
          </div>
          <div className="flex items-center space-x-5">
            <div className="text-right hidden sm:block">
              <p className="text-[13px] font-extrabold text-slate-900 uppercase tracking-tight">{currentUser.name}</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{currentUser.role === 'admin' ? 'Ketua Yayasan' : 'Staff Operasional'}</p>
            </div>
            <div className="w-12 h-12 bg-slate-100 rounded-2xl border border-slate-200 flex items-center justify-center text-slate-400 font-bold overflow-hidden shadow-sm">
              {currentUser.name.substring(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <section className="flex-1 overflow-hidden grid grid-cols-12 p-8 gap-8">
          {/* Main Display (Col 1-8) */}
          <div className="col-span-12 lg:col-span-8 theme-card overflow-hidden flex flex-col transition-all duration-500 hover:border-indigo-200/50">
            <AnimatePresence mode="wait">
              {activeTab === 'chat' ? (
                <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col overflow-hidden">
                  <ChatRoom user={currentUser} onBackToWA={sendToWA} />
                </motion.div>
              ) : (
                <motion.div key="files" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col overflow-hidden">
                  <FileVault user={currentUser} onBackToWA={sendToWA} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Side Panel (Col 9-12) */}
          <div className="hidden lg:flex lg:col-span-4 flex-col space-y-8 overflow-y-auto pr-2">
            {/* Action Card */}
            <div className="bg-indigo-900 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-900/30 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-125"></div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 bg-indigo-800/80 rounded-2xl flex items-center justify-center backdrop-blur-md">
                  <Share2 size={24} className="text-indigo-200" />
                </div>
                <span className="text-[11px] opacity-60 uppercase font-black tracking-[0.2em]">Import WhatsApp</span>
              </div>
              <h3 className="text-xl font-bold mb-3 leading-tight">Teruskan Pesan dari Grup WA</h3>
              <p className="text-xs font-medium text-indigo-300/80 mb-6 leading-relaxed">Pindahkan arahan dinas atau file penting dari WA grup ke arsip digital yayasan agar tidak hilang.</p>
              <button 
                onClick={() => setShowWAImport(true)}
                className="w-full py-4 bg-white text-indigo-900 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-indigo-50 transition-colors active:scale-95"
              >
                PROSES IMPORT SEKARANG
              </button>
            </div>

            {/* Storage Info */}
            <div className="theme-card p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Penyimpanan</h3>
                <span className="text-[11px] font-bold text-indigo-600">Terpakai 24%</span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden mb-8">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: '24%' }}></div>
              </div>
              <div className="space-y-4">
                 <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-indigo-50/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-500 shadow-sm"><Files size={18} /></div>
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-tight">Dokumen Yayasan</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase">124 Items</p>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-slate-300" />
                 </div>
                 <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-indigo-50/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-rose-500 shadow-sm"><ImageIcon size={18} /></div>
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-tight">Galeri Kegiatan</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase">456 Items</p>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-slate-300" />
                 </div>
              </div>
            </div>

            {/* Online Staff */}
            <div className="theme-card p-8">
               <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">Staff Terhubung</h3>
               <div className="flex flex-wrap gap-3">
                 {staffOnline.map((staff) => (
                   <div key={staff.id} className="relative group cursor-help" title={staff.name}>
                     <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 text-xs font-bold transition-all group-hover:scale-110 shadow-sm">
                       {staff.name.substring(0, 1).toUpperCase()}
                     </div>
                     <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                   </div>
                 ))}
               </div>
            </div>
          </div>
        </section>
      </main>

      {/* Import Modal */}
      <AnimatePresence>
        {showWAImport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-xl rounded-[2.5rem] p-10 shadow-2xl border border-slate-100"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center text-green-600 shadow-inner">
                  <Share2 size={28} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Import dari WhatsApp</h3>
                  <p className="text-sm font-medium text-slate-400">Salin pesan dinas atau deskripsi file ke kotak di bawah.</p>
                </div>
              </div>

              <textarea 
                value={waText}
                onChange={(e) => setWaText(e.target.value)}
                rows={6}
                placeholder="Tempel pesan dari grup WhatsApp yayasan di sini..."
                className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-3xl focus:outline-none focus:border-indigo-400/50 transition-all text-sm font-medium placeholder-slate-300 mb-8"
              />

              <div className="flex gap-4">
                <button 
                  onClick={() => setShowWAImport(false)}
                  className="px-8 py-4 text-slate-400 font-black text-xs uppercase tracking-widest hover:text-slate-600"
                >
                  Batal
                </button>
                <button 
                  onClick={handleWAImport}
                  className="flex-1 py-5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
                >
                  SIMPAN KE ARSIP INTERNAL
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
