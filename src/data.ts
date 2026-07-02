export interface KBLIEntry {
  code: string;
  title: { id: string; en: string };
  description: { id: string; en: string };
}

export interface AgileStage {
  step: string;
  title: { id: string; en: string };
  desc: { id: string; en: string };
}

export interface CompetencyPoint {
  title: { id: string; en: string };
  desc: { id: string; en: string };
}

export const kbliData: KBLIEntry[] = [
  {
    code: "62019",
    title: {
      id: "Aktivitas Pemrograman Komputer Lainnya",
      en: "Other Computer Programming Activities"
    },
    description: {
      id: "Pengembangan perangkat lunak kustom, aplikasi mobile (iOS & Android), web portal interaktif, serta integrasi sistem API tingkat lanjut.",
      en: "Development of custom software, mobile applications (iOS & Android), interactive web portals, and advanced API systems integration."
    }
  },
  {
    code: "62029",
    title: {
      id: "Aktivitas Konsultasi & Manajemen Fasilitas Komputer",
      en: "Other Computer Consultancy & Computer Facilities Management"
    },
    description: {
      id: "Layanan konsultasi arsitektur cloud, audit keamanan siber (security assessment), serta perancangan infrastruktur IT perusahaan.",
      en: "Cloud architecture consulting, cybersecurity audit (security assessment), and enterprise IT infrastructure planning services."
    }
  },
  {
    code: "62090",
    title: {
      id: "Aktivitas Teknologi Informasi & Jasa Komputer Lainnya",
      en: "Other Information Technology & Computer Service Activities"
    },
    description: {
      id: "Implementasi solusi Artificial Intelligence (AI) khusus, otomasi proses bisnis (RPA), analitik data pintar, dan sistem Internet of Things (IoT).",
      en: "Implementation of custom Artificial Intelligence (AI) solutions, robotic process automation (RPA), smart data analytics, and Internet of Things (IoT) systems."
    }
  },
  {
    code: "63111",
    title: {
      id: "Aktivitas Pengolahan Data & Layanan Hosting",
      en: "Data Processing Activities & Hosting Services"
    },
    description: {
      id: "Manajemen database skala besar, migrasi data berbasis cloud, visualisasi data, serta penyediaan layanan komputasi awan terkelola.",
      en: "Large-scale database management, cloud-based data migration, data visualization, and provision of managed cloud computing services."
    }
  },
  {
    code: "58200",
    title: {
      id: "Penerbitan Peranti Lunak (SaaS)",
      en: "Software Publishing (SaaS)"
    },
    description: {
      id: "Penerbitan, lisensi, dan distribusi produk Software-as-a-Service (SaaS) siap pakai untuk manajemen instansi, e-office, dan administrasi.",
      en: "Publishing, licensing, and distribution of ready-to-use Software-as-a-Service (SaaS) platforms for public administration, e-offices, and team collaboration."
    }
  }
];

export const agileStages: AgileStage[] = [
  {
    step: "01",
    title: {
      id: "Discovery & Riset",
      en: "Discovery & Research"
    },
    desc: {
      id: "Kami mengidentifikasi tantangan utama bisnis Anda, menganalisis kebutuhan pengguna, dan menyusun spesifikasi teknis serta project roadmap yang matang.",
      en: "We identify your primary business challenges, analyze user needs, and map out solid technical specifications and a structured project roadmap."
    }
  },
  {
    step: "02",
    title: {
      id: "Desain UI/UX",
      en: "UI/UX Design"
    },
    desc: {
      id: "Tim desainer kami merancang tata letak ergonomis, wireframe interaktif, dan desain visual antarmuka berkualitas tinggi dengan pendekatan human-centered.",
      en: "Our design experts craft ergonomic layouts, interactive wireframes, and beautiful, high-fidelity interfaces following human-centered design principles."
    }
  },
  {
    step: "03",
    title: {
      id: "Rekayasa Perangkat Lunak",
      en: "Software Engineering"
    },
    desc: {
      id: "Menggunakan metodologi Agile Scrum, tim developer menulis kode yang bersih, terdokumentasi dengan baik, modular, aman, serta siap diskalakan.",
      en: "Using the Agile Scrum methodology, our developers write clean, modular, secure, and highly scalable code with comprehensive documentation."
    }
  },
  {
    step: "04",
    title: {
      id: "Jaminan Kualitas (QA)",
      en: "Quality Assurance & Testing"
    },
    desc: {
      id: "Setiap modul melalui pengujian fungsionalitas, performa beban, uji coba kegunaan, dan uji penetrasi keamanan siber (security penetration testing).",
      en: "Every module undergoes rigorous functionality testing, load-performance checks, usability evaluations, and security penetration assessments."
    }
  },
  {
    step: "05",
    title: {
      id: "Deployment & Dukungan",
      en: "Deployment & Support"
    },
    desc: {
      id: "Sistem diluncurkan dengan aman ke server produksi (Cloud/On-Premise) disertai pelatihan staf dan dukungan pemeliharaan sistem secara proaktif.",
      en: "The system is securely deployed to production servers (Cloud/On-Premises), backed by staff training and proactive maintenance protocols."
    }
  }
];

