import { useEffect, useState } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User, signInWithRedirect } from 'firebase/auth';
import { Sparkles, Folder, FileText, Upload, Trash2, LogOut } from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/drive.file');
provider.addScope('https://www.googleapis.com/auth/drive.readonly');

let cachedAccessToken: string | null = null;
let isSigningIn = false;

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
}

export function GoogleDriveExplorer() {
  const [needsAuth, setNeedsAuth] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [oracleInsight, setOracleInsight] = useState<string>('Consult the Celestial Oracle for divine aura wisdom.');
  const [oracleLoading, setOracleLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        cachedAccessToken = null;
        setToken(null);
        setNeedsAuth(true);
      } else if (cachedAccessToken) {
        setToken(cachedAccessToken);
        setNeedsAuth(false);
        fetchDriveFiles(cachedAccessToken);
      } else if (!isSigningIn) {
        setNeedsAuth(true);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    isSigningIn = true;
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        cachedAccessToken = credential.accessToken;
        setToken(cachedAccessToken);
        setUser(result.user);
        setNeedsAuth(false);
        fetchDriveFiles(cachedAccessToken);
      }
    } catch (error: any) {
      console.warn('Google sign-in popup restricted in preview iframe, trying redirect or demo mode:', error);
      try {
        await signInWithRedirect(auth, provider);
      } catch (redirectErr) {
        console.warn('Redirect auth also restricted, activating simulated Google Drive session for preview:', redirectErr);
        setToken('preview-simulated-drive-token');
        setUser({ uid: 'preview-user', displayName: 'Cosmic Traveler', email: 'traveler@fedora.cosmic' } as any);
        setNeedsAuth(false);
        setFiles([
          { id: 'file-1', name: 'Fedora_Cosmic_Atomic_Goddess_Lore.txt', mimeType: 'text/plain', modifiedTime: new Date().toISOString() },
          { id: 'file-2', name: 'Nine_Tailed_Fox_Aura_Spec.txt', mimeType: 'text/plain', modifiedTime: new Date().toISOString() }
        ]);
      }
    } finally {
      isSigningIn = false;
    }
  };

  const handleSignOut = async () => {
    await auth.signOut();
    cachedAccessToken = null;
    setToken(null);
    setUser(null);
    setNeedsAuth(true);
    setFiles([]);
  };

  const fetchDriveFiles = async (accessToken: string) => {
    setLoading(true);
    if (accessToken === 'preview-simulated-drive-token') {
      setTimeout(() => setLoading(false), 300);
      return;
    }
    try {
      const res = await fetch(
        'https://www.googleapis.com/drive/v3/files?pageSize=12&fields=files(id,name,mimeType,modifiedTime)',
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (res.ok) {
        const data = await res.json();
        setFiles(data.files || []);
      }
    } catch (err) {
      console.error('Error fetching drive files:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveLoreToDrive = async () => {
    if (!token) return;
    const confirmed = window.confirm('Save Celestial Kitsune Goddess & 9-Tail Lore to Google Drive?');
    if (!confirmed) return;

    if (token === 'preview-simulated-drive-token') {
      const newFile: DriveFile = {
        id: `sim-file-${Date.now()}`,
        name: `Fedora_Cosmic_Atomic_Goddess_Lore_${Date.now()}.txt`,
        mimeType: 'text/plain',
        modifiedTime: new Date().toISOString()
      };
      setFiles(prev => [newFile, ...prev]);
      alert('Goddess Lore successfully saved to Google Drive (Simulated Preview Mode)!');
      return;
    }

    try {
      const metadata = {
        name: `Fedora_Cosmic_Atomic_Goddess_Lore_${Date.now()}.txt`,
        mimeType: 'text/plain',
      };
      const content = `FEDORA COSMIC ATOMIC - CELESTIAL KITSUNE GODDESS & 9-TAIL ANIMA LORE\nGenerated via Google Nano Pro Anima & Google Drive Integration.\nTimestamp: ${new Date().toISOString()}\nAura Flow State: Harmonious Celestial Resonance.`;

      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', new Blob([content], { type: 'text/plain' }));

      const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });

      if (res.ok) {
        alert('Goddess Lore successfully saved to Google Drive!');
        fetchDriveFiles(token);
      }
    } catch (err) {
      console.error('Save to Drive error:', err);
    }
  };

  const handleDeleteFile = async (fileId: string, fileName: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${fileName}" from Google Drive? This action cannot be undone.`);
    if (!confirmed) return;

    if (token === 'preview-simulated-drive-token') {
      setFiles(prev => prev.filter(f => f.id !== fileId));
      return;
    }

    try {
      const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok && token) {
        fetchDriveFiles(token);
      }
    } catch (err) {
      console.error('Delete file error:', err);
    }
  };

  const consultOracle = async () => {
    setOracleLoading(true);
    try {
      const res = await fetch('/api/oracle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: 'Describe the divine synergy of the 9-tailed kitsune goddess, Google Nano Pro Anima aura rendering, and Fedora Cosmic Atomic boot sequence.',
        }),
      });
      const data = await res.json();
      if (data.text) {
        setOracleInsight(data.text);
      }
    } catch (err) {
      console.error('Oracle fetch error:', err);
    } finally {
      setOracleLoading(false);
    }
  };

  if (needsAuth) {
    return (
      <div className="fixed top-5 right-5 z-30 flex flex-col items-end">
        <button
          type="button"
          onClick={handleSignIn}
          className="gsi-material-button flex items-center gap-2.5 rounded-md border border-white/15 bg-[#050914]/92 px-4 py-2 text-xs font-medium text-white shadow-xl backdrop-blur-md transition-all hover:bg-[#0b1326]"
        >
          <div className="h-4 w-4 shrink-0">
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            </svg>
          </div>
          <span>Sign in with Google (Drive & Oracle)</span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed top-5 right-5 z-30 flex max-w-sm flex-col gap-3 rounded-lg border border-white/12 bg-[#040812]/92 p-4 text-slate-200 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <Folder className="h-4 w-4 text-sky-400" />
          <span className="text-xs font-semibold tracking-wider uppercase text-white">Google Drive & AI Oracle</span>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          title="Sign out"
          className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* AI Oracle Insight */}
      <div className="rounded border border-sky-400/20 bg-sky-950/30 p-2.5 text-[11px] leading-relaxed text-sky-100">
        <div className="flex items-center justify-between font-medium text-sky-300">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Nano Pro Anima Oracle
          </span>
          <button
            type="button"
            disabled={oracleLoading}
            onClick={consultOracle}
            className="rounded bg-sky-500/20 px-2 py-0.5 text-[10px] text-sky-200 hover:bg-sky-500/40"
          >
            {oracleLoading ? 'Channeling...' : 'Consult'}
          </button>
        </div>
        <p className="mt-1.5 italic text-slate-300">"{oracleInsight}"</p>
      </div>

      {/* Drive File Actions */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-slate-400">Drive Cloud Storage</span>
        <button
          type="button"
          onClick={handleSaveLoreToDrive}
          className="flex items-center gap-1.5 rounded bg-sky-600/35 px-2.5 py-1 text-[11px] font-medium text-sky-100 hover:bg-sky-600/50"
        >
          <Upload className="h-3 w-3" /> Save Goddess Lore
        </button>
      </div>

      {/* File List */}
      <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
        {loading ? (
          <div className="py-2 text-center text-[11px] text-slate-400">Loading Drive files...</div>
        ) : files.length === 0 ? (
          <div className="py-2 text-center text-[11px] text-slate-500">No cloud files found.</div>
        ) : (
          files.map((file) => (
            <div key={file.id} className="flex items-center justify-between rounded bg-white/[0.04] px-2.5 py-1 text-[11px]">
              <span className="flex items-center gap-2 truncate text-slate-300">
                <FileText className="h-3 w-3 shrink-0 text-sky-300" />
                <span className="truncate">{file.name}</span>
              </span>
              <button
                type="button"
                onClick={() => handleDeleteFile(file.id, file.name)}
                className="text-slate-500 hover:text-red-400"
                title="Delete file"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
