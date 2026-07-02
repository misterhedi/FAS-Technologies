import React, { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  DollarSign, 
  Award, 
  CheckCircle2, 
  ChevronRight, 
  Send, 
  FileText, 
  Globe, 
  Search, 
  Building2, 
  Users, 
  CheckCircle, 
  ArrowLeft,
  ChevronDown,
  Info,
  Calendar,
  XCircle,
  AlertCircle,
  Loader2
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

interface CareersViewProps {
  lang: "id" | "en";
}

export default function CareersView({ lang }: CareersViewProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDivision, setSelectedDivision] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  
  // Selected Job for details / applying
  const [activeJob, setActiveJob] = useState<Job | null>(null);
  const [showApplyForm, setShowApplyForm] = useState(false);

  // Application Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    linkedin_url: "",
    portfolio_url: "",
    cover_letter: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  // Status Checking State
  const [careersTab, setCareersTab] = useState<"positions" | "check-status">("positions");
  const [trackAppId, setTrackAppId] = useState("");
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingResult, setTrackingResult] = useState<any>(null);
  const [trackingError, setTrackingError] = useState<string | null>(null);

  const handleTrackStatus = async (appIdToTrack?: string) => {
    const queryId = appIdToTrack !== undefined ? appIdToTrack : trackAppId.trim();
    if (!queryId) return;

    setTrackingLoading(true);
    setTrackingError(null);
    setTrackingResult(null);

    try {
      const res = await fetch(`/api/applications/${encodeURIComponent(queryId)}`);
      if (res.ok) {
        const data = await res.json();
        setTrackingResult(data);
      } else {
        const errData = await res.json().catch(() => ({}));
        setTrackingError(errData.message || (lang === "id" ? "Lamaran dengan ID tersebut tidak ditemukan." : "Application with the specified ID was not found."));
      }
    } catch (err) {
      console.error(err);
      setTrackingError(lang === "id" ? "Terjadi kesalahan sistem saat melacak status." : "A system error occurred while retrieving status.");
    } finally {
      setTrackingLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/jobs");
      if (res.ok) {
        const data = await res.json();
        setJobs(data);
      }
    } catch (err) {
      console.error("Failed to load jobs", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeJob) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          job_id: activeJob.id,
          job_title: activeJob.title[lang],
          ...formData
        })
      });

      if (res.ok) {
        const data = await res.json();
        setSubmitSuccess(data.application.id);
        setFormData({
          name: "",
          email: "",
          phone: "",
          linkedin_url: "",
          portfolio_url: "",
          cover_letter: ""
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // Filter open positions
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = 
      job.title[lang].toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.department[lang].toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description[lang].toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDivision = selectedDivision === "all" || job.division === selectedDivision;
    const matchesType = selectedType === "all" || job.type === selectedType;

    return matchesSearch && matchesDivision && matchesType;
  });

  const getDivisionBadgeColor = (division: string) => {
    switch (division) {
      case "HEDRA":
        return "bg-amber-50 border border-amber-150 text-amber-700";
      case "4&6 Studio":
        return "bg-purple-50 border border-purple-150 text-purple-700";
      default:
        return "bg-sky-50 border border-sky-150 text-sky-700";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 space-y-12">
      
      {/* Intro Banner */}
      <div className="text-center space-y-4 max-w-3xl mx-auto mb-16" id="careers-intro-banner">
        <span className="text-xs sm:text-sm font-semibold text-brand-accent tracking-[0.2em] uppercase font-mono block">
          {lang === "id" ? "GABUNG BERSAMA KAMI" : "JOIN THE TEAM"}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-brand-dark tracking-tight">
          {lang === "id" ? "Bangun Masa Depan Teknologi Sektor Publik" : "Build the Future of Smart Governance"}
        </h1>
        <p className="text-sm sm:text-base text-gray-500 max-w-xl mx-auto leading-relaxed">
          {lang === "id" 
            ? "Mulai perjalanan karir profesional Anda di PT Fas Technology Solutions. Kolaborasi bersama talenta terbaik untuk berinovasi tanpa batas." 
            : "Kickstart your professional journey at PT Fas Technology Solutions. Collaborate with top talents to create impactful, modern digital solutions."}
        </p>
      </div>

      {/* Careers Sub-Views using AnimatePresence */}
      <AnimatePresence mode="wait">
        {!activeJob ? (
          
          /* VIEW 1: JOBS LISTING */
          <motion.div
            key="jobs-list"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="space-y-8"
          >
            {/* Tabs Selector */}
            <div className="flex justify-center border-b border-blue-50 pb-px mb-8">
              <div className="flex space-x-8">
                <button
                  onClick={() => setCareersTab("positions")}
                  className={`pb-4 text-sm font-extrabold border-b-2 transition-all cursor-pointer ${
                    careersTab === "positions"
                      ? "border-brand-accent text-brand-dark"
                      : "border-transparent text-gray-400 hover:text-brand-dark"
                  }`}
                >
                  {lang === "id" ? "Lowongan Aktif" : "Open Positions"}
                </button>
                <button
                  onClick={() => setCareersTab("check-status")}
                  className={`pb-4 text-sm font-extrabold border-b-2 transition-all cursor-pointer ${
                    careersTab === "check-status"
                      ? "border-brand-accent text-brand-dark"
                      : "border-transparent text-gray-400 hover:text-brand-dark"
                  }`}
                >
                  {lang === "id" ? "Cek Status Lamaran" : "Check Application Status"}
                </button>
              </div>
            </div>

            {careersTab === "positions" ? (
              <>
                {/* Search & Filter Controls */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-white border border-blue-50 p-5 rounded-3xl shadow-sm">
                  
                  {/* Search Bar */}
                  <div className="relative md:col-span-6">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder={lang === "id" ? "Cari peran atau departemen..." : "Search positions or roles..."}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-blue-100 bg-brand-light/25 focus:bg-white focus:ring-1 focus:ring-brand-accent focus:outline-none transition-all text-xs font-semibold"
                    />
                  </div>

                  {/* Division Select */}
                  <div className="md:col-span-3">
                    <select
                      value={selectedDivision}
                      onChange={(e) => setSelectedDivision(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-blue-100 bg-brand-light/25 text-xs font-bold focus:bg-white focus:outline-none cursor-pointer"
                    >
                      <option value="all">{lang === "id" ? "Semua Divisi" : "All Divisions"}</option>
                      <option value="HEDRA">HEDRA (GovTech)</option>
                      <option value="4&6 Studio">4&6 Studio</option>
                      <option value="Core Engineering">Core Engineering</option>
                    </select>
                  </div>

                  {/* Employment Type Select */}
                  <div className="md:col-span-3">
                    <select
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-blue-100 bg-brand-light/25 text-xs font-bold focus:bg-white focus:outline-none cursor-pointer"
                    >
                      <option value="all">{lang === "id" ? "Semua Jenis" : "All Types"}</option>
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                    </select>
                  </div>

                </div>

                {/* Jobs Display Area */}
                {loading ? (
                  <div className="py-24 text-center">
                    <div className="w-8 h-8 border-2 border-brand-accent border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-xs font-bold text-gray-400">
                      {lang === "id" ? "Memuat lowongan pekerjaan..." : "Retrieving open positions..."}
                    </p>
                  </div>
                ) : filteredJobs.length === 0 ? (
                  <div className="bg-white border border-blue-50 rounded-[2rem] p-16 text-center space-y-4 shadow-sm">
                    <Briefcase className="w-12 h-12 text-gray-300 mx-auto" />
                    <h3 className="font-display font-bold text-lg text-brand-dark">
                      {lang === "id" ? "Tidak Ada Lowongan yang Cocok" : "No Positions Found"}
                    </h3>
                    <p className="text-xs text-gray-400 max-w-sm mx-auto">
                      {lang === "id" 
                        ? "Coba sesuaikan kata kunci pencarian Anda atau filter divisi." 
                        : "Try adjusting your search query or selecting a different division filter."}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="open-positions-grid">
                    {filteredJobs.map((job) => (
                      <div
                        key={job.id}
                        className="bg-white border border-blue-50 rounded-[2rem] p-6.5 hover:border-brand-accent/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group cursor-pointer"
                        onClick={() => {
                          setActiveJob(job);
                          setShowApplyForm(false);
                          setSubmitSuccess(null);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <div className="space-y-4">
                          {/* Meta Tags */}
                          <div className="flex flex-wrap gap-2 items-center justify-between">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getDivisionBadgeColor(job.division)}`}>
                              {job.division}
                            </span>
                            <span className="text-[10px] font-mono text-gray-400 font-bold flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{job.type}</span>
                            </span>
                          </div>

                          {/* Title & Dept */}
                          <div className="space-y-1">
                            <h3 className="font-display font-extrabold text-lg text-brand-dark group-hover:text-brand-accent transition-colors">
                              {job.title[lang]}
                            </h3>
                            <p className="text-xs font-bold text-gray-400">
                              {job.department[lang]}
                            </p>
                          </div>

                          {/* Brief description */}
                          <p className="text-xs sm:text-sm text-gray-500 leading-relaxed font-sans line-clamp-2">
                            {job.description[lang]}
                          </p>
                        </div>

                        {/* Bottom Specs and Action */}
                        <div className="mt-6 pt-4 border-t border-blue-50/50 flex items-center justify-between">
                          <div className="space-y-0.5">
                            <span className="text-[9px] uppercase font-mono tracking-widest text-gray-400 block">{lang === "id" ? "Pengalaman" : "Experience"}</span>
                            <span className="text-xs font-bold text-brand-navy">{job.experience[lang]}</span>
                          </div>
                          
                          <button className="flex items-center gap-1.5 text-xs font-black text-brand-accent group-hover:translate-x-1.5 transition-transform">
                            <span>{lang === "id" ? "Lihat Detail" : "View Position"}</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              /* TRACKING VIEW CONTAINER */
              <div className="space-y-8 max-w-3xl mx-auto animate-fadeIn" id="check-application-status-panel">
                {/* Search card */}
                <div className="bg-white border border-blue-50 rounded-[2rem] p-8 shadow-sm space-y-6">
                  <div className="space-y-2">
                    <h2 className="font-display font-extrabold text-xl text-brand-dark">
                      {lang === "id" ? "Lacak Kemajuan Lamaran Anda" : "Track Your Application Progress"}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                      {lang === "id" 
                        ? "Masukkan Kode Registrasi Pelamar Anda (contoh: app-1719920192-3482) yang Anda dapatkan saat menyelesaikan proses lamaran." 
                        : "Please enter your Applicant Registration Code (e.g., app-1719920192-3482) received upon submitting your application."}
                    </p>
                  </div>

                  {/* input bar */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      placeholder="app-xxxxxxxxxx-xxxx"
                      value={trackAppId}
                      onChange={(e) => setTrackAppId(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && trackAppId.trim()) {
                          handleTrackStatus();
                        }
                      }}
                      className="flex-1 px-4 py-3 rounded-xl border border-blue-100 bg-brand-light/25 focus:bg-white focus:ring-1 focus:ring-brand-accent focus:outline-none text-xs font-mono font-bold tracking-wider"
                    />
                    <button
                      onClick={() => handleTrackStatus()}
                      disabled={trackingLoading || !trackAppId.trim()}
                      className="px-6 py-3 bg-brand-dark hover:bg-brand-accent hover:text-brand-dark text-white disabled:bg-gray-200 disabled:text-gray-400 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer shrink-0"
                    >
                      {trackingLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{lang === "id" ? "Periksa Status" : "Query Status"}</span>
                    </button>
                  </div>
                </div>

                {/* Results Area */}
                {trackingLoading && (
                  <div className="py-12 text-center bg-white border border-blue-50 rounded-[2rem] p-8 shadow-sm">
                    <div className="w-8 h-8 border-2 border-brand-accent border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-xs font-bold text-gray-400">
                      {lang === "id" ? "Menghubungi server HR..." : "Connecting to HR repository..."}
                    </p>
                  </div>
                )}

                {trackingError && (
                  <div className="bg-rose-50/50 border border-rose-100 rounded-[2rem] p-8 text-center space-y-3 shadow-sm">
                    <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
                    <h3 className="font-display font-bold text-sm text-brand-dark">
                      {lang === "id" ? "Pencarian Tidak Berhasil" : "Tracking Query Failed"}
                    </h3>
                    <p className="text-xs text-rose-700 max-w-sm mx-auto leading-relaxed font-semibold">
                      {trackingError}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {lang === "id" 
                        ? "Pastikan format ID tepat dan tidak ada karakter yang terpotong." 
                        : "Verify that the ID string was pasted correctly without any missing characters."}
                    </p>
                  </div>
                )}

                {trackingResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                  >
                    {/* Information summary card */}
                    <div className="bg-white border border-blue-50 rounded-[2rem] p-8 shadow-md space-y-6">
                      
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-blue-50/50">
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest block">
                            {lang === "id" ? "Informasi Pelamar" : "Candidate Dossier"}
                          </span>
                          <h3 className="font-display font-extrabold text-lg text-brand-dark">
                            {trackingResult.name}
                          </h3>
                          <p className="text-xs text-gray-500 font-medium">
                            {trackingResult.email} &middot; {trackingResult.phone}
                          </p>
                        </div>

                        {/* Status Badge */}
                        <div>
                          {(() => {
                            const status = trackingResult.status;
                            switch (status) {
                              case "pending":
                                return (
                                  <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-gray-100 text-gray-700 border border-gray-200 inline-flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-gray-500 animate-pulse"></span>
                                    <span>{lang === "id" ? "Menunggu Ulasan" : "Pending Review"}</span>
                                  </span>
                                );
                              case "reviewed":
                                return (
                                  <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-100 inline-flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                                    <span>{lang === "id" ? "Berkas Diulas" : "Document Reviewed"}</span>
                                  </span>
                                );
                              case "interview":
                                return (
                                  <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-100 inline-flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce"></span>
                                    <span>{lang === "id" ? "Tahap Wawancara" : "Interview Stage"}</span>
                                  </span>
                                );
                              case "rejected":
                                return (
                                  <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-100 inline-flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                                    <span>{lang === "id" ? "Belum Sesuai" : "Declined"}</span>
                                  </span>
                                );
                              case "accepted":
                                return (
                                  <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-100 inline-flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                                    <span>{lang === "id" ? "Diterima / Penawaran" : "Accepted / Offer"}</span>
                                  </span>
                                );
                              default:
                                return (
                                  <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-gray-100 text-gray-700 border border-gray-200">
                                    {status}
                                  </span>
                                );
                            }
                          })()}
                        </div>
                      </div>

                      {/* Position Details row */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="bg-brand-light/35 p-4 rounded-xl space-y-1">
                          <span className="text-gray-400 block text-[9px] uppercase tracking-wider font-mono font-bold">
                            {lang === "id" ? "POSISI YANG DILAMAR" : "APPLIED POSITION"}
                          </span>
                          <strong className="text-brand-dark text-sm flex items-center gap-1.5">
                            <Briefcase className="w-4 h-4 text-brand-accent shrink-0" />
                            <span>{trackingResult.job_title}</span>
                          </strong>
                        </div>

                        <div className="bg-brand-light/35 p-4 rounded-xl space-y-1">
                          <span className="text-gray-400 block text-[9px] uppercase tracking-wider font-mono font-bold">
                            {lang === "id" ? "TANGGAL PENDAFTARAN" : "SUBMISSION DATE"}
                          </span>
                          <strong className="text-brand-dark text-sm flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-brand-accent shrink-0" />
                            <span>{new Date(trackingResult.created_at).toLocaleDateString(lang === "id" ? "id-ID" : "en-US", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}</span>
                          </strong>
                        </div>
                      </div>

                      {/* Visual Lifecycle Stepper */}
                      <div className="pt-4 space-y-6">
                        <h4 className="font-display font-extrabold text-sm text-brand-dark">
                          {lang === "id" ? "Tahapan Evaluasi Rekrutmen" : "Recruitment Pipeline Steps"}
                        </h4>

                        {/* Stepper block list */}
                        <div className="space-y-6 font-sans">
                          {(() => {
                            const status = trackingResult.status;
                            const isPending = status === "pending";
                            const isReviewed = status === "reviewed";
                            const isInterview = status === "interview";
                            const isAccepted = status === "accepted";
                            const isRejected = status === "rejected";

                            const steps = [
                              {
                                key: "submitted",
                                label_id: "Lamaran Diterima",
                                label_en: "Application Received",
                                desc_id: "Berkas lamaran dan portfolio Anda berhasil terdaftar di sistem rekrutmen kami.",
                                desc_en: "Your resume and portfolios are securely registered in our talent database.",
                                completed: true,
                                active: isPending,
                              },
                              {
                                key: "reviewed",
                                label_id: "Seleksi Berkas & CV",
                                label_en: "Resume & CV Screening",
                                desc_id: !isPending 
                                  ? "Saringan berkas selesai. Tim rekrutmen kami telah selesai meninjau CV & portofolio Anda." 
                                  : "CV dan portofolio Anda sedang diulas secara mendalam oleh tim HR & Lead Division.",
                                desc_en: !isPending 
                                  ? "Resume assessment completed. Our recruitment squad has finished reviewing your skills." 
                                  : "Your background and portfolio are being reviewed relative to team requirements.",
                                completed: !isPending,
                                active: isPending,
                              },
                              {
                                key: "interview",
                                label_id: "Wawancara Kompetensi",
                                label_en: "Competency & HR Interview",
                                desc_id: isAccepted
                                  ? "Sesi wawancara teknis dan HR telah selesai dilaksanakan."
                                  : isInterview
                                  ? "Selamat! Anda lolos ke tahap wawancara. Tim rekrutmen kami telah mengirimkan undangan penjadwalan via email."
                                  : isRejected
                                  ? "Proses dihentikan sebelum tahap wawancara."
                                  : "Tahap wawancara akan dijadwalkan jika seleksi administrasi Anda dinyatakan lolos.",
                                desc_en: isAccepted
                                  ? "Competency assessment and HR interview loops completed."
                                  : isInterview
                                  ? "Congratulations! You are selected for interviews. Our recruiter has reached out via email to schedule your session."
                                  : isRejected
                                  ? "Process discontinued prior to competency interview loops."
                                  : "Interviews will be unlocked and coordinated once document screening yields positive results.",
                                completed: isAccepted,
                                active: isInterview,
                              },
                              {
                                key: "decision",
                                label_id: "Keputusan Final",
                                label_en: "Final Hiring Decision",
                                desc_id: isAccepted
                                  ? "Selamat! Anda secara resmi terpilih dan menerima penawaran bergabung bersama PT Fas Technology Solutions."
                                  : isRejected
                                  ? "Terima kasih atas partisipasi Anda. Kami belum dapat melanjutkan aplikasi Anda ke tahap berikutnya saat ini."
                                  : "Keputusan akhir akan dirilis setelah seluruh rangkaian proses wawancara rampung dievaluasi.",
                                desc_en: isAccepted
                                  ? "Congratulations! You have successfully cleared all benchmarks and received our official job offer."
                                  : isRejected
                                  ? "Thank you for your interest. We are going ahead with other candidates who closer match current requirements."
                                  : "The final determination is published after concluding technical reviews and interviewer consensus.",
                                completed: isAccepted || isRejected,
                                active: isAccepted || isRejected,
                              }
                            ];

                            return steps.map((step, idx) => {
                              let circleBg = "bg-gray-50 border-gray-200 text-gray-400";
                              let icon = <span className="text-xs font-bold">{idx + 1}</span>;

                              if (step.completed) {
                                if (step.key === "decision" && isRejected) {
                                  circleBg = "bg-rose-100 border-rose-300 text-rose-600";
                                  icon = <XCircle className="w-4.5 h-4.5" />;
                                } else {
                                  circleBg = "bg-emerald-100 border-emerald-300 text-emerald-600";
                                  icon = <CheckCircle2 className="w-4.5 h-4.5 shrink-0" />;
                                }
                              } else if (step.active) {
                                circleBg = "bg-brand-accent/20 border-brand-accent text-brand-dark font-extrabold";
                              }

                              return (
                                <div key={step.key} className="flex gap-4">
                                  <div className="flex flex-col items-center shrink-0">
                                    <div className={`w-8 h-8 rounded-full border flex items-center justify-center ${circleBg}`}>
                                      {icon}
                                    </div>
                                    {idx < steps.length - 1 && (
                                      <div className={`w-0.5 flex-1 min-h-[40px] my-1 ${
                                        step.completed && steps[idx + 1].completed 
                                          ? "bg-emerald-500" 
                                          : step.completed && steps[idx+1].active
                                          ? "bg-brand-accent"
                                          : "bg-gray-200"
                                      }`} />
                                    )}
                                  </div>

                                  <div className="space-y-1 pt-1">
                                    <h5 className={`text-sm font-bold ${step.active ? "text-brand-dark" : "text-gray-500"}`}>
                                      {lang === "id" ? step.label_id : step.label_en}
                                    </h5>
                                    <p className="text-xs text-gray-500 leading-relaxed font-sans">
                                      {lang === "id" ? step.desc_id : step.desc_en}
                                    </p>
                                  </div>
                                </div>
                              );
                            });
                          })()}
                        </div>
                      </div>

                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        ) : (
          
          /* VIEW 2: JOB DETAILS & APPLICATION FORM */
          <motion.div
            key="job-details"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="space-y-8"
          >
            {/* Back Button */}
            <div>
              <button
                onClick={() => {
                  setActiveJob(null);
                  setShowApplyForm(false);
                  setSubmitSuccess(null);
                }}
                className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-xl border border-blue-100 hover:bg-brand-light text-brand-dark transition-all duration-150 text-xs font-extrabold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{lang === "id" ? "Kembali ke Lowongan" : "Back to All Openings"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Job Details Panel (7 columns if applying, or full if not) */}
              <div className={`${showApplyForm ? "lg:col-span-7" : "lg:col-span-12"} space-y-8`}>
                
                {/* Header Card */}
                <div className="bg-brand-dark text-white rounded-[2rem] p-8 sm:p-10 border border-brand-navy shadow-lg space-y-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/5 rounded-full blur-2xl"></div>
                  
                  <div className="flex flex-wrap gap-2 items-center justify-between">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getDivisionBadgeColor(activeJob.division)}`}>
                      {activeJob.division}
                    </span>
                    <span className="text-[10px] font-mono text-gray-300 font-bold bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg">
                      {activeJob.type}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
                      {activeJob.title[lang]}
                    </h2>
                    <p className="text-xs sm:text-sm font-semibold text-brand-accent font-mono uppercase tracking-wider">
                      {activeJob.department[lang]}
                    </p>
                  </div>

                  {/* Quick specs horizontal list */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/10 text-xs font-sans">
                    <div className="space-y-1">
                      <span className="text-gray-400 block text-[10px] uppercase tracking-wider">{lang === "id" ? "Lokasi" : "Location"}</span>
                      <strong className="text-white flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                        <span>{activeJob.location[lang]}</span>
                      </strong>
                    </div>
                    
                    <div className="space-y-1">
                      <span className="text-gray-400 block text-[10px] uppercase tracking-wider">{lang === "id" ? "Pengalaman" : "Experience"}</span>
                      <strong className="text-white flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                        <span>{activeJob.experience[lang]}</span>
                      </strong>
                    </div>

                    <div className="space-y-1">
                      <span className="text-gray-400 block text-[10px] uppercase tracking-wider">{lang === "id" ? "Kisaran Gaji" : "Salary Range"}</span>
                      <strong className="text-white flex items-center gap-1">
                        <DollarSign className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                        <span>{activeJob.salary[lang]}</span>
                      </strong>
                    </div>

                    <div className="space-y-1">
                      <span className="text-gray-400 block text-[10px] uppercase tracking-wider">{lang === "id" ? "Ditayangkan" : "Posted"}</span>
                      <strong className="text-white flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                        <span>{new Date(activeJob.created_at).toLocaleDateString()}</span>
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Job Description Card */}
                <div className="bg-white border border-blue-50 rounded-[2rem] p-8 shadow-sm space-y-6">
                  
                  {/* Overview */}
                  <div className="space-y-3">
                    <h3 className="font-display font-extrabold text-lg text-brand-dark">
                      {lang === "id" ? "Ringkasan Peran" : "Role Overview"}
                    </h3>
                    <p className="text-sm text-gray-500 leading-relaxed font-sans">
                      {activeJob.description[lang]}
                    </p>
                  </div>

                  {/* Requirements List */}
                  <div className="space-y-4 pt-4 border-t border-blue-50">
                    <h3 className="font-display font-extrabold text-lg text-brand-dark">
                      {lang === "id" ? "Persyaratan Pekerjaan" : "Requirements"}
                    </h3>
                    <ul className="space-y-3 font-sans text-sm text-gray-600">
                      {activeJob.requirements[lang].map((reqLine, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4.5 h-4.5 text-brand-accent shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{reqLine}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Responsibilities List */}
                  <div className="space-y-4 pt-4 border-t border-blue-50">
                    <h3 className="font-display font-extrabold text-lg text-brand-dark">
                      {lang === "id" ? "Tanggung Jawab Utama" : "Key Responsibilities"}
                    </h3>
                    <ul className="space-y-3 font-sans text-sm text-gray-600">
                      {activeJob.responsibilities[lang].map((respLine, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <div className="w-5 h-5 rounded-lg bg-brand-light border border-blue-100 flex items-center justify-center font-mono font-bold text-[10px] text-brand-dark shrink-0 mt-0.5">
                            {idx + 1}
                          </div>
                          <span className="leading-relaxed">{respLine}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Banner (If not already showing form) */}
                  {!showApplyForm && (
                    <div className="pt-6 border-t border-blue-50 flex flex-col sm:flex-row items-center justify-between gap-4 bg-brand-light/20 p-5 rounded-2xl">
                      <div className="space-y-1 text-center sm:text-left">
                        <h4 className="font-display font-bold text-sm text-brand-dark">
                          {lang === "id" ? "Tertarik dengan posisi ini?" : "Interested in this opening?"}
                        </h4>
                        <p className="text-xs text-gray-400">
                          {lang === "id" ? "Kirim lamaran Anda sekarang melalui formulir digital terintegrasi." : "Send your resume and cover letter via our secure application portal."}
                        </p>
                      </div>

                      <button
                        onClick={() => setShowApplyForm(true)}
                        className="px-6 py-3.5 bg-brand-dark hover:bg-brand-accent hover:text-brand-dark text-white rounded-xl font-extrabold text-xs transition duration-300 shadow-md cursor-pointer shrink-0"
                      >
                        {lang === "id" ? "Lamar Pekerjaan Ini" : "Apply for Job"}
                      </button>
                    </div>
                  )}

                </div>

              </div>

              {/* Integrated Application Form Panel (5 columns) */}
              {showApplyForm && (
                <div className="lg:col-span-5 bg-white border border-blue-50 rounded-[2rem] p-6.5 sm:p-8 shadow-md space-y-6 lg:sticky lg:top-24" id="application-form-panel">
                  
                  <div className="space-y-1 pb-4 border-b border-blue-50">
                    <h3 className="font-display font-extrabold text-lg text-brand-dark flex items-center gap-2">
                      <FileText className="w-5 h-5 text-brand-accent" />
                      <span>{lang === "id" ? "Formulir Lamaran" : "Application Form"}</span>
                    </h3>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      {lang === "id" 
                        ? `Kirim lamaran resmi untuk posisi ${activeJob.title[lang]}` 
                        : `Apply securely for ${activeJob.title[lang]}`}
                    </p>
                  </div>

                  <AnimatePresence mode="wait">
                    {!submitSuccess ? (
                      
                      /* APPLY FORM */
                      <motion.form
                        key="apply-form"
                        onSubmit={handleApplySubmit}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="space-y-4"
                      >
                        {/* Name Input */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">{lang === "id" ? "Nama Lengkap" : "Full Name"} *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. John Doe"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 bg-brand-light/20 focus:bg-white focus:border-brand-accent focus:outline-none transition-all text-xs font-semibold"
                          />
                        </div>

                        {/* Email Input */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">{lang === "id" ? "Alamat Email" : "Email Address"} *</label>
                          <input
                            type="email"
                            required
                            placeholder="john@company.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 bg-brand-light/20 focus:bg-white focus:border-brand-accent focus:outline-none transition-all text-xs font-semibold"
                          />
                        </div>

                        {/* Phone Input */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">{lang === "id" ? "Nomor Telepon" : "Phone Number"} *</label>
                          <input
                            type="tel"
                            required
                            placeholder="e.g. +62 812-3456-7890"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 bg-brand-light/20 focus:bg-white focus:border-brand-accent focus:outline-none transition-all text-xs font-semibold"
                          />
                        </div>

                        {/* LinkedIn URL */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">LinkedIn URL</label>
                          <input
                            type="url"
                            placeholder="https://linkedin.com/in/username"
                            value={formData.linkedin_url}
                            onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 bg-brand-light/20 focus:bg-white focus:border-brand-accent focus:outline-none transition-all text-xs font-semibold"
                          />
                        </div>

                        {/* Portfolio or Resume Link */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">{lang === "id" ? "Tautan Portfolio / Resume" : "Resume / Portfolio URL"} *</label>
                          <input
                            type="url"
                            required
                            placeholder="https://myportfolio.com or Google Drive link"
                            value={formData.portfolio_url}
                            onChange={(e) => setFormData({ ...formData, portfolio_url: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 bg-brand-light/20 focus:bg-white focus:border-brand-accent focus:outline-none transition-all text-xs font-semibold"
                          />
                        </div>

                        {/* Cover Letter / Pitch */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">{lang === "id" ? "Surat Pengantar & Pitch Singkat" : "Cover Letter & Short Pitch"} *</label>
                          <textarea
                            required
                            rows={4}
                            placeholder={lang === "id" ? "Beritahu kami mengapa Anda cocok untuk peran ini..." : "Tell us why you are a perfect fit for this position..."}
                            value={formData.cover_letter}
                            onChange={(e) => setFormData({ ...formData, cover_letter: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-blue-100 bg-brand-light/20 focus:bg-white focus:border-brand-accent focus:outline-none transition-all text-xs font-semibold"
                          ></textarea>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-2">
                          <button
                            type="submit"
                            disabled={submitting}
                            className="w-full py-3.5 bg-brand-dark hover:bg-brand-accent hover:text-brand-dark text-white rounded-xl font-extrabold text-xs transition duration-300 shadow-md cursor-pointer flex items-center justify-center gap-2"
                          >
                            <Send className="w-4 h-4" />
                            <span>{submitting ? (lang === "id" ? "Mengirimkan..." : "Submitting...") : (lang === "id" ? "Kirim Lamaran" : "Submit Application")}</span>
                          </button>
                        </div>

                        <div className="flex items-start gap-2 bg-blue-50/50 border border-blue-100 p-3 rounded-xl text-[10px] text-gray-500 font-medium">
                          <Info className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
                          <p className="leading-relaxed">
                            {lang === "id" 
                              ? "Data lamaran Anda aman dan akan diproses secara transparan oleh tim HR & Lead Division PT Fas Technology Solutions." 
                              : "Your credentials are safe and will be audited transparently by PT Fas Technology Solutions HR & lead teams."}
                          </p>
                        </div>

                      </motion.form>
                    ) : (
                      
                      /* SUCCESS VIEW */
                      <motion.div
                        key="success-screen"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-center py-8 space-y-6"
                      >
                        <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-150 flex items-center justify-center mx-auto shadow-inner">
                          <CheckCircle className="w-8 h-8" />
                        </div>

                        <div className="space-y-2">
                          <h4 className="font-display font-extrabold text-lg text-brand-dark">
                            {lang === "id" ? "Lamaran Berhasil Dikirim!" : "Application Submitted!"}
                          </h4>
                          <p className="text-xs text-gray-500 leading-relaxed max-w-sm mx-auto">
                            {lang === "id" 
                              ? "Terima kasih telah melamar. Aplikasi Anda telah terdaftar dalam database HR audit PT Fas Technology Solutions." 
                              : "Thank you for applying. Your application was successfully logged in our administrative HR system."}
                          </p>
                        </div>

                        {/* tracking ID box */}
                        <div className="bg-brand-light border border-blue-100 p-4 rounded-2xl space-y-1">
                          <span className="text-[10px] font-mono font-semibold text-gray-400 uppercase tracking-widest block">
                            {lang === "id" ? "KODE REGISTRASI PELAMAR" : "APPLICANT REGISTRATION CODE"}
                          </span>
                          <span className="font-mono font-extrabold text-sm text-brand-dark tracking-wider block">
                            {submitSuccess}
                          </span>
                        </div>

                        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                          <button
                            onClick={() => {
                              const code = submitSuccess || "";
                              setTrackAppId(code);
                              setCareersTab("check-status");
                              setActiveJob(null);
                              setShowApplyForm(false);
                              setSubmitSuccess(null);
                              handleTrackStatus(code);
                            }}
                            className="px-6 py-2.5 bg-brand-dark hover:bg-brand-accent hover:text-brand-dark text-white rounded-xl text-xs font-extrabold transition cursor-pointer"
                          >
                            {lang === "id" ? "Lacak Status Lamaran" : "Track Application Status"}
                          </button>
                          <button
                            onClick={() => {
                              setActiveJob(null);
                              setShowApplyForm(false);
                              setSubmitSuccess(null);
                            }}
                            className="px-6 py-2.5 border border-blue-100 hover:bg-brand-light text-brand-dark rounded-xl text-xs font-extrabold transition cursor-pointer"
                          >
                            {lang === "id" ? "Kembali ke Beranda Karir" : "Back to Careers Home"}
                          </button>
                        </div>

                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>
              )}

            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