export const competencies: CompetencyPoint[] = [
  {
    title: {
      id: "Keahlian Teknologi Mutakhir",
      en: "Cutting-Edge Technological Mastery"
    },
    desc: {
      id: "Kami menguasai AI generatif, cloud native architectures, dan keamanan siber terbaik untuk menjaga kelangsungan bisnis Anda.",
      en: "We excel in generative AI integration, cloud-native architectures, and robust cybersecurity guidelines to future-proof your enterprises."
    }
  },
  {
    title: {
      id: "Kepatuhan Hukum & Standar KBLI",
      en: "Legal Compliance & KBLI Standards"
    },
    desc: {
      id: "PT Fas Technology Solutions beroperasi dengan legalitas lengkap di bawah KBLI resmi, memastikan kepatuhan tata kelola hukum Indonesia secara total.",
      en: "PT Fas Technology Solutions operates with comprehensive, fully compliant legality under official KBLI codes, ensuring pristine Indonesian corporate governance."
    }
  },
  {
    title: {
      id: "Pendekatan Solutif Spesifik",
      en: "Tailored Solution-Driven Approach"
    },
    desc: {
      id: "Kami tidak menduplikasi template; setiap produk disesuaikan dengan tantangan nyata operasional dan sasaran bisnis unik Anda.",
      en: "We do not replicate generic templates; every product is custom-architected around your unique operational struggles and business objectives."
    }
  },
  {
    title: {
      id: "Transparansi Kerja Penuh",
      en: "Total Delivery Transparency"
    },
    desc: {
      id: "Nikmati ketenangan pikiran melalui pemantauan sprint berkala, laporan log kemajuan, dan komunikasi langsung dua arah secara berkala.",
      en: "Experience absolute peace of mind with scheduled sprint reviews, progress logs, and responsive, direct communications."
    }
  }
];

