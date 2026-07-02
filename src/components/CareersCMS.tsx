import React, { useState, useEffect } from "react";
import { 
  Briefcase, 
  Users, 
  Plus, 
  Trash2, 
  Check, 
  X, 
  Calendar, 
  Mail, 
  Phone, 
  Linkedin, 
  ExternalLink, 
  RefreshCw,
  Eye,
  ToggleLeft,
  ToggleRight,
  Info,
  Sliders,
  DollarSign,
  MapPin,
  Award
} from "lucide-react";

interface Job {
  id: string;
  title: { id: string; en: string };
  department: { id: string; en: string };
  division: "HEDRA" | "4&6 Studio" | "Core Engineering";
  location: { id: string; en: string };
  type: "Full-time" | "Part-time" | "Contract" | "Internship";
  experience: { id: string; en: string };
  salary: { id: string; en: string };
  description: { id: string; en: string };
  requirements: { id: string[]; en: string[] };
  responsibilities: { id: string[]; en: string[] };
  active: boolean;
  created_at: string;
}

interface JobApplication {
  id: string;
  job_id: string;
  job_title: string;
  name: string;
  email: string;
  phone: string;
  linkedin_url?: string;
  portfolio_url?: string;
  cover_letter: string;
  status: "pending" | "reviewed" | "interview" | "rejected" | "accepted";
  created_at: string;
}

interface CareersCMSProps {
  lang: "id" | "en";
}

