import fs from "fs";
import path from "path";

const DB_PATH = path.join(process.cwd(), "database.json");

export interface Article {
  id: string;
  title: { id: string; en: string };
  slug: string;
  excerpt: { id: string; en: string };
  content: { id: string; en: string };
  featured_image: string;
  category_id: string;
  author: string;
  status: "published" | "draft";
  views: number;
  tags: string[];
  comments: Comment[];
  created_at: string;
}

export interface Comment {
  id: string;
  name: string;
  email: string;
  text: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: { id: string; en: string };
  slug: string;
  description: { id: string; en: string };
  price: number;
  stock: number;
  type: "service" | "software";
  featured_image: string;
  status: "active" | "inactive";
  created_at: string;
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  user_email: string;
  customer_name: string;
  order_number: string;
  total: number;
  status: "Pending" | "Paid" | "Completed" | "Cancelled";
  payment_method: string;
  items: OrderItem[];
  licenses: string[];
  created_at: string;
}

export interface TestimonialItem {
  id: string;
  client_name: string;
  role: { id: string; en: string };
  company: string;
  logoType: "gov" | "tech" | "corp";
  feedback: { id: string; en: string };
  rating: number;
  status: "visible" | "hidden";
}

export interface FaqItem {
  id: string;
  question: { id: string; en: string };
  answer: { id: string; en: string };
  category: { id: string; en: string };
  iconName: string;
  order: number;
}

export interface HeroSlide {
  id: string;
  title: { id: string; en: string };
  subtitle: { id: string; en: string };
  button_text: { id: string; en: string };
  button_url: string;
  image_url: string;
  order: number;
  status: "active" | "inactive";
}

export interface CashflowTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: "income" | "expense";
  category: string; // e.g., "Product Sale", "Consulting", "Server Cost", "Office Rent", "Salary", "Operational", "Marketing", "Other"
  description: string;
  amount: number;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  user_email: string;
  user_name: string;
  user_role: string;
  action: string;
  details: string;
  severity: "info" | "warning" | "danger" | "success";
}