export const translations = {
  id: {
    navHome: "Beranda",
    navAbout: "Tentang Kami",
    navPhilosophy: "Filosofi & Nilai",
    navKbli: "Bidang Usaha",
    navAgile: "Metodologi",
    navContact: "Kontak",
    tagline: "Membangun Masa Depan Digital Melalui Inovasi Tanpa Batas",
    heroButton: "Konsultasikan Solusi Anda",
    heroSub: "PT Fas Technology Solutions berkomitmen menghadirkan keunggulan rekayasa teknologi, transformasi cerdas, dan efisiensi sistem informasi terintegrasi.",
    prefaceTitle: "Kata Pengantar Direksi",
    prefaceSubtitle: "Komitmen Kami Terhadap Kemajuan Teknologi",
    prefaceQuote: "Teknologi bukan sekadar alat, melainkan jembatan menuju transformasi yang bermakna. Kami hadir untuk memastikan transformasi tersebut berkelanjutan, berdaya guna tinggi, dan inklusif.",
    prefaceAuthor: "Fadhil Ahmad Syamil, M.T.",
    prefaceRole: "Direktur Utama, PT Fas Technology Solutions",
    aboutTitle: "Tentang PT Fas Technology Solutions",
    aboutSubtitle: "Inovator Solusi Digital Terintegrasi di Indonesia",
    aboutText: "Kami adalah firma rekayasa teknologi yang berdedikasi tinggi untuk merancang, mengimplementasikan, dan mengelola solusi digital strategis. Kami melayani berbagai industri, mulai dari sistem tata kelola pemerintahan hingga ekosistem kreatif swasta, memberikan keunggulan kompetitif di era kecerdasan buatan dan komputasi awan.",
    aboutDivisionTitle: "Lini Bisnis Utama",
    visionTitle: "Visi Kami",
    visionText: "Menjadi mitra transformasi digital terdepan berskala nasional dan global yang menginspirasi kemajuan melalui rekayasa teknologi berkualitas tinggi, inovasi tanpa henti, dan integritas tinggi.",
    missionTitle: "Misi Kami",
    philTitle: "Filosofi F.A.S",
    philSubtitle: "Pilar Utama Setiap Langkah Inovasi Kami",
    philMotto: "Motto Perusahaan: Build. Innovate. Inspire.",
    kbliTitle: "Bidang Usaha & Legalitas",
    kbliSubtitle: "Klasifikasi Baku Lapangan Usaha Indonesia (KBLI) Resmi PT Fas Technology Solutions",
    kbliTableCode: "Kode KBLI",
    kbliTableTitle: "Aktivitas Usaha",
    kbliTableDesc: "Implementasi & Cakupan Layanan",
    agileTitle: "Metodologi Agile & Keunggulan Kami",
    agileSubtitle: "Proses Terstruktur, Solusi Teruji, dan Keandalan Mutlak",
    agileHeader: "5 Langkah Metodologi Agile",
    compHeader: "Mengapa Memilih Kami?",
    contactTitle: "Hubungi Kami",
    contactSubtitle: "Mari Wujudkan Inovasi Teknologi Bersama",
    contactFormName: "Nama Lengkap",
    contactFormEmail: "Alamat Email",
    contactFormSubject: "Kebutuhan Layanan / Subjek",
    contactFormMessage: "Pesan atau Deskripsi Kebutuhan",
    contactFormSubmit: "Kirim Pesan WhatsApp",
    contactSuccess: "Pesan disiapkan! Anda akan dialihkan ke WhatsApp.",
    contactInfoTitle: "Informasi Kantor",
    contactAddress: "Alamat Kantor Utama",
    contactHours: "Jam Operasional",
    contactHoursVal: "Senin - Jumat: 09:00 - 18:00 WIB",
    contactPhone: "Telepon / WhatsApp",
    contactEmail: "Email Resmi",
    footerCopyright: "© 2026 PT Fas Technology Solutions. Hak Cipta Dilindungi Undang-Undang.",
    footerTagline: "Mitra Transformasi Digital Terpercaya Anda.",
    hedraSubtitle: "Public Sector Technology & GovTech Solutions",
    hedraDesc: "Berfokus secara mendalam pada tata kelola birokrasi, digitalisasi layanan administrasi publik, e-government, serta integrasi satu data pintar untuk instansi pemerintah pusat maupun daerah.",
    studioSubtitle: "Software Engineering & Creative Studio",
    studioDesc: "Menggabungkan seni desain visual dengan kecanggihan rekayasa backend, merancang aplikasi mobile modern, situs web interaktif performa tinggi, sistem cerdas berbasis AI, serta cloud setup.",
    testimonialsTitle: "Testimoni Klien",
    testimonialsSubtitle: "Kepercayaan dan Kepuasan dari Mitra Strategis Kami"
  },
  en: {
    navHome: "Home",
    navAbout: "About Us",
    navPhilosophy: "Philosophy",
    navKbli: "Business Fields",
    navAgile: "Methodology",
    navContact: "Contact",
    tagline: "Building the Digital Future Through Boundless Innovation",
    heroButton: "Consult Your Solution",
    heroSub: "PT Fas Technology Solutions is committed to delivering excellence in technological engineering, smart transformation, and integrated information systems.",
    prefaceTitle: "Director's Message",
    prefaceSubtitle: "Our Lifelong Commitment to Technological Progress",
    prefaceQuote: "Technology is not merely a tool; it is a bridge to meaningful transformation. We exist to ensure that this transformation is sustainable, high-performing, and inclusive.",
    prefaceAuthor: "Fadhil Ahmad Syamil, M.T.",
    prefaceRole: "President Director, PT Fas Technology Solutions",
    aboutTitle: "About PT Fas Technology Solutions",
    aboutSubtitle: "Indonesia's Integrated Digital Solutions Innovator",
    aboutText: "We are a technology engineering firm dedicated to designing, implementing, and managing strategic digital solutions. Serving a diverse range of sectors from public administration systems to private creative ecosystems, we deliver exceptional competitive advantages in the era of AI and cloud computing.",
    aboutDivisionTitle: "Core Business Lines",
    visionTitle: "Our Vision",
    visionText: "To be the leading digital transformation partner at national and global scales, inspiring progress through top-tier technological engineering, ceaseless innovation, and high integrity.",
    missionTitle: "Our Mission",
    philTitle: "F.A.S Philosophy",
    philSubtitle: "The Cornerstones of Our Innovative Journey",
    philMotto: "Corporate Motto: Build. Innovate. Inspire.",
    kbliTitle: "Business Fields & Legal Compliance",
    kbliSubtitle: "Official Indonesian Standard Industrial Classification (KBLI) of PT Fas Technology Solutions",
    kbliTableCode: "KBLI Code",
    kbliTableTitle: "Business Activity",
    kbliTableDesc: "Implementation & Service Scope",
    agileTitle: "Agile Methodology & Competitive Advantages",
    agileSubtitle: "Structured Process, Tested Solutions, and Absolute Reliability",
    agileHeader: "5-Step Agile Development",
    compHeader: "Why Choose Us?",
    contactTitle: "Contact Us",
    contactSubtitle: "Let's Shape the Technological Landscape Together",
    contactFormName: "Full Name",
    contactFormEmail: "Email Address",
    contactFormSubject: "Service Needed / Subject",
    contactFormMessage: "Message or Project Brief",
    contactFormSubmit: "Send WhatsApp Message",
    contactSuccess: "Message prepared! Redirecting to WhatsApp.",
    contactInfoTitle: "Office Information",
    contactAddress: "Main Office Address",
    contactHours: "Operational Hours",
    contactHoursVal: "Monday - Friday: 09:00 AM - 06:00 PM (GMT+7)",
    contactPhone: "Telephone / WhatsApp",
    contactEmail: "Official Email",
    footerCopyright: "© 2026 PT Fas Technology Solutions. All Rights Reserved.",
    footerTagline: "Your Trusted Digital Transformation Partner.",
    hedraSubtitle: "Public Sector Technology & GovTech Solutions",
    hedraDesc: "Dedicating services specifically to bureaucratic governance, public service modernization, e-government, and smart unified data integration for central and regional government bodies.",
    studioSubtitle: "Software Engineering & Creative Studio",
    studioDesc: "Combining visual artistry with state-of-the-art backend performance, developing modern mobile apps, highly performant interactive websites, smart AI modules, and custom cloud architecture.",
    testimonialsTitle: "Client Testimonials",
    testimonialsSubtitle: "Trust and Satisfaction from Our Strategic Partners"
  }
};