export default function CareersCMS({ lang }: CareersCMSProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [apps, setApps] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<"jobs" | "applications">("applications");

  // Job Creation Dialog Form State
  const [showAddJob, setShowAddJob] = useState(false);
  const [newJobForm, setNewJobForm] = useState({
    title_id: "", title_en: "",
    dept_id: "", dept_en: "",
    division: "Core Engineering" as "HEDRA" | "4&6 Studio" | "Core Engineering",
    loc_id: "Jakarta Selatan (Hybrid)", loc_en: "South Jakarta (Hybrid)",
    type: "Full-time" as "Full-time" | "Part-time" | "Contract" | "Internship",
    exp_id: "Minimal 2 Tahun", exp_en: "Minimum 2 Years",
    salary_id: "Rp 10.000.000 - Rp 15.000.000", salary_en: "IDR 10,000,000 - IDR 15,000,000",
    desc_id: "", desc_en: "",
    req_id_str: "", req_en_str: "",
    resp_id_str: "", resp_en_str: ""
  });

  // Selected Application for full detailed view modal
  const [viewApp, setViewApp] = useState<JobApplication | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resJobs, resApps] = await Promise.all([
        fetch("/api/jobs", { headers: { "x-user-role": "Admin" } }),
        fetch("/api/applications")
      ]);
      if (resJobs.ok) setJobs(await resJobs.json());
      if (resApps.ok) setApps(await resApps.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleJobActive = async (jobId: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !currentStatus })
      });
      if (res.ok) {
        setJobs(jobs.map(j => j.id === jobId ? { ...j, active: !currentStatus } : j));
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm(lang === "id" ? "Apakah Anda yakin ingin menghapus lowongan pekerjaan ini?" : "Are you sure you want to delete this open position?")) return;
    try {
      const res = await fetch(`/api/jobs/${jobId}`, { method: "DELETE" });
      if (res.ok) {
        setJobs(jobs.filter(j => j.id !== jobId));
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateAppStatus = async (appId: string, status: string) => {
    try {
      const res = await fetch(`/api/applications/${appId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        const updated = await res.json();
        setApps(apps.map(a => a.id === appId ? { ...a, status: updated.application.status } : a));
        if (viewApp && viewApp.id === appId) {
          setViewApp({ ...viewApp, status: updated.application.status as any });
        }
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddJobSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    // Parse newline-separated arrays
    const parseLines = (str: string) => str.split("\n").map(l => l.trim()).filter(Boolean);

    const payload = {
      title: { id: newJobForm.title_id, en: newJobForm.title_en },
      department: { id: newJobForm.dept_id, en: newJobForm.dept_en },
      division: newJobForm.division,
      location: { id: newJobForm.loc_id, en: newJobForm.loc_en },
      type: newJobForm.type,
      experience: { id: newJobForm.exp_id, en: newJobForm.exp_en },
      salary: { id: newJobForm.salary_id, en: newJobForm.salary_en },
      description: { id: newJobForm.desc_id, en: newJobForm.desc_en },
      requirements: {
        id: parseLines(newJobForm.req_id_str),
        en: parseLines(newJobForm.req_en_str)
      },
      responsibilities: {
        id: parseLines(newJobForm.resp_id_str),
        en: parseLines(newJobForm.resp_en_str)
      },
      active: true
    };

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setShowAddJob(false);
        setNewJobForm({
          title_id: "", title_en: "",
          dept_id: "", dept_en: "",
          division: "Core Engineering",
          loc_id: "Jakarta Selatan (Hybrid)", loc_en: "South Jakarta (Hybrid)",
          type: "Full-time",
          exp_id: "Minimal 2 Tahun", exp_en: "Minimum 2 Years",
          salary_id: "Rp 10.000.000 - Rp 15.000.000", salary_en: "IDR 10,000,000 - IDR 15,000,000",
          desc_id: "", desc_en: "",
          req_id_str: "", req_en_str: "",
          resp_id_str: "", resp_en_str: ""
        });
        fetchData();
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "accepted":
        return <span className="px-2.5 py-1 text-[10px] font-black bg-emerald-50 border border-emerald-150 text-emerald-600 rounded-full uppercase tracking-wider">Accepted</span>;
      case "rejected":
        return <span className="px-2.5 py-1 text-[10px] font-black bg-rose-50 border border-rose-150 text-rose-600 rounded-full uppercase tracking-wider">Rejected</span>;
      case "interview":
        return <span className="px-2.5 py-1 text-[10px] font-black bg-purple-50 border border-purple-150 text-purple-600 rounded-full uppercase tracking-wider">Interview</span>;
      case "reviewed":
        return <span className="px-2.5 py-1 text-[10px] font-black bg-sky-50 border border-sky-150 text-sky-600 rounded-full uppercase tracking-wider">Reviewed</span>;
      default:
        return <span className="px-2.5 py-1 text-[10px] font-black bg-amber-50 border border-amber-150 text-amber-600 rounded-full uppercase tracking-wider">Pending</span>;
    }
  };

  return (
    <div className="bg-white border border-blue-50 rounded-[2rem] p-6 shadow-sm space-y-6" id="careers-cms-root">
      
      {/* Tab Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-blue-50">
        <div className="space-y-1">
          <h3 className="font-display font-extrabold text-xl text-brand-dark flex items-center gap-2">
            <Briefcase className="w-5.5 h-5.5 text-brand-dark" />
            <span>{lang === "id" ? "Panel Administrasi Karir & SDM" : "Careers & HR Administration Suite"}</span>
          </h3>
          <p className="text-xs text-gray-400">
            {lang === "id" 
              ? "Kelola rincian posisi lowongan pekerjaan aktif PT Fas Technology Solutions dan tinjau aplikasi kandidat masuk." 
              : "Manage active job positions at PT Fas Technology Solutions and evaluate candidate submissions."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            disabled={loading}
            className="p-2.5 rounded-xl border border-blue-100 hover:bg-brand-light text-brand-dark transition duration-150 cursor-pointer"
            title={lang === "id" ? "Segarkan Data" : "Refresh Data"}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={() => setShowAddJob(true)}
            className="px-4 py-2.5 bg-brand-dark hover:bg-brand-accent text-white hover:text-brand-dark rounded-xl font-extrabold text-xs transition duration-300 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === "id" ? "Buka Lowongan" : "Add Position"}</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs Selector */}
      <div className="flex border-b border-blue-50 gap-4 text-sm font-bold">
        <button
          onClick={() => setActiveSubTab("applications")}
          className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === "applications"
              ? "border-brand-accent text-brand-dark"
              : "border-transparent text-gray-400 hover:text-brand-navy"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{lang === "id" ? "Pelamar Masuk" : "Job Applicants"}</span>
          <span className="px-1.5 py-0.5 rounded-full bg-brand-light border border-blue-50 text-[10px] text-gray-500 font-extrabold">
            {apps.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab("jobs")}
          className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === "jobs"
              ? "border-brand-accent text-brand-dark"
              : "border-transparent text-gray-400 hover:text-brand-navy"
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>{lang === "id" ? "Daftar Lowongan" : "Open Positions"}</span>
          <span className="px-1.5 py-0.5 rounded-full bg-brand-light border border-blue-50 text-[10px] text-gray-500 font-extrabold">
            {jobs.length}
          </span>
        </button>
      </div>

      {/* Main Switcher */}
      {loading ? (
        <div className="py-24 text-center">
          <RefreshCw className="w-8 h-8 text-brand-accent animate-spin mx-auto mb-2" />
          <p className="text-xs text-gray-400 font-bold">{lang === "id" ? "Memuat berkas karir..." : "Syncing career records..."}</p>
        </div>
      ) : activeSubTab === "jobs" ? (
        
        /* 1. JOBS LISTING SUB-TAB */
        <div className="space-y-4">
          {jobs.length === 0 ? (
            <div className="text-center py-16 bg-brand-light/35 border border-blue-50 rounded-2xl">
              <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-xs font-bold text-gray-400">
                {lang === "id" ? "Belum ada lowongan pekerjaan dibuka." : "No open job postings exist."}
              </p>
            </div>
          ) : (
            <div className="border border-blue-50 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-brand-dark text-white uppercase font-black text-[10px] tracking-wider">
                      <th className="py-3 px-4">{lang === "id" ? "Nama Posisi" : "Role"}</th>
                      <th className="py-3 px-4">{lang === "id" ? "Divisi" : "Division"}</th>
                      <th className="py-3 px-4">{lang === "id" ? "Tipe" : "Type"}</th>
                      <th className="py-3 px-4">{lang === "id" ? "Gaji" : "Salary Spec"}</th>
                      <th className="py-3 px-4">{lang === "id" ? "Status Publik" : "Publish State"}</th>
                      <th className="py-3 px-4 text-center">{lang === "id" ? "Tindakan" : "Actions"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-50 font-medium">
                    {jobs.map((job) => (
                      <tr key={job.id} className="hover:bg-brand-light/20 transition duration-150">
                        <td className="py-4 px-4">
                          <div className="font-extrabold text-brand-dark">{job.title[lang]}</div>
                          <div className="text-[10px] text-gray-400 font-bold">{job.department[lang]}</div>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="font-bold px-2 py-1 text-[10px] rounded-lg bg-brand-light border border-blue-100 text-brand-dark">
                            {job.division}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-semibold text-gray-600">{job.type}</td>
                        <td className="py-4 px-4 font-mono text-[11px] text-gray-500">{job.salary[lang]}</td>
                        <td className="py-4 px-4">
                          <button
                            onClick={() => handleToggleJobActive(job.id, job.active)}
                            className="flex items-center gap-1 cursor-pointer"
                          >
                            {job.active ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-150">
                                <Check className="w-3.5 h-3.5" />
                                <span>Active</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-50 text-gray-400 border border-gray-150">
                                <X className="w-3.5 h-3.5" />
                                <span>Draft/Inactive</span>
                              </span>
                            )}
                          </button>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <button
                            onClick={() => handleDeleteJob(job.id)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-500 rounded-lg border border-rose-100 cursor-pointer transition"
                            title="Hapus Lowongan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        
        /* 2. APPLICATIONS SUB-TAB */
        <div className="space-y-4">
          {apps.length === 0 ? (
            <div className="text-center py-16 bg-brand-light/35 border border-blue-50 rounded-2xl">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-xs font-bold text-gray-400">
                {lang === "id" ? "Belum ada pelamar baru mendaftar." : "No job submissions exist yet."}
              </p>
            </div>
          ) : (
            <div className="border border-blue-50 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-brand-dark text-white uppercase font-black text-[10px] tracking-wider">
                      <th className="py-3 px-4">{lang === "id" ? "Pelamar" : "Candidate"}</th>
                      <th className="py-3 px-4">{lang === "id" ? "Pekerjaan" : "Applied Position"}</th>
                      <th className="py-3 px-4">{lang === "id" ? "Tanggal Kirim" : "Date Filed"}</th>
                      <th className="py-3 px-4">{lang === "id" ? "Status Evaluasi" : "Audit Status"}</th>
                      <th className="py-3 px-4 text-center">{lang === "id" ? "Kelola" : "Moderate"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-50 font-medium">
                    {apps.map((app) => (
                      <tr key={app.id} className="hover:bg-brand-light/20 transition duration-150">
                        <td className="py-4 px-4">
                          <div className="font-extrabold text-brand-dark">{app.name}</div>
                          <div className="text-[10px] text-gray-400 font-semibold">{app.email}</div>
                        </td>
                        <td className="py-4 px-4 font-bold text-brand-navy">{app.job_title}</td>
                        <td className="py-4 px-4 whitespace-nowrap text-gray-500 font-mono">
                          {new Date(app.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-4">{getStatusBadge(app.status)}</td>
                        <td className="py-4 px-4 text-center">
                          <button
                            onClick={() => setViewApp(app)}
                            className="px-3 py-1.5 bg-brand-light hover:bg-brand-accent text-brand-dark border border-blue-100 rounded-xl font-bold text-[10px] flex items-center gap-1 cursor-pointer mx-auto transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{lang === "id" ? "Detail" : "Review"}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL VIEW candidate details */}
      {viewApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/65 backdrop-blur-sm">
          <div className="bg-white border border-blue-100 rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="bg-brand-dark text-white p-6 sm:p-8 flex justify-between items-start border-b border-brand-navy">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-brand-accent uppercase tracking-widest block">
                  CANDIDATE DOSSIER
                </span>
                <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                  {viewApp.name}
                </h3>
                <p className="text-xs text-gray-300">
                  {lang === "id" ? `Melamar Posisi: ${viewApp.job_title}` : `Applicant for: ${viewApp.job_title}`}
                </p>
              </div>

              <button
                onClick={() => setViewApp(null)}
                className="p-2 bg-white/5 border border-white/10 hover:bg-white/15 rounded-xl cursor-pointer text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scroll Content */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-grow">
              
              {/* Contact Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-brand-light/35 p-4 rounded-2xl border border-blue-50 text-xs">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-brand-accent shrink-0" />
                  <div>
                    <span className="text-gray-400 block text-[9px] uppercase tracking-wider">Email Address</span>
                    <strong className="text-brand-dark text-[11px] font-mono">{viewApp.email}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-brand-accent shrink-0" />
                  <div>
                    <span className="text-gray-400 block text-[9px] uppercase tracking-wider">Phone Number</span>
                    <strong className="text-brand-dark text-[11px] font-mono">{viewApp.phone}</strong>
                  </div>
                </div>

                {viewApp.linkedin_url && (
                  <div className="flex items-center gap-2.5">
                    <Linkedin className="w-4 h-4 text-brand-accent shrink-0" />
                    <div>
                      <span className="text-gray-400 block text-[9px] uppercase tracking-wider">LinkedIn Profile</span>
                      <a 
                        href={viewApp.linkedin_url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-brand-navy hover:text-brand-accent font-bold hover:underline inline-flex items-center gap-1 text-[11px]"
                      >
                        <span>Open LinkedIn</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                )}

                {viewApp.portfolio_url && (
                  <div className="flex items-center gap-2.5">
                    <Briefcase className="w-4 h-4 text-brand-accent shrink-0" />
                    <div>
                      <span className="text-gray-400 block text-[9px] uppercase tracking-wider">Resume & Portfolio URL</span>
                      <a 
                        href={viewApp.portfolio_url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-brand-navy hover:text-brand-accent font-bold hover:underline inline-flex items-center gap-1 text-[11px]"
                      >
                        <span>Open Document Link</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Cover Letter */}
              <div className="space-y-2">
                <span className="text-xs font-black text-gray-400 uppercase tracking-wider block">
                  {lang === "id" ? "SURAT PENGANTAR (COVER LETTER)" : "COVER LETTER & STATEMENT"}
                </span>
                <div className="p-5 bg-brand-light/20 border border-blue-50 rounded-2xl text-xs sm:text-sm text-gray-600 font-sans leading-relaxed whitespace-pre-wrap">
                  {viewApp.cover_letter}
                </div>
              </div>

              {/* Application Status actions */}
              <div className="space-y-3 pt-4 border-t border-blue-50">
                <span className="text-xs font-black text-gray-400 uppercase tracking-wider block">
                  {lang === "id" ? "MODERASI STATUS PELAMAR" : "CANDIDATE EVALUATION ACTIONS"}
                </span>
                
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleUpdateAppStatus(viewApp.id, "reviewed")}
                    className={`px-3.5 py-2.5 rounded-xl border font-bold text-xs cursor-pointer transition ${
                      viewApp.status === "reviewed"
                        ? "bg-sky-50 border-sky-150 text-sky-700 font-black"
                        : "border-blue-100 text-gray-500 hover:bg-brand-light"
                    }`}
                  >
                    Mark Reviewed
                  </button>
                  <button
                    onClick={() => handleUpdateAppStatus(viewApp.id, "interview")}
                    className={`px-3.5 py-2.5 rounded-xl border font-bold text-xs cursor-pointer transition ${
                      viewApp.status === "interview"
                        ? "bg-purple-50 border-purple-150 text-purple-700 font-black"
                        : "border-blue-100 text-gray-500 hover:bg-brand-light"
                    }`}
                  >
                    Schedule Interview
                  </button>
                  <button
                    onClick={() => handleUpdateAppStatus(viewApp.id, "accepted")}
                    className={`px-3.5 py-2.5 rounded-xl border font-bold text-xs cursor-pointer transition ${
                      viewApp.status === "accepted"
                        ? "bg-emerald-50 border-emerald-150 text-emerald-700 font-black"
                        : "border-blue-100 text-gray-500 hover:bg-brand-light"
                    }`}
                  >
                    Accept Candidate
                  </button>
                  <button
                    onClick={() => handleUpdateAppStatus(viewApp.id, "rejected")}
                    className={`px-3.5 py-2.5 rounded-xl border font-bold text-xs cursor-pointer transition ${
                      viewApp.status === "rejected"
                        ? "bg-rose-50 border-rose-150 text-rose-700 font-black"
                        : "border-blue-100 text-gray-500 hover:bg-brand-light"
                    }`}
                  >
                    Reject Candidate
                  </button>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="bg-brand-light/50 px-6 py-4.5 border-t border-blue-50 flex justify-end text-[10px] font-bold text-gray-400 font-mono tracking-wider">
              <span>PT Fas Technology Solutions AUDIT ID: {viewApp.id}</span>
            </div>

          </div>
        </div>
      )}

      {/* DIALOG FOR ADDING OPEN ROLES */}
      {showAddJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/65 backdrop-blur-sm">
          <div className="bg-white border border-blue-100 rounded-[2.5rem] w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            
            <div className="bg-brand-dark text-white p-6 flex justify-between items-start border-b border-brand-navy">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-brand-accent uppercase tracking-widest block">
                  HR RECRUITMENT CREATION
                </span>
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-white">
                  {lang === "id" ? "Buka Lowongan Kerja Baru" : "Publish New Job Position"}
                </h3>
              </div>
              <button
                onClick={() => setShowAddJob(false)}
                className="p-2 bg-white/5 border border-white/10 hover:bg-white/15 rounded-xl cursor-pointer text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddJobSubmit} className="flex-grow overflow-y-auto p-6 sm:p-8 space-y-5">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Title (ID) */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Nama Peran (Indonesian) *</label>
                  <input
                    type="text" required placeholder="e.g. Insinyur Perangkat Lunak Utama"
                    value={newJobForm.title_id}
                    onChange={(e) => setNewJobForm({ ...newJobForm, title_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 text-xs font-semibold"
                  />
                </div>

                {/* Title (EN) */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Job Title (English) *</label>
                  <input
                    type="text" required placeholder="e.g. Lead Software Engineer"
                    value={newJobForm.title_en}
                    onChange={(e) => setNewJobForm({ ...newJobForm, title_en: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 text-xs font-semibold"
                  />
                </div>

                {/* Dept (ID) */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Departemen (Indonesian) *</label>
                  <input
                    type="text" required placeholder="e.g. Rekayasa Perangkat Lunak"
                    value={newJobForm.dept_id}
                    onChange={(e) => setNewJobForm({ ...newJobForm, dept_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 text-xs font-semibold"
                  />
                </div>

                {/* Dept (EN) */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Department (English) *</label>
                  <input
                    type="text" required placeholder="e.g. Software Engineering"
                    value={newJobForm.dept_en}
                    onChange={(e) => setNewJobForm({ ...newJobForm, dept_en: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 text-xs font-semibold"
                  />
                </div>

                {/* Division */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Divisi Internal PT Fas Technology Solutions</label>
                  <select
                    value={newJobForm.division}
                    onChange={(e) => setNewJobForm({ ...newJobForm, division: e.target.value as any })}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-100 text-xs font-bold"
                  >
                    <option value="HEDRA">HEDRA (GovTech)</option>
                    <option value="4&6 Studio">4&6 Studio (Creative & Web)</option>
                    <option value="Core Engineering">Core Engineering</option>
                  </select>
                </div>

                {/* Job Type */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Employment Type</label>
                  <select
                    value={newJobForm.type}
                    onChange={(e) => setNewJobForm({ ...newJobForm, type: e.target.value as any })}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-100 text-xs font-bold"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>

                {/* Salary (ID) */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Kisaran Gaji (Indonesian)</label>
                  <input
                    type="text" placeholder="e.g. Rp 15.000.000 - Rp 20.000.000"
                    value={newJobForm.salary_id}
                    onChange={(e) => setNewJobForm({ ...newJobForm, salary_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 text-xs font-semibold"
                  />
                </div>

                {/* Salary (EN) */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Salary Range (English)</label>
                  <input
                    type="text" placeholder="e.g. IDR 15,000,000 - IDR 20,000,000"
                    value={newJobForm.salary_en}
                    onChange={(e) => setNewJobForm({ ...newJobForm, salary_en: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 text-xs font-semibold"
                  />
                </div>

              </div>

              {/* Description ID */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Ringkasan Deskripsi Pekerjaan (Indonesian) *</label>
                <textarea
                  required rows={2}
                  value={newJobForm.desc_id}
                  onChange={(e) => setNewJobForm({ ...newJobForm, desc_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 text-xs font-medium"
                />
              </div>

              {/* Description EN */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Job Summary Description (English) *</label>
                <textarea
                  required rows={2}
                  value={newJobForm.desc_en}
                  onChange={(e) => setNewJobForm({ ...newJobForm, desc_en: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 text-xs font-medium"
                />
              </div>

              {/* Requirements ID */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Persyaratan / Kualifikasi (Indonesian - baris baru per item) *</label>
                <textarea
                  required rows={3}
                  placeholder="Menguasai React & TypeScript&#10;Pengalaman minimal 3 tahun&#10;Lulusan S1 Informatika"
                  value={newJobForm.req_id_str}
                  onChange={(e) => setNewJobForm({ ...newJobForm, req_id_str: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 text-xs font-mono"
                />
              </div>

              {/* Requirements EN */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Requirements / Qualifications (English - new line per item) *</label>
                <textarea
                  required rows={3}
                  placeholder="Proficient in React & TypeScript&#10;Minimum 3 years experience&#10;Bachelor's Degree in CS"
                  value={newJobForm.req_en_str}
                  onChange={(e) => setNewJobForm({ ...newJobForm, req_en_str: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 text-xs font-mono"
                />
              </div>

              {/* Responsibilities ID */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Tanggung Jawab Utama (Indonesian - baris baru per item) *</label>
                <textarea
                  required rows={3}
                  placeholder="Mengembangkan antarmuka responsif&#10;Berkolaborasi dengan UI/UX Designer&#10;Menulis test case otomatis"
                  value={newJobForm.resp_id_str}
                  onChange={(e) => setNewJobForm({ ...newJobForm, resp_id_str: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 text-xs font-mono"
                />
              </div>

              {/* Responsibilities EN */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Key Responsibilities (English - new line per item) *</label>
                <textarea
                  required rows={3}
                  placeholder="Develop responsive frontends&#10;Collaborate with UI/UX Designers&#10;Write automated test cases"
                  value={newJobForm.resp_en_str}
                  onChange={(e) => setNewJobForm({ ...newJobForm, resp_en_str: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 text-xs font-mono"
                />
              </div>

              <div className="pt-4 border-t border-blue-50 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddJob(false)}
                  className="px-5 py-3 rounded-xl border border-blue-100 hover:bg-brand-light text-brand-dark text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-brand-dark hover:bg-brand-accent text-white hover:text-brand-dark rounded-xl text-xs font-extrabold cursor-pointer"
                >
                  {submitting ? "Publishing..." : "Publish Position"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