export interface DatabaseSchema {
  articles: Article[];
  categories: { id: string; name: { id: string; en: string } }[];
  products: Product[];
  orders: Order[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  heroSlides: HeroSlide[];
  subscribers: string[];
  settings: Record<string, any>;
  users: any[];
  cashflow: CashflowTransaction[];
  activityLogs: ActivityLog[];
}

const initialDB: DatabaseSchema = {
  users: [
    { email: "superadmin@fas.com", name: "Super Admin", role: "Super Admin", password: "password123", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150" },
    { email: "admin@fas.com", name: "Rian Prasetya", role: "Admin", password: "password123", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150" },
    { email: "editor@fas.com", name: "Dewi Lestari", role: "Editor", password: "password123", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150" },
    { email: "cs@fas.com", name: "Andi Wijaya", role: "Customer Service", password: "password123", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150" },
    { email: "customer@fas.com", name: "Budi Santoso", role: "Customer", password: "password123", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150" }
  ],
  categories: [
    { id: "cat-1", name: { id: "GovTech & e-Government", en: "GovTech & e-Government" } },
    { id: "cat-2", name: { id: "Rekayasa Perangkat Lunak", en: "Software Engineering" } },
    { id: "cat-3", name: { id: "Keamanan Siber", en: "Cybersecurity" } },
    { id: "cat-4", name: { id: "Komputasi Awan", en: "Cloud & Infrastructure" } }
  ],
  articles: [
    {
      id: "art-1",
      title: {
        id: "Transformasi Digital Sektor Publik: Tantangan dan Solusi Terkini",
        en: "Digital Transformation in the Public Sector: Challenges and Modern Solutions"
      },
      slug: "transformasi-digital-sektor-publik",
      excerpt: {
        id: "Ketahui bagaimana teknologi informasi merestrukturisasi sistem birokrasi pemerintahan menjadi lebih transparan, responsif, dan berbasis data terpadu.",
        en: "Learn how information technology restructures bureaucratic government systems to be transparent, responsive, and driven by integrated data."
      },
      content: {
        id: "### Tantangan dan Solusi Digitalisasi Pemerintahan\n\nDi era globalisasi saat ini, ekspektasi masyarakat terhadap kecepatan dan kemudahan akses layanan publik terus meningkat secara drastis. Birokrasi konvensional yang identik dengan proses panjang, tumpang tindih regulasi, serta tumpukan kertas administratif kini menghadapi tuntutan transformasi digital mutlak.\n\n#### 1. Tantangan Silo Data (Data Silo)\nSalah satu hambatan terbesar dalam instansi pemerintah adalah silo data, di mana setiap kementerian atau dinas mengelola pusat datanya sendiri tanpa adanya interoperabilitas. Akibatnya, sinkronisasi data kependudukan atau bantuan sosial sering kali tidak akurat.\n\n#### 2. Keamanan Informasi dan Data Pribadi\nDengan digitalisasi layanan publik, ancaman serangan siber (cybersecurity threats) seperti ransomware dan pembobolan database meningkat. Keamanan sistem harus dirancang dengan pendekatan zero-trust.\n\n#### 3. Solusi Terpadu: HEDRA Platform\nPT FAS Technologies menghadirkan **HEDRA**, sebuah platform pintar e-government yang mengintegrasikan layanan administrasi publik, kependudukan, serta portal pengaduan warga secara satu pintu. Dengan API terstandardisasi, platform ini menjamin integrasi tanpa hambatan antar unit kerja.",
        en: "### Challenges and Solutions of Government Digitalization\n\nIn today's globalized era, public expectations for swift and seamless access to public services are surging. Conventional bureaucracies characterized by long processing times, overlapping regulations, and paper piles are under absolute pressure to transform.\n\n#### 1. The Challenge of Data Silos\nOne of the greatest bottlenecks in government institutions is data silos, where each ministry or department manages its own data center without any interoperability. Consequently, synchronizing population records or social assistance statistics is prone to error.\n\n#### 2. Information Security and Personal Data Protection\nWith the digitalization of public portals, cybersecurity threats such as ransomware and database breaches escalate. Systems must be designed with a zero-trust model.\n\n#### 3. Unified Solution: HEDRA Platform\nPT FAS Technologies introduces **HEDRA**, an intelligent e-government platform that unifies public administration, municipal registration, and citizen reporting portals under a single gateway. Powered by standardized API engines, this platform ensures seamless integration across municipal divisions."
      },
      featured_image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800",
      category_id: "cat-1",
      author: "Dewi Lestari",
      status: "published",
      views: 342,
      tags: ["GovTech", "Satu Data", "e-Gov"],
      comments: [
        { id: "c-1", name: "Ahmad Yani", email: "ahmad@gmail.com", text: "Artikel yang sangat mencerahkan! HEDRA benar-benar solusi yang dibutuhkan oleh pemerintah daerah saat ini.", created_at: "2026-06-15T09:30:00Z" }
      ],
      created_at: "2026-06-14T08:00:00Z"
    },
    {
      id: "art-2",
      title: {
        id: "Mengenal Metodologi Agile Scrum dalam Pengembangan Perangkat Lunak",
        en: "Understanding Agile Scrum Methodology in Software Development"
      },
      slug: "metodologi-agile-scrum-software-development",
      excerpt: {
        id: "Bagaimana pembagian sprint dua mingguan membantu meminimalkan risiko project delay dan menjamin kualitas software yang sesuai ekspektasi klien.",
        en: "How dividing development into two-week sprints helps minimize project delay risks and guarantees software quality that matches client expectations."
      },
      content: {
        id: "### Mengapa Agile Scrum Berdampak Besar?\n\nProyek rekayasa perangkat lunak berskala besar sering kali menghadapi kegagalan jika dikerjakan menggunakan metode konvensional (Waterfall), di mana pengujian baru dilakukan di akhir fase pengerjaan. Metodologi **Agile Scrum** memecah proses tersebut menjadi siklus iteratif yang disebut **Sprint**.\n\n#### Manfaat Utama:\n1. **Adaptif terhadap Perubahan**: Kebutuhan bisnis dapat berubah di tengah jalan, dan Scrum menyambut baik hal tersebut.\n2. **Transparansi Tinggi**: Klien dapat memantau fungsionalitas produk di setiap akhir sprint.\n3. **Kualitas Terjamin**: Pengujian fungsionalitas dan keamanan dilakukan secara terus-menerus.",
        en: "### Why Does Agile Scrum Deliver Impact?\n\nLarge-scale software engineering projects often crash when developed using conventional methodologies (Waterfall), where testing is delayed until the very end. The **Agile Scrum** methodology divides this lengthy cycle into iterative loops known as **Sprints**.\n\n#### Core Benefits:\n1. **Adaptive to Change**: Business specifications change mid-way, and Scrum accommodates changes perfectly.\n2. **High Transparency**: Clients review working features at the end of each sprint cycle.\n3. **Guaranteed Quality**: Functionality testing and code audits are run continuously throughout development."
      },
      featured_image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=800",
      category_id: "cat-2",
      author: "Rian Prasetya",
      status: "published",
      views: 215,
      tags: ["Agile", "Scrum", "Software Engineering"],
      comments: [],
      created_at: "2026-06-20T10:15:00Z"
    },
    {
      id: "art-3",
      title: {
        id: "Pentingnya Keamanan Siber (Cybersecurity) bagi Platform e-Government",
        en: "The Importance of Cybersecurity for e-Government Platforms"
      },
      slug: "pentingnya-keamanan-siber-egovernment",
      excerpt: {
        id: "Ulasan mendalam mengenai sistem perlindungan enkripsi data, sertifikat SSL, zero-trust network, serta rutin audit uji penetrasi (Pentest).",
        en: "In-depth review of data encryption mechanisms, SSL certificates, zero-trust network models, and routine penetration testing (Pentest) audits."
      },
      content: {
        id: "### Mengamankan Portal Publik\n\nKetika sebuah portal layanan publik diluncurkan, platform tersebut secara otomatis menjadi target dari berbagai serangan siber global. Data kependudukan, rekam medis, dan transaksi finansial adalah target utama para peretas.\n\n#### Strategi Keamanan FAS Technologies:\n- **Enkripsi AES-256**: Seluruh data sensitif dienkripsi baik saat ditransmisikan maupun saat disimpan di database.\n- **Zero-Trust Access**: Batasan akses ketat berdasarkan peran pengguna (role-based access control) untuk mencegah kebocoran data internal.\n- **Rutin Penetration Testing**: Melakukan uji penetrasi berkala bersama sertifikasi keamanan nasional.",
        en: "### Securing Public-Facing Portals\n\nWhen a public service portal goes live, it immediately attracts global cyberattacks. Population registry records, healthcare credentials, and financial receipts are high-value targets for hackers.\n\n#### FAS Technologies Cybersecurity Framework:\n- **AES-256 Encryption**: All sensitive data is encrypted in transit and at rest in our databases.\n- **Zero-Trust Access**: Tight role-based access controls prevent inside leaks and credentials misuse.\n- **Routine Penetration Testing**: Periodic security penetration testing ensures alignment with safety compliance rules."
      },
      featured_image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800",
      category_id: "cat-3",
      author: "Dewi Lestari",
      status: "published",
      views: 189,
      tags: ["Cybersecurity", "Pentest", "SSL"],
      comments: [],
      created_at: "2026-06-25T14:30:00Z"
    }
  ],
  products: [
    {
      id: "prod-1",
      name: {
        id: "HEDRA - GovTech Smart Portal Platform",
        en: "HEDRA - GovTech Smart Portal Platform"
      },
      slug: "hedra-govtech-smart-portal",
      description: {
        id: "Platform Software-as-a-Service (SaaS) premium untuk tata kelola administrasi pemerintahan daerah, pelayanan surat-menyurat warga otomatis, integrasi kependudukan terpadu, dan portal transparansi satu data cerdas daerah.",
        en: "Premium Software-as-a-Service (SaaS) platform for regional government administration, automated resident paperworks, integrated municipal census record updates, and intelligent municipal unified data portals."
      },
      price: 150000000,
      stock: 99,
      type: "software",
      featured_image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=400",
      status: "active",
      created_at: "2026-06-01T00:00:00Z"
    },
    {
      id: "prod-2",
      name: {
        id: "Jasa Pembuatan Website & Aplikasi Custom (FAS Studio)",
        en: "Custom Website & Mobile App Development (FAS Studio)"
      },
      slug: "custom-web-mobile-app-development",
      description: {
        id: "Layanan perancangan profesional dan rekayasa kode untuk aplikasi web interaktif, dashboard enterprise, and mobile apps (iOS & Android). Dibangun dengan teknologi performa tinggi (React, Node.js, Cloud-Native).",
        en: "Professional full-cycle design and software development for highly interactive web portals, custom corporate dashboards, and native mobile apps (iOS & Android). Leveraged by premium technology (React, Node.js, Cloud)."
      },
      price: 75000000,
      stock: 12,
      type: "service",
      featured_image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=400",
      status: "active",
      created_at: "2026-06-01T00:00:00Z"
    },
    {
      id: "prod-3",
      name: {
        id: "Konsultasi Strategis IT & Keamanan Siber",
        en: "IT Strategy & Cybersecurity Consulting"
      },
      slug: "it-strategy-cybersecurity-consulting",
      description: {
        id: "Layanan konsultasi arsitektur infrastruktur awan, audit risiko keamanan informasi (penetration test), penyusunan IT roadmap perusahaan, serta pelatihan kompetensi IT bersertifikasi.",
        en: "Professional advisory on cloud infrastructure planning, cybersecurity audit risks (penetration tests), enterprise digital roadmap engineering, and certified competency development coaching."
      },
      price: 50000000,
      stock: 8,
      type: "service",
      featured_image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=400",
      status: "active",
      created_at: "2026-06-01T00:00:00Z"
    },
    {
      id: "prod-4",
      name: {
        id: "FAS Cloud-Gate (Enterprise API Gateway)",
        en: "FAS Cloud-Gate (Enterprise API Gateway Software)"
      },
      slug: "fas-cloud-gate-api-gateway",
      description: {
        id: "Software API Gateway enterprise yang andal untuk mengelola autentikasi, rate-limiting, load balancing, enkripsi paket data, serta pemantauan analytics trafik interaksi sistem internal instansi Anda.",
        en: "A robust enterprise API Gateway software to securely manage system authentication, request rate-limiting, load balancing, payload encryption, and real-time integration analytics of internal networks."
      },
      price: 35000000,
      stock: 50,
      type: "software",
      featured_image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=400",
      status: "active",
      created_at: "2026-06-01T00:00:00Z"
    }
  ],
  orders: [
    {
      id: "ord-1",
      user_email: "customer@fas.com",
      customer_name: "Budi Santoso",
      order_number: "ORD-20260630-001",
      total: 35000000,
      status: "Completed",
      payment_method: "Virtual Account Mandiri",
      items: [
        {
          product_id: "prod-4",
          product_name: "FAS Cloud-Gate (Enterprise API Gateway)",
          quantity: 1,
          price: 35000000
        }
      ],
      licenses: ["FASG-7781-9920-FAS-CORP-KEY"],
      created_at: "2026-06-30T10:00:00Z"
    }
  ],
  testimonials: [
    {
      id: "t-1",
      client_name: "Ir. H. Hermawan Saputra, M.Si.",
      role: {
        id: "Kepala Bidang Layanan e-Government",
        en: "Head of e-Government Services Department"
      },
      company: "Dinas Komunikasi dan Informatika Provinsi",
      logoType: "gov",
      feedback: {
        id: "Kolaborasi dengan PT FAS Technologies dalam merancang sistem Satu Data Terintegrasi sangat luar biasa. Tim mereka sangat responsif, memahami kompleksitas tata kelola birokrasi, dan menghadirkan solusi yang sangat aman serta mudah digunakan oleh jajaran aparatur sipil negara.",
        en: "Our collaboration with PT FAS Technologies in designing the Integrated Unified Data platform was outstanding. Their team is exceptionally responsive, understands complex bureaucratic governance workflows, and delivered a highly secure and incredibly intuitive platform for our public sector officers."
      },
      rating: 5,
      status: "visible"
    },
    {
      id: "t-2",
      client_name: "Adrian Pratama",
      role: {
        id: "Chief Technology Officer",
        en: "Chief Technology Officer"
      },
      company: "Nusa Digital Logistics",
      logoType: "tech",
      feedback: {
        id: "Membangun sistem pelacakan armada real-time dan manajemen pergudangan cerdas bersama FAS Studio memberikan dampak efisiensi hingga 35%. Arsitektur cloud-native yang mereka rancang sangat stabil dan siap menghadapi lonjakan trafik tinggi.",
        en: "Building our real-time fleet tracking and intelligent warehouse management system with FAS Studio drove operational efficiency by 35%. The cloud-native architecture they designed is rock-solid and scale-ready for high traffic spikes."
      },
      rating: 5,
      status: "visible"
    },
    {
      id: "t-3",
      client_name: "Kartika Sari, MBA",
      role: {
        id: "Direktur Operasional",
        en: "Director of Operations"
      },
      company: "Sinergi Retail Nusantara",
      logoType: "corp",
      feedback: {
        id: "FAS Technologies merombak seluruh sistem ERP internal kami dengan mulus. Pendekatan metodologi Agile mereka membuat proses transisi sistem berjalan tanpa mengganggu operasional harian. Layanan purnajual dan dukungan tim teknis sangat patut diacungi jempol.",
        en: "FAS Technologies seamlessly overhauled our entire internal ERP system. Their Agile methodology ensured a smooth transition with absolutely zero interruption to daily retail operations. Their post-launch support and technical expertise are highly commendable."
      },
      rating: 5,
      status: "visible"
    }
  ],
  faqs: [
    {
      id: "faq-1",
      iconName: "Layers",
      category: { id: "Struktur", en: "Structure" },
      question: {
        id: "Apa perbedaan antara divisi HEDRA dan 4&6 Studio di bawah PT FAS Technologies?",
        en: "What is the difference between the HEDRA division and 4&6 Studio under PT FAS Technologies?"
      },
      answer: {
        id: "HEDRA adalah divisi khusus GovTech yang berfokus penuh pada transformasi digital sektor publik, digitalisasi layanan administrasi pemerintahan, e-government, serta integrasi sistem Satu Data pintar. Sementara itu, 4&6 Studio berfokus pada rekayasa perangkat lunak swasta (Enterprise) dan industri kreatif, seperti pembuatan aplikasi mobile kustom, sistem berbasis kecerdasan buatan (AI), desain UI/UX, serta optimasi cloud infrastructure.",
        en: "HEDRA is our specialized GovTech division, focusing on public sector digital transformation, public service modernization, e-government platforms, and smart unified data integrations. On the other hand, 4&6 Studio operates as our commercial software engineering and creative studio, catering to private enterprises with bespoke mobile/web applications, artificial intelligence (AI) modules, high-fidelity UI/UX design, and cloud architecture optimization."
      },
      order: 1
    },
    {
      id: "faq-2",
      iconName: "ShieldCheck",
      category: { id: "Legalitas", en: "Legality" },
      question: {
        id: "Apakah PT FAS Technologies beroperasi dengan legalitas dan sertifikasi KBLI resmi?",
        en: "Does PT FAS Technologies operate with official KBLI legality and licensing?"
      },
      answer: {
        id: "Ya, secara legalitas hukum Republik Indonesia kami beroperasi secara penuh di bawah klasifikasi resmi KBLI. Bidang usaha utama kami terdaftar secara resmi di bawah KBLI 62019 (Aktivitas Pemrograman Komputer Lainnya), KBLI 62029 (Aktivitas Konsultasi & Manajemen Fasilitas Komputer), KBLI 62090 (Aktivitas TI & Jasa Komputer Lainnya), KBLI 63111 (Aktivitas Pengolahan Data & Layanan Hosting), dan KBLI 58200 (Penerbitan Peranti Lunak/SaaS) guna menjamin tata kelola hukum yang transparan.",
        en: "Yes, indeed. PT FAS Technologies is fully incorporated and operates in absolute compliance with the laws of the Republic of Indonesia. Our business sectors are officially registered under official codes, including KBLI 62019 (Other Computer Programming), KBLI 62029 (Other Computer Consultancy), KBLI 62090 (Other IT and Computer Service Activities), KBLI 63111 (Data Processing & Hosting Services), and KBLI 58200 (Software Publishing/SaaS), guaranteeing total legal compliance."
      },
      order: 2
    },
    {
      id: "faq-3",
      iconName: "Cpu",
      category: { id: "Metodologi", en: "Methodology" },
      question: {
        id: "Bagaimana metodologi kerja pengembangan sistem yang diterapkan oleh PT FAS Technologies?",
        en: "What software development methodology does PT FAS Technologies implement?"
      },
      answer: {
        id: "Kami menerapkan metodologi Agile Scrum terstruktur yang terbagi dalam 5 tahap: Discovery & Riset komprehensif, Desain UI/UX ergonomis berbasis kebutuhan pengguna, Rekayasa Perangkat Lunak menggunakan kode modular yang aman, Jaminan Kualitas (QA) termasuk uji penetrasi siber, serta Peluncuran sistem terkelola (Cloud/On-Premise) disertai pelatihan staf dan dukungan berkelanjutan.",
        en: "We implement a structured Agile Scrum development lifecycle divided into 5 phases: thorough Discovery & Research, ergonomic user-centered UI/UX Design, secure & modular Software Engineering, comprehensive Quality Assurance (QA) with cyber penetration testing, and controlled managed Deployment (Cloud/On-Premises) complete with staff onboarding and active support."
      },
      order: 3
    },
    {
      id: "faq-4",
      iconName: "Sparkles",
      category: { id: "Pemesanan", en: "Ordering" },
      question: {
        id: "Bagaimana cara melakukan konsultasi proyek atau memesan produk digital dari katalog?",
        en: "How can we consult on a custom project or purchase digital products from your catalog?"
      },
      answer: {
        id: "Anda dapat mengisi formulir kontak interaktif di bawah bagian ini atau menghubungi tim kami secara langsung via WhatsApp Official di +62 812-3456-7890. Untuk kenyamanan riset harga, kami juga menyediakan modul 'Layanan & Toko' interaktif di navigasi atas, di mana Anda dapat memasukkan lisensi perangkat lunak atau paket GovTech ke keranjang belanja, lalu mensimulasikan faktur penagihan resmi di Billing Sandbox.",
        en: "You can easily submit your project specifications using our interactive contact form below, or reach out directly to our official WhatsApp line at +62 812-3456-7890. For transparent price evaluations, you can also browse our interactive 'Store & Services' tab in the top navigation, add specific GovTech license packages or software assets to your cart, and simulate official invoice billing in our Billing Sandbox."
      },
      order: 4
    },
    {
      id: "faq-5",
      iconName: "Clock",
      category: { id: "Dukungan", en: "Support" },
      question: {
        id: "Apakah PT FAS Technologies memberikan garansi pemeliharaan sistem purna jual?",
        en: "Does PT FAS Technologies provide system warranties and post-deployment maintenance?"
      },
      answer: {
        id: "Tentu saja. Setiap peluncuran produk dilengkapi dengan jaminan pemeliharaan (maintenance warranty) gratis untuk memantau performa, menstabilkan database, dan menambal bug. Kami juga menawarkan Service Level Agreement (SLA) tambahan untuk pemantauan server cloud 24/7, peningkatan fitur sistem berkala, serta audit berkala untuk mendukung pertumbuhan organisasi Anda tanpa hambatan operasional.",
        en: "Absolutely. Every system deployment includes a standard maintenance warranty to monitor server load, resolve bugs, and secure database frameworks. We also offer tailored Service Level Agreements (SLAs) for 24/7 server monitoring, recurring feature updates, and active system maintenance, ensuring your organization scales without any downtime."
      },
      order: 5
    }
  ],
  heroSlides: [
    {
      id: "slide-1",
      title: {
        id: "Arsitektur Solusi Digital Masa Depan",
        en: "Architecting Digital Transformation for the Future"
      },
      subtitle: {
        id: "PT FAS Technologies menghadirkan e-Government pintar (HEDRA) dan rekayasa software kustom (FAS Studio) dengan keandalan enterprise tingkat tinggi.",
        en: "PT FAS Technologies delivers robust e-Government intelligence (HEDRA) and bespoke software engineering (FAS Studio) backed by high-capacity enterprise frameworks."
      },
      button_text: {
        id: "Jelajahi Produk Kami",
        en: "Explore Our Products"
      },
      button_url: "#kbli",
      image_url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1200",
      order: 1,
      status: "active"
    },
    {
      id: "slide-2",
      title: {
        id: "Teknologi Tangguh Dengan Metodologi Agile",
        en: "Resilient Technologies Powered by Agile Workflows"
      },
      subtitle: {
        id: "Siklus pengembangan transparan dengan sprint iteratif, jaminan kualitas ketat, penulisan kode modular, dan migrasi infrastruktur cloud-native yang aman.",
        en: "Transparent developmental cycles with iterative sprints, strict quality audits, modular clean code, and highly secure cloud-native infrastructure migration."
      },
      button_text: {
        id: "Pelajari Metodologi",
        en: "Learn Our Methodology"
      },
      button_url: "#methodology",
      image_url: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=1200",
      order: 2,
      status: "active"
    }
  ],
  subscribers: [],
  settings: {
    logo_text: "PT FAS Technologies",
    contact_email: "info@fastechnologies.co.id",
    contact_phone: "+62 811-1234-5678",
    office_address: "Menara FAS, Lt. 18, Jl. HR Rasuna Said, Jakarta Selatan, Indonesia",
    social_twitter: "fastechnologies",
    social_linkedin: "fas-technologies",
    meta_title: "PT FAS Technologies - Trusted GovTech & Software Engineering Solutions",
    meta_description: "Solusi platform Satu Data Terintegrasi HEDRA, jasa pembuatan aplikasi, audit siber, dan pelatihan komputasi awan berstandar KBLI resmi.",
    
    // Payment Gateway Settings
    duitku_enabled: false,
    duitku_merchant_code: "",
    duitku_api_key: "",
    midtrans_enabled: false,
    midtrans_client_key: "",
    midtrans_server_key: "",
    midtrans_is_production: false,
    bank_transfer_enabled: true,
    bank_transfer_name: "Bank Mandiri",
    bank_transfer_account: "123-00-1122334-5",
    bank_transfer_holder: "PT FAS Technologies",
    dana_enabled: true,
    dana_phone: "+62 812-3456-7890",
    ovo_enabled: true,
    ovo_phone: "+62 812-3456-7890",

    // WhatsApp Gateway (web-whatsapp.js) Settings
    whatsapp_enabled: false,
    whatsapp_phone: "+62 811-1234-5678",
    whatsapp_status: "disconnected",
    whatsapp_qr: ""
  },
  cashflow: [
    {
      id: "cf-1",
      date: "2026-06-20",
      type: "income",
      category: "Product Sale",
      description: "Penjualan Lisensi HEDRA GovTech Smart Portal - Pemprov Banten",
      amount: 150000000,
      created_at: "2026-06-20T10:00:00Z"
    },
    {
      id: "cf-2",
      date: "2026-06-22",
      type: "expense",
      category: "Server Cost",
      description: "Biaya Infrastruktur Cloud Google Cloud Platform & AWS Production Server",
      amount: 12500000,
      created_at: "2026-06-22T08:30:00Z"
    },
    {
      id: "cf-3",
      date: "2026-06-24",
      type: "income",
      category: "Consulting",
      description: "Uang Muka (Down Payment) Jasa Audit Keamanan Siber Pentest - Bank SulutGo",
      amount: 25000000,
      created_at: "2026-06-24T14:15:00Z"
    },
    {
      id: "cf-4",
      date: "2026-06-25",
      type: "expense",
      category: "Marketing",
      description: "Iklan LinkedIn Ads & Google Search Ads untuk Produk HEDRA GovTech",
      amount: 4500000,
      created_at: "2026-06-25T11:00:00Z"
    },
    {
      id: "cf-5",
      date: "2026-06-26",
      type: "income",
      category: "Product Sale",
      description: "Penjualan Software FAS Cloud-Gate API Gateway Enterprise - Nusa Logistics",
      amount: 35000000,
      created_at: "2026-06-26T09:45:00Z"
    },
    {
      id: "cf-6",
      date: "2026-06-28",
      type: "expense",
      category: "Salary",
      description: "Gaji Bulanan Software Engineer, QA, & PM Divisi HEDRA & 4&6 Studio",
      amount: 48000000,
      created_at: "2026-06-28T17:00:00Z"
    },
    {
      id: "cf-7",
      date: "2026-06-29",
      type: "expense",
      category: "Office Rent",
      description: "Biaya Sewa Kantor Menara FAS Lantai 18 & Service Charge Bulanan",
      amount: 15000000,
      created_at: "2026-06-29T10:00:00Z"
    },
    {
      id: "cf-8",
      date: "2026-06-30",
      type: "expense",
      category: "Operational",
      description: "Pembelian ATK, Snack, Kopi Kantor, dan Air Mineral Galon Operasional",
      amount: 1200000,
      created_at: "2026-06-30T15:30:00Z"
    },
    {
      id: "cf-9",
      date: "2026-07-01",
      type: "income",
      category: "Consulting",
      description: "Pelunasan Jasa Pembuatan Aplikasi Custom Portal Warga - Kabupaten Tangerang",
      amount: 75000000,
      created_at: "2026-07-01T11:20:00Z"
    },
    {
      id: "cf-10",
      date: "2026-07-01",
      type: "expense",
      category: "Operational",
      description: "Biaya Langganan Internet Dedicated Fiber Optic Kantor 100 Mbps",
      amount: 2800000,
      created_at: "2026-07-01T09:00:00Z"
    }
  ],
  activityLogs: [
    {
      id: "act-1",
      timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
      user_email: "superadmin@fas.com",
      user_name: "Super Admin",
      user_role: "Super Admin",
      action: "Inisialisasi Sistem",
      details: "Database PT FAS Technologies diinisialisasi dengan data pabrik (katalog, artikel, pengaturan).",
      severity: "success"
    },
    {
      id: "act-2",
      timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
      user_email: "admin@fas.com",
      user_name: "Rian Prasetya",
      user_role: "Admin",
      action: "Pembaruan Pengaturan",
      details: "Mengonfigurasi pengaturan default payment gateway WhatsApp API.",
      severity: "info"
    }
  ]
};

class DBManager {
  private data: DatabaseSchema;

  constructor() {
    this.data = { ...initialDB };
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_PATH)) {
        const fileContent = fs.readFileSync(DB_PATH, "utf-8");
        this.data = JSON.parse(fileContent);
        if (!this.data.activityLogs) {
          this.data.activityLogs = [...initialDB.activityLogs];
          this.save();
        }
      } else {
        this.save();
      }
    } catch (err) {
      console.error("Failed to load JSON database, using in-memory store instead:", err);
    }
  }

  public save() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (err) {
      console.error("Failed to write JSON database:", err);
    }
  }

  public get() {
    return this.data;
  }

  public reset() {
    this.data = JSON.parse(JSON.stringify(initialDB));
    this.save();
  }
}

export const db = new DBManager();