export interface Testimonial {
  id: number;
  name: string;
  role: {
    id: string;
    en: string;
  };
  company: string;
  logoType: "gov" | "tech" | "corp";
  feedback: {
    id: string;
    en: string;
  };
}

export const testimonialsData: Testimonial[] = [
  {
    id: 1,
    name: "Ir. H. Hermawan Saputra, M.Si.",
    role: {
      id: "Kepala Bidang Layanan e-Government",
      en: "Head of e-Government Services Department"
    },
    company: "Dinas Komunikasi dan Informatika Provinsi",
    logoType: "gov",
    feedback: {
      id: "Kolaborasi dengan PT Fas Technology Solutions dalam merancang sistem Satu Data Terintegrasi sangat luar biasa. Tim mereka sangat responsif, memahami kompleksitas tata kelola birokrasi, dan menghadirkan solusi yang sangat aman serta mudah digunakan oleh jajaran aparatur sipil negara.",
      en: "Our collaboration with PT Fas Technology Solutions in designing the Integrated Unified Data platform was outstanding. Their team is exceptionally responsive, understands complex bureaucratic governance workflows, and delivered a highly secure and incredibly intuitive platform for our public sector officers."
    }
  },
  {
    id: 2,
    name: "Adrian Pratama",
    role: {
      id: "Chief Technology Officer",
      en: "Chief Technology Officer"
    },
    company: "Nusa Digital Logistics",
    logoType: "tech",
    feedback: {
      id: "Membangun sistem pelacakan armada real-time dan manajemen pergudangan cerdas bersama Fas Studio memberikan dampak efisiensi hingga 35%. Arsitektur cloud-native yang mereka rancang sangat stabil dan siap menghadapi lonjakan trafik tinggi.",
      en: "Building our real-time fleet tracking and intelligent warehouse management system with Fas Studio drove operational efficiency by 35%. The cloud-native architecture they designed is rock-solid and scale-ready for high traffic spikes."
    }
  },
  {
    id: 3,
    name: "Kartika Sari, MBA",
    role: {
      id: "Direktur Operasional",
      en: "Director of Operations"
    },
    company: "Sinergi Retail Nusantara",
    logoType: "corp",
    feedback: {
      id: "Fas Technology Solutions merombak seluruh sistem ERP internal kami dengan mulus. Pendekatan metodologi Agile mereka membuat proses transisi sistem berjalan tanpa mengganggu operasional harian. Layanan purnajual dan dukungan tim teknis sangat patut diacungi jempol.",
      en: "Fas Technology Solutions seamlessly overhauled our entire internal ERP system. Their Agile methodology ensured a smooth transition with absolutely zero interruption to daily retail operations. Their post-launch support and technical expertise are highly commendable."
    }
  }
];

