'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Database,
  FileEdit,
  Settings,
  ChevronLeft,
  Shield,
  Search,
  Plus,
  Trash2,
  Edit3,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Activity,
  BookOpen,
  FlaskConical,
  Zap,
  BarChart3,
  RefreshCw,
  Save,
  X,
  ChevronRight,
  Lock,
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { useAuth } from '@/hooks/useAuth';
import { useSound } from '@/hooks/useSound';

// ─── Types ────────────────────────────────────────────────────────────────────

type AdminTab = 'users' | 'diseases' | 'cases' | 'content' | 'analytics';

interface MockUser {
  id: string;
  displayName: string;
  email: string;
  rank: string;
  xp: number;
  accountType: string;
  casesCompleted: number;
  createdDate: string;
  suspended: boolean;
}

interface MockDisease {
  id: string;
  name: string;
  category: string;
  severity: string;
  casesPublished: number;
  lastEdited: string;
  status: 'published' | 'draft' | 'review';
}

interface MockCase {
  id: string;
  diseaseId: string;
  diseaseName: string;
  difficulty: string;
  author: string;
  status: 'published' | 'draft' | 'flagged';
  playCount: number;
  averageScore: number;
  lastEdited: string;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_USERS: MockUser[] = [
  { id: 'u1', displayName: 'Dr. Alex Chen', email: 'alex.chen@medschool.ac.uk', rank: 'Senior Resident', xp: 8200, accountType: 'google', casesCompleted: 48, createdDate: '2025-01-10', suspended: false },
  { id: 'u2', displayName: 'Sarah Williams', email: 'sw2024@gmail.com', rank: 'Intern', xp: 850, accountType: 'google', casesCompleted: 12, createdDate: '2025-03-14', suspended: false },
  { id: 'u3', displayName: 'Guest User', email: 'guest@local', rank: 'Medical Student', xp: 0, accountType: 'guest', casesCompleted: 3, createdDate: '2025-06-20', suspended: false },
  { id: 'u4', displayName: 'Raj Patel', email: 'raj.patel@nhs.ac.uk', rank: 'Junior Resident', xp: 3100, accountType: 'google', casesCompleted: 25, createdDate: '2025-02-05', suspended: true },
  { id: 'u5', displayName: 'Emma Thornton', email: 'e.thornton@med.ox.ac.uk', rank: 'Chief Resident', xp: 14400, accountType: 'google', casesCompleted: 91, createdDate: '2024-11-30', suspended: false },
];

const MOCK_DISEASES: MockDisease[] = [
  { id: 'mi', name: 'Myocardial Infarction (STEMI)', category: 'Cardiology', severity: 'critical', casesPublished: 4, lastEdited: '2025-06-10', status: 'published' },
  { id: 'stroke', name: 'Acute Ischaemic Stroke', category: 'Neurology', severity: 'critical', casesPublished: 3, lastEdited: '2025-06-05', status: 'published' },
  { id: 'appendicitis', name: 'Acute Appendicitis', category: 'Surgery', severity: 'severe', casesPublished: 2, lastEdited: '2025-05-22', status: 'published' },
  { id: 'sepsis', name: 'Sepsis & Septic Shock', category: 'Emergency', severity: 'critical', casesPublished: 3, lastEdited: '2025-06-01', status: 'published' },
  { id: 'copd', name: 'COPD Exacerbation', category: 'Respiratory', severity: 'severe', casesPublished: 2, lastEdited: '2025-05-30', status: 'published' },
  { id: 'pe', name: 'Pulmonary Embolism', category: 'Respiratory', severity: 'critical', casesPublished: 2, lastEdited: '2025-06-15', status: 'review' },
  { id: 'dka', name: 'Diabetic Ketoacidosis', category: 'Endocrinology', severity: 'critical', casesPublished: 1, lastEdited: '2025-04-28', status: 'draft' },
  { id: 'meningitis', name: 'Bacterial Meningitis', category: 'Infectious', severity: 'critical', casesPublished: 0, lastEdited: '2025-06-18', status: 'draft' },
];

const MOCK_CASES: MockCase[] = [
  { id: 'c1', diseaseId: 'mi', diseaseName: 'Myocardial Infarction', difficulty: 'Medium', author: 'MedUp Team', status: 'published', playCount: 284, averageScore: 71, lastEdited: '2025-06-10' },
  { id: 'c2', diseaseId: 'mi', diseaseName: 'Myocardial Infarction', difficulty: 'Hard', author: 'MedUp Team', status: 'published', playCount: 158, averageScore: 58, lastEdited: '2025-06-10' },
  { id: 'c3', diseaseId: 'stroke', diseaseName: 'Acute Ischaemic Stroke', difficulty: 'Easy', author: 'MedUp Team', status: 'published', playCount: 203, averageScore: 84, lastEdited: '2025-06-05' },
  { id: 'c4', diseaseId: 'sepsis', diseaseName: 'Sepsis & Septic Shock', difficulty: 'Expert', author: 'Dr. Emma T.', status: 'flagged', playCount: 67, averageScore: 42, lastEdited: '2025-06-01' },
  { id: 'c5', diseaseId: 'pe', diseaseName: 'Pulmonary Embolism', difficulty: 'Medium', author: 'MedUp Team', status: 'draft', playCount: 0, averageScore: 0, lastEdited: '2025-06-15' },
];

// ─── Status Badges ────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const cfg: Record<string, { color: string; label: string }> = {
    published: { color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800', label: 'Published' },
    draft: { color: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700', label: 'Draft' },
    review: { color: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border-amber-200 dark:border-amber-800', label: 'In Review' },
    flagged: { color: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400 border-red-200 dark:border-red-800', label: 'Flagged' },
    active: { color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800', label: 'Active' },
    suspended: { color: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400 border-red-200 dark:border-red-800', label: 'Suspended' },
  };
  const { color, label } = cfg[status] || cfg.draft;
  return <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded border ${color}`}>{label}</span>;
}

// ─── Disease Editor Modal ─────────────────────────────────────────────────────

function DiseaseEditorModal({ disease, onClose }: { disease: MockDisease; onClose: () => void }) {
  const [name, setName] = useState(disease.name);
  const [category, setCategory] = useState(disease.category);
  const [severity, setSeverity] = useState(disease.severity);
  const [status, setStatus] = useState(disease.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4">
      <Card className="max-w-lg w-full border-slate-200 dark:border-slate-800 shadow-2xl bg-white dark:bg-slate-950 animate-slide-in">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center">
              <Edit3 className="h-4 w-4 mr-2 text-medical-blue-500" />
              Edit Disease Metadata
            </CardTitle>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <X className="h-4 w-4 text-slate-400" />
            </button>
          </div>
          <CardDescription className="text-xs">ID: <span className="font-mono">{disease.id}</span></CardDescription>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">Disease Name</label>
            <input value={name} onChange={e => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs focus:outline-none focus:ring-1 focus:ring-medical-blue-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 block">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                {['Cardiology', 'Neurology', 'Respiratory', 'Surgery', 'Emergency', 'Endocrinology', 'Infectious', 'Gastroenterology'].map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 block">Severity</label>
              <select value={severity} onChange={e => setSeverity(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                {['mild', 'moderate', 'severe', 'critical'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">Publication Status</label>
            <select value={status} onChange={e => setStatus(e.target.value as any)}
              className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
              <option value="draft">Draft — Not visible to learners</option>
              <option value="review">In Review — Awaiting approval</option>
              <option value="published">Published — Live to all users</option>
            </select>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={onClose}>
              <Save className="h-3.5 w-3.5 mr-1.5" />
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Main Admin Page ──────────────────────────────────────────────────────────

export default function AdminPage() {
  const { user, loading } = useAuth();
  const { playBeep, playAlert } = useSound();
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [userSearch, setUserSearch] = useState('');
  const [diseaseSearch, setDiseaseSearch] = useState('');
  const [editingDisease, setEditingDisease] = useState<MockDisease | null>(null);
  const [users, setUsers] = useState<MockUser[]>(MOCK_USERS);

  if (loading) return null;

  // Guard: Only logged-in users can see admin (in production, this would check a role claim)
  if (!user) {
    return (
      <PageContainer>
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <Lock className="h-12 w-12 text-slate-400" />
          <h1 className="text-xl font-bold text-slate-700 dark:text-slate-200">Admin Access Required</h1>
          <p className="text-sm text-slate-450">You must be logged in with admin privileges to access this panel.</p>
          <Link href="/dashboard"><Button variant="secondary">Return to Dashboard</Button></Link>
        </div>
      </PageContainer>
    );
  }

  const filteredUsers = users.filter(u =>
    u.displayName.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredDiseases = MOCK_DISEASES.filter(d =>
    d.name.toLowerCase().includes(diseaseSearch.toLowerCase()) ||
    d.category.toLowerCase().includes(diseaseSearch.toLowerCase())
  );

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'users', label: 'User Management', icon: <Users className="h-4 w-4" /> },
    { id: 'diseases', label: 'Disease Library', icon: <Database className="h-4 w-4" /> },
    { id: 'cases', label: 'Case Editor', icon: <FileEdit className="h-4 w-4" /> },
    { id: 'content', label: 'Content Workflow', icon: <CheckCircle2 className="h-4 w-4" /> },
    { id: 'analytics', label: 'Platform Analytics', icon: <BarChart3 className="h-4 w-4" /> },
  ];

  // Analytics aggregates
  const totalUsers = MOCK_USERS.length;
  const totalCasePlays = MOCK_CASES.reduce((sum, c) => sum + c.playCount, 0);
  const avgPlatformScore = MOCK_CASES.filter(c => c.averageScore > 0).reduce((sum, c, _, arr) => sum + c.averageScore / arr.length, 0);
  const publishedCases = MOCK_CASES.filter(c => c.status === 'published').length;
  const flaggedCases = MOCK_CASES.filter(c => c.status === 'flagged').length;

  return (
    <PageContainer>
      {editingDisease && (
        <DiseaseEditorModal disease={editingDisease} onClose={() => setEditingDisease(null)} />
      )}

      <SectionHeader
        title="Admin Control Panel"
        description="Manage platform users, disease metadata, case content, publication workflow, and platform analytics."
        action={
          <div className="flex items-center space-x-2">
            <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded border border-red-500/30 bg-red-500/5 text-red-500">ADMIN MODE</span>
            <Link href="/dashboard">
              <Button variant="secondary" size="sm" onClick={playBeep}>
                <ChevronLeft className="h-4 w-4 mr-1.5" />
                Dashboard
              </Button>
            </Link>
          </div>
        }
      />

      {/* Quick stats row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        {[
          { label: 'Total Users', value: totalUsers, icon: <Users className="h-4 w-4" />, color: 'text-sky-500' },
          { label: 'Case Plays', value: totalCasePlays.toLocaleString(), icon: <Activity className="h-4 w-4" />, color: 'text-emerald-500' },
          { label: 'Avg Score', value: `${Math.round(avgPlatformScore)}%`, icon: <BarChart3 className="h-4 w-4" />, color: 'text-purple-500' },
          { label: 'Published Cases', value: publishedCases, icon: <CheckCircle2 className="h-4 w-4" />, color: 'text-emerald-500' },
          { label: 'Flagged Cases', value: flaggedCases, icon: <AlertTriangle className="h-4 w-4" />, color: flaggedCases > 0 ? 'text-red-500' : 'text-slate-400' },
        ].map(({ label, value, icon, color }) => (
          <Card key={label} className="border-slate-200/80 dark:border-hospital-dark-border">
            <CardContent className="p-3.5 flex items-center space-x-3">
              <div className={`p-2 rounded-lg bg-slate-100 dark:bg-slate-800 ${color}`}>{icon}</div>
              <div>
                <p className={`text-lg font-black font-mono ${color}`}>{value}</p>
                <span className="text-[9px] font-mono text-slate-400 uppercase">{label}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-slate-100 dark:bg-slate-900/40 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800/50 overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => { playBeep(); setActiveTab(tab.id); }}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-[11px] font-semibold whitespace-nowrap flex-shrink-0 transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ── Users Tab ── */}
      {activeTab === 'users' && (
        <Card className="border-slate-200 dark:border-hospital-dark-border">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm flex items-center"><Users className="h-4 w-4 mr-1.5 text-sky-500" />User Management</CardTitle>
                <CardDescription className="text-xs">{filteredUsers.length} users found</CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={userSearch}
                    onChange={e => setUserSearch(e.target.value)}
                    placeholder="Search users..."
                    className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 w-44"
                  />
                </div>
                <Button variant="primary" size="sm" onClick={playBeep} className="text-xs">
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Invite User
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    {['Name', 'Email', 'Rank', 'XP', 'Cases', 'Account', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left p-3 font-mono font-bold text-slate-400 text-[9px] uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id} className={`border-b border-slate-50 dark:border-slate-900/80 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors ${u.suspended ? 'opacity-60' : ''}`}>
                      <td className="p-3 font-semibold text-slate-700 dark:text-slate-200">{u.displayName}</td>
                      <td className="p-3 font-mono text-slate-450">{u.email}</td>
                      <td className="p-3 text-slate-550">{u.rank}</td>
                      <td className="p-3 font-mono font-bold text-sky-500">{u.xp.toLocaleString()}</td>
                      <td className="p-3 font-mono text-slate-450">{u.casesCompleted}</td>
                      <td className="p-3 font-mono text-slate-450 capitalize">{u.accountType}</td>
                      <td className="p-3"><StatusBadge status={u.suspended ? 'suspended' : 'active'} /></td>
                      <td className="p-3">
                        <div className="flex items-center space-x-1.5">
                          <button onClick={() => playBeep()} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-sky-500 transition-colors" title="View profile">
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              playAlert();
                              setUsers(prev => prev.map(usr => usr.id === u.id ? { ...usr, suspended: !usr.suspended } : usr));
                            }}
                            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-amber-500 transition-colors"
                            title={u.suspended ? 'Unsuspend' : 'Suspend'}
                          >
                            {u.suspended ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                          </button>
                          <button onClick={() => playAlert()} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors" title="Delete user">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Disease Library Tab ── */}
      {activeTab === 'diseases' && (
        <Card className="border-slate-200 dark:border-hospital-dark-border">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm flex items-center"><Database className="h-4 w-4 mr-1.5 text-purple-500" />Disease Metadata Library</CardTitle>
                <CardDescription className="text-xs">{filteredDiseases.length} diseases in registry</CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={diseaseSearch}
                    onChange={e => setDiseaseSearch(e.target.value)}
                    placeholder="Search diseases..."
                    className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 w-48"
                  />
                </div>
                <Button variant="primary" size="sm" onClick={playBeep} className="text-xs">
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add Disease
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    {['ID', 'Disease Name', 'Category', 'Severity', 'Cases', 'Last Edited', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left p-3 font-mono font-bold text-slate-400 text-[9px] uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredDiseases.map(d => (
                    <tr key={d.id} className="border-b border-slate-50 dark:border-slate-900/80 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                      <td className="p-3 font-mono text-slate-400">{d.id}</td>
                      <td className="p-3 font-semibold text-slate-700 dark:text-slate-200">{d.name}</td>
                      <td className="p-3 text-slate-500">{d.category}</td>
                      <td className="p-3">
                        <span className={`text-[9px] font-bold font-mono px-1.5 py-0.5 rounded capitalize ${
                          d.severity === 'critical' ? 'text-red-500 bg-red-100 dark:bg-red-950/20' :
                          d.severity === 'severe' ? 'text-amber-600 bg-amber-100 dark:bg-amber-950/20' :
                          'text-slate-500 bg-slate-100 dark:bg-slate-800'
                        }`}>{d.severity}</span>
                      </td>
                      <td className="p-3 font-mono text-slate-450">{d.casesPublished}</td>
                      <td className="p-3 font-mono text-slate-400">{d.lastEdited}</td>
                      <td className="p-3"><StatusBadge status={d.status} /></td>
                      <td className="p-3">
                        <div className="flex items-center space-x-1.5">
                          <button onClick={() => { playBeep(); setEditingDisease(d); }} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-sky-500 transition-colors">
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => playAlert()} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Cases Tab ── */}
      {activeTab === 'cases' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200">Case Editor</h2>
            <Button variant="primary" size="sm" onClick={playBeep} className="text-xs">
              <Plus className="h-3.5 w-3.5 mr-1" />
              Create New Case
            </Button>
          </div>
          {MOCK_CASES.map(c => (
            <Card key={c.id} className={`border transition-all ${c.status === 'flagged' ? 'border-red-500/30 bg-red-500/[0.02]' : 'border-slate-200 dark:border-hospital-dark-border'}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-bold text-sm text-slate-700 dark:text-slate-200">{c.diseaseName}</span>
                      <StatusBadge status={c.status} />
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        c.difficulty === 'Expert' ? 'text-red-500 bg-red-100 dark:bg-red-950/20' :
                        c.difficulty === 'Hard' ? 'text-amber-500 bg-amber-100 dark:bg-amber-950/20' :
                        c.difficulty === 'Medium' ? 'text-sky-500 bg-sky-100 dark:bg-sky-950/20' :
                        'text-emerald-500 bg-emerald-100 dark:bg-emerald-950/20'
                      }`}>{c.difficulty}</span>
                    </div>
                    <div className="flex items-center space-x-4 text-[10px] font-mono text-slate-400">
                      <span>Author: {c.author}</span>
                      <span>Plays: <strong className="text-slate-600 dark:text-slate-300">{c.playCount}</strong></span>
                      <span>Avg Score: <strong className={c.averageScore >= 70 ? 'text-emerald-500' : c.averageScore >= 50 ? 'text-amber-500' : 'text-red-500'}>{c.averageScore > 0 ? `${c.averageScore}%` : 'N/A'}</strong></span>
                      <span>Edited: {c.lastEdited}</span>
                    </div>
                    {c.status === 'flagged' && (
                      <div className="mt-2 flex items-center space-x-1.5 text-[10px] text-red-500">
                        <AlertTriangle className="h-3 w-3" />
                        <span>This case has been flagged for review. It may contain incorrect clinical content.</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-1.5 shrink-0">
                    <Button variant="secondary" size="sm" onClick={playBeep} className="text-xs">
                      <Edit3 className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    {c.status === 'flagged' && (
                      <Button variant="outline" size="sm" onClick={playBeep} className="text-xs border-emerald-500/30 text-emerald-600">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Clear Flag
                      </Button>
                    )}
                    {c.status === 'draft' && (
                      <Button variant="primary" size="sm" onClick={playBeep} className="text-xs">
                        <Zap className="h-3 w-3 mr-1" />
                        Publish
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* ── Content Workflow Tab ── */}
      {activeTab === 'content' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              stage: 'Draft',
              icon: <FileEdit className="h-5 w-5" />,
              color: 'border-slate-200 dark:border-slate-800',
              items: MOCK_CASES.filter(c => c.status === 'draft').concat(
                MOCK_DISEASES.filter(d => d.status === 'draft').map(d => ({ id: d.id, diseaseName: d.name, difficulty: '—', author: 'MedUp', status: 'draft' as const, playCount: 0, averageScore: 0, lastEdited: d.lastEdited, diseaseId: d.id }))
              ),
            },
            {
              stage: 'In Review',
              icon: <Eye className="h-5 w-5" />,
              color: 'border-amber-500/20',
              items: MOCK_DISEASES.filter(d => d.status === 'review').map(d => ({ id: d.id, diseaseName: d.name, difficulty: '—', author: 'MedUp', status: 'review' as any, playCount: 0, averageScore: 0, lastEdited: d.lastEdited, diseaseId: d.id })),
            },
            {
              stage: 'Published',
              icon: <CheckCircle2 className="h-5 w-5" />,
              color: 'border-emerald-500/20',
              items: MOCK_CASES.filter(c => c.status === 'published'),
            },
          ].map(({ stage, icon, color, items }) => (
            <div key={stage} className="space-y-3">
              <div className={`flex items-center space-x-2 p-3 rounded-xl border ${color} bg-slate-50/30 dark:bg-slate-900/20`}>
                <span className="text-slate-500">{icon}</span>
                <span className="font-bold text-xs text-slate-700 dark:text-slate-200 uppercase tracking-wide">{stage}</span>
                <span className="ml-auto text-[9px] font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500">{items.length}</span>
              </div>
              <div className="space-y-2">
                {items.map(item => (
                  <div key={item.id} className="p-3 rounded-lg border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-950 text-xs space-y-1.5">
                    <p className="font-semibold text-slate-700 dark:text-slate-200 leading-tight">{item.diseaseName}</p>
                    <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
                      <span>{item.lastEdited}</span>
                      <button onClick={playBeep} className="text-medical-blue-500 hover:underline flex items-center">
                        Review <ChevronRight className="h-3 w-3 ml-0.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {items.length === 0 && (
                  <div className="p-4 text-center text-[10px] text-slate-400 italic border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                    No items in {stage.toLowerCase()}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Analytics Tab ── */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Disease difficulty distribution */}
            <Card className="border-slate-200 dark:border-hospital-dark-border">
              <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
                <CardTitle className="text-sm">Case Score Distribution by Difficulty</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                {MOCK_CASES.filter(c => c.averageScore > 0).map(c => (
                  <div key={c.id} className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-slate-600 dark:text-slate-300">{c.diseaseName} ({c.difficulty})</span>
                      <span className={c.averageScore >= 70 ? 'text-emerald-500 font-bold' : c.averageScore >= 50 ? 'text-amber-500 font-bold' : 'text-red-500 font-bold'}>{c.averageScore}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${c.averageScore >= 70 ? 'bg-emerald-500' : c.averageScore >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                        style={{ width: `${c.averageScore}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Engagement metrics */}
            <Card className="border-slate-200 dark:border-hospital-dark-border">
              <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
                <CardTitle className="text-sm">Platform Engagement</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                {[
                  { label: 'Total Case Plays', value: totalCasePlays, color: 'text-sky-500' },
                  { label: 'Avg Platform Score', value: `${Math.round(avgPlatformScore)}%`, color: 'text-purple-500' },
                  { label: 'Published Diseases', value: MOCK_DISEASES.filter(d => d.status === 'published').length, color: 'text-emerald-500' },
                  { label: 'Active Users', value: MOCK_USERS.filter(u => !u.suspended).length, color: 'text-sky-500' },
                  { label: 'Suspended Users', value: MOCK_USERS.filter(u => u.suspended).length, color: 'text-red-500' },
                  { label: 'Flagged Content', value: flaggedCases, color: flaggedCases > 0 ? 'text-red-500' : 'text-slate-400' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex items-center justify-between text-xs border-b border-slate-100 dark:border-slate-800/60 pb-2.5 last:border-0 last:pb-0">
                    <span className="text-slate-500">{label}</span>
                    <span className={`font-bold font-mono ${color}`}>{value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Most-played cases */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <CardTitle className="text-sm">Most-Played Cases (Top 5)</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-3">
                {[...MOCK_CASES].sort((a, b) => b.playCount - a.playCount).slice(0, 5).map((c, idx) => (
                  <div key={c.id} className="flex items-center space-x-3 text-xs">
                    <span className="h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center font-bold font-mono shrink-0">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{c.diseaseName} ({c.difficulty})</span>
                        <span className="font-mono text-sky-500 font-bold">{c.playCount} plays</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-900 rounded-full mt-1 overflow-hidden">
                        <div
                          className="h-full bg-sky-500 rounded-full"
                          style={{ width: `${Math.round((c.playCount / MOCK_CASES[0].playCount) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </PageContainer>
  );
}