export interface HostingProduct {
  id: string;
  type: "cloud" | "vps" | "cpanel";
  nameId: string;
  nameEn: string;
  space: string;
  db?: string;
  limit?: string;
  cpu?: string;
  ram?: string;
  priceNum: number;
  priceId: string;
  priceEn: string;
  descId: string;
  descEn: string;
  isPopular?: boolean;
}

export const hostingProductsData: HostingProduct[] = [
  // Cloud Hosting
  {
    id: "startup",
    type: "cloud",
    nameId: "Startup Cloud",
    nameEn: "Startup Cloud",
    space: "2 GB SSD",
    db: "MySQL",
    priceNum: 29000,
    priceId: "Rp 29k/bln",
    priceEn: "IDR 29k/mo",
    descId: "Sangat cocok untuk blog kecil & portfolio.",
    descEn: "Ideal for small blogs & personal portfolios."
  },
  {
    id: "business",
    type: "cloud",
    nameId: "Business Cloud",
    nameEn: "Business Cloud",
    space: "10 GB NVMe",
    db: "Unlimited",
    priceNum: 79000,
    priceId: "Rp 79k/bln",
    priceEn: "IDR 79k/mo",
    descId: "Paling populer untuk toko online & bisnis.",
    descEn: "Most popular choice for e-commerce & corporate sites.",
    isPopular: true
  },
  {
    id: "enterprise",
    type: "cloud",
    nameId: "Enterprise Cloud",
    nameEn: "Enterprise Cloud",
    space: "Unlimited",
    db: "Dedicated",
    priceNum: 149000,
    priceId: "Rp 149k/bln",
    priceEn: "IDR 149k/mo",
    descId: "Solusi optimal untuk trafik skala tinggi.",
    descEn: "Optimal solution for heavy high-traffic apps."
  },
  // KVM VPS
  {
    id: "vps-starter",
    type: "vps",
    nameId: "KVM VPS Starter",
    nameEn: "KVM VPS Starter",
    space: "40 GB NVMe",
    cpu: "1 Core vCPU",
    ram: "2 GB",
    priceNum: 99000,
    priceId: "Rp 99k/bln",
    priceEn: "IDR 99k/mo",
    descId: "Virtual Private Server tangguh untuk pengembang web pemula.",
    descEn: "Robust developer server for testing and micro-services."
  },
  {
    id: "vps-pro",
    type: "vps",
    nameId: "KVM VPS Professional",
    nameEn: "KVM VPS Professional",
    space: "80 GB NVMe",
    cpu: "2 Core vCPU",
    ram: "4 GB",
    priceNum: 199000,
    priceId: "Rp 199k/bln",
    priceEn: "IDR 199k/mo",
    descId: "Sangat direkomendasikan untuk beban aplikasi production stabil.",
    descEn: "Highly recommended for stable production applications with high IO."
  },
  // cPanel Shared
  {
    id: "cpanel-starter",
    type: "cpanel",
    nameId: "cPanel Shared Starter",
    nameEn: "cPanel Shared Starter",
    space: "10 GB NVMe",
    limit: "5 Akun cPanel",
    priceNum: 49000,
    priceId: "Rp 49k/bln",
    priceEn: "IDR 49k/mo",
    descId: "Shared hosting premium dengan control panel nomor satu di dunia.",
    descEn: "Premium shared hosting powered by the world's standard control panel."
  },
  {
    id: "cpanel-agency",
    type: "cpanel",
    nameId: "cPanel Reseller Agency",
    nameEn: "cPanel Reseller Agency",
    space: "100 GB NVMe",
    limit: "50 Akun cPanel",
    priceNum: 199000,
    priceId: "Rp 199k/bln",
    priceEn: "IDR 199k/mo",
    descId: "Paket reseller hosting WHM luar biasa untuk Web Agency & Freelancer.",
    descEn: "WHM reseller capabilities to run your independent white-label hosting business."
  }
];
