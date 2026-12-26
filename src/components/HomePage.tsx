import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  addDoc,
  collection,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import {
  Award,
  Phone,
  MapPin,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  BookOpen,
  Printer,
  X,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { db } from '../lib/firebase';
import {
  BOARD_OPTIONS,
  CLASS_OPTIONS,
  FAQ_ITEMS,
  FEATURED_ACHIEVEMENT,
  IMAGES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_CLASSES,
  INITIAL_MATERIALS,
  INITIAL_TEACHERS,
  INITIAL_TESTIMONIALS,
  INSTITUTE,
  SUBJECT_OPTIONS,
  WHY_CHOOSE_ITEMS,
} from '../lib/constants';
import { BrandImage } from './BrandImage';
import { PageHeader } from './PageHeader';
import { SiteFooter } from './SiteFooter';
import { useAuth } from '../context/AuthContext';
import type {
  AchievementRecord,
  AnnouncementRecord,
  AppView,
  BoardType,
  CourseClassRecord,
  PublicPage,
  StudyMaterialRecord,
  TeacherRecord,
  TestimonialRecord,
} from '../types';

interface HomePageProps {
  activePage: PublicPage;
  onNavigatePage: (page: PublicPage) => void;
  onOpenAuth: () => void;
  onOpenPortal: (view: AppView) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  activePage,
  onNavigatePage,
  onOpenAuth,
  onOpenPortal,
}) => {
  const { user, isAdmin } = useAuth();

  // Live Firestore public collections loaded once and shared across all pages
  const [classesList, setClassesList] = useState<CourseClassRecord[]>(INITIAL_CLASSES);
  const [teachers, setTeachers] = useState<TeacherRecord[]>(INITIAL_TEACHERS);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>(INITIAL_ANNOUNCEMENTS);
  const [achievements, setAchievements] = useState<AchievementRecord[]>([FEATURED_ACHIEVEMENT]);
  const [materials, setMaterials] = useState<StudyMaterialRecord[]>(INITIAL_MATERIALS);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>(INITIAL_TESTIMONIALS);

  const [classFilter, setClassFilter] = useState<'All' | 'School Board' | 'Foundation' | 'Entrance Prep'>('All');
  const [readingMaterial, setReadingMaterial] = useState<StudyMaterialRecord | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedAddr, setCopiedAddr] = useState(false);

  // Online Admission Form State
  const [admName, setAdmName] = useState('');
  const [admFather, setAdmFather] = useState('');
  const [admMother, setAdmMother] = useState('');
  const [admDob, setAdmDob] = useState('');
  const [admMobile, setAdmMobile] = useState('');
  const [admEmail, setAdmEmail] = useState('');
  const [admAddress, setAdmAddress] = useState('');
  const [admClass, setAdmClass] = useState('Class 10');
  const [admBoard, setAdmBoard] = useState<BoardType>('CBSE');
  const [admSubjects, setAdmSubjects] = useState<string[]>(['Mathematics', 'Science']);
  const [admPrevSchool, setAdmPrevSchool] = useState('');
  const [admSubmitting, setAdmSubmitting] = useState(false);
  const [admError, setAdmError] = useState('');
  const [admConfirmation, setAdmConfirmation] = useState<{ appNo: string; name: string; className: string } | null>(null);

  // Contact Inquiry Form State
  const [inqName, setInqName] = useState('');
  const [inqMobile, setInqMobile] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqClass, setInqClass] = useState('Class 10');
  const [inqMsg, setInqMsg] = useState('');
  const [inqSubmitting, setInqSubmitting] = useState(false);
  const [inqDone, setInqDone] = useState(false);
  const [inqError, setInqError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadPublicData() {
      try {
        const [clsSnap, tSnap, annSnap, achSnap, matSnap, testSnap] = await Promise.all([
          getDocs(query(collection(db, 'classes'), limit(20))),
          getDocs(query(collection(db, 'teachers'), limit(20))),
          getDocs(query(collection(db, 'announcements'), limit(10))),
          getDocs(query(collection(db, 'achievements'), limit(20))),
          getDocs(query(collection(db, 'materials'), where('isPublic', '==', true), limit(12))),
          getDocs(query(collection(db, 'testimonials'), limit(10))),
        ]);
        if (!active) return;
        if (!clsSnap.empty) {
          setClassesList(clsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CourseClassRecord, 'id'>) })));
        }
        if (!tSnap.empty) {
          const rows = tSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TeacherRecord, 'id'>) }));
          rows.sort((a, b) => (a.order || 99) - (b.order || 99));
          setTeachers(rows);
        }
        if (!annSnap.empty) {
          const rows = annSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnnouncementRecord, 'id'>) }));
          rows.sort((a, b) => Number(b.pinned) - Number(a.pinned));
          setAnnouncements(rows);
        }
        if (!achSnap.empty) {
          const rows = achSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AchievementRecord, 'id'>) }));
          const hasAditya = rows.some((r) => r.studentName.toLowerCase().includes('aditya bhushan pandey'));
          setAchievements(hasAditya ? rows : [FEATURED_ACHIEVEMENT, ...rows]);
        }
        if (!matSnap.empty) {
          setMaterials(matSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StudyMaterialRecord, 'id'>) })));
        }
        if (!testSnap.empty) {
          setTestimonials(testSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialRecord, 'id'>) })));
        }
      } catch (err) {
        console.warn('Public Firestore preview fallback active:', err);
      }
    }
    void loadPublicData();
    return () => {
      active = false;
    };
  }, []);

  const filteredClasses =
    classFilter === 'All' ? classesList : classesList.filter((c) => c.category === classFilter);

  const featuredTopper =
    achievements.find((a) => a.studentName.toLowerCase().includes('aditya bhushan pandey')) ||
    achievements.find((a) => a.featured) ||
    FEATURED_ACHIEVEMENT;
  const otherAchievements = achievements.filter((a) => a.id !== featuredTopper.id);

  const toggleSubject = (sub: string) => {
    setAdmSubjects((prev) =>
      prev.includes(sub)
        ? prev.filter((s) => s !== sub)
        : prev.length < 10
        ? [...prev, sub]
        : prev
    );
  };

  const handleAdmissionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdmError('');
    if (admMobile.replace(/\D/g, '').length < 10) {
      setAdmError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (admSubjects.length === 0) {
      setAdmError('Please select at least one subject.');
      return;
    }

    setAdmSubmitting(true);
    try {
      const year = new Date().getFullYear();
      const rand = Math.floor(1000 + Math.random() * 8999);
      const appNo = `ADM-${year}-${rand}`;

      await addDoc(collection(db, 'admissions'), {
        applicationNumber: appNo,
        applicantUid: user?.uid || 'guest',
        studentName: admName.trim().slice(0, 120),
        fatherName: admFather.trim().slice(0, 120),
        motherName: admMother.trim().slice(0, 120),
        dob: admDob.trim().slice(0, 20),
        mobile: admMobile.trim().slice(0, 20),
        email: admEmail.trim().slice(0, 160),
        address: admAddress.trim().slice(0, 300),
        className: admClass,
        board: admBoard,
        subjects: admSubjects.slice(0, 10),
        previousSchool: admPrevSchool.trim().slice(0, 160),
        status: 'pending',
        remarks: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setAdmConfirmation({ appNo, name: admName.trim(), className: admClass });
      setAdmName('');
      setAdmFather('');
      setAdmMother('');
      setAdmDob('');
      setAdmMobile('');
      setAdmEmail('');
      setAdmAddress('');
      setAdmPrevSchool('');
    } catch (err) {
      console.error('Admission submission error:', err);
      setAdmError('Unable to submit your application right now. Please check all fields and try again.');
    } finally {
      setAdmSubmitting(false);
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInqError('');
    setInqDone(false);
    if (inqMobile.replace(/\D/g, '').length < 10) {
      setInqError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setInqSubmitting(true);
    try {
      await addDoc(collection(db, 'inquiries'), {
        name: inqName.trim().slice(0, 120),
        mobile: inqMobile.trim().slice(0, 20),
        email: inqEmail.trim().slice(0, 160),
        className: inqClass,
        message: inqMsg.trim().slice(0, 1000),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setInqDone(true);
      setInqName('');
      setInqMobile('');
      setInqEmail('');
      setInqMsg('');
    } catch (err) {
      console.error('Inquiry submit error:', err);
      setInqError('Unable to send message right now. Please call us directly on 8887721981.');
    } finally {
      setInqSubmitting(false);
    }
  };

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(INSTITUTE.fullAddress).then(() => {
      setCopiedAddr(true);
      setTimeout(() => setCopiedAddr(false), 1800);
    });
  };

  const directoryCards: { page: PublicPage; index: string; title: string; desc: string; cta: string }[] = [
    {
      page: 'about',
      index: '01',
      title: 'About & Faculty',
      desc: 'Meet Director Sangeeta Mishra (M.A., B.Ed.), our teaching philosophy, and dedicated subject teachers.',
      cta: 'Open About Page',
    },
    {
      page: 'courses',
      index: '02',
      title: 'Classes & Courses',
      desc: 'CBSE, ICSE & UP Board (6–12), Science Stream, IIT/NEET Foundation, Navodaya, Sainik School & sample notes.',
      cta: 'View All Courses',
    },
    {
      page: 'results',
      index: '03',
      title: 'Results & Toppers',
      desc: 'Celebrate Aditya Bhushan Pandey (96.83%, UP Rank 6), student achievements, testimonials & notices.',
      cta: 'See Results',
    },
    {
      page: 'admission',
      index: '04',
      title: 'Online Admission',
      desc: 'Apply online for Academic Session 2026–27, generate your application number, and read FAQs.',
      cta: 'Apply Now',
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div key={activePage} className="flex-1 page-enter">
        {/* ================= HOME PAGE (CLEAN & COMPACT) ================= */}
        {activePage === 'home' && (
          <>
            {/* Refreshed Royal-Navy Academy Hero */}
            <section className="relative bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 text-white border-b border-blue-800/70">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
                <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                  <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-medium text-sky-200">
                      <span>Admissions Open {INSTITUTE.session}</span>
                      <span aria-hidden="true">·</span>
                      <span>Kadipur, Sultanpur, UP</span>
                      <span aria-hidden="true">·</span>
                      <span>{INSTITUTE.medium}</span>
                    </div>

                    <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.2rem] font-black tracking-tight text-white leading-[1.03]">
                      {INSTITUTE.name}
                    </h1>

                    <p className="text-lg sm:text-xl font-semibold text-sky-200 leading-snug max-w-2xl">
                      Strong concepts, disciplined mentorship & proven board results for Classes 6 to 12.
                    </p>

                    <p className="text-sm sm:text-base text-blue-100/90 max-w-xl leading-relaxed">
                      CBSE, ICSE & UP Board coaching alongside IIT Foundation, NEET Foundation, Navodaya, and Sainik School entrance preparation—led by Director {INSTITUTE.director} ({INSTITUTE.directorQualification}).
                    </p>

                    <div className="flex flex-wrap items-center gap-3.5 pt-2">
                      <button
                        type="button"
                        onClick={() => onNavigatePage('admission')}
                        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-white hover:bg-sky-50 text-blue-950 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                      >
                        Apply for Admission
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigatePage('courses')}
                        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-sky-300/40 bg-white/10 hover:bg-white/15 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Explore Courses
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="h-72 sm:h-96 lg:h-full rounded-xl overflow-hidden border border-white/15 bg-slate-950 shadow-xl">
                      <BrandImage
                        src={IMAGES.heroClassroom}
                        alt="Students studying Mathematics and Science inside Krishna Coaching Center, Kadipur"
                        fallbackLabel="Krishna Coaching Center Classroom"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Full-width 4-Column Highlights Strip */}
            <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                <div>
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-blue-900 dark:text-sky-300 tabular-nums">
                    96.83%
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    UP State Rank 6 · Sultanpur District Topper
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                    Classes 6–12
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    CBSE, ICSE & UP Board · Science Stream
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                    4 Tracks
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    IIT, NEET Foundation, Navodaya & Sainik School
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                    Bilingual
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    English Medium with Hindi & AI Study Portal
                  </p>
                </div>
              </div>
            </section>

            {/* Compact Page Directory (Navigate to Separate Pages) */}
            <section className="py-14 lg:py-16 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-blue-800 dark:text-sky-400">
                      Institute Sections
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
                      Explore Krishna Coaching Center
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => (user ? onOpenPortal(isAdmin ? 'admin' : 'student') : onOpenAuth())}
                    className="text-sm font-semibold text-blue-800 dark:text-sky-300 hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    {user ? (isAdmin ? 'Open Admin Portal →' : 'Open Student Portal →') : 'Student & Admin Login →'}
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {directoryCards.map((card) => (
                    <button
                      key={card.page}
                      type="button"
                      onClick={() => onNavigatePage(card.page)}
                      className="group text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-700 dark:hover:border-sky-500 rounded-xl p-6 flex flex-col justify-between space-y-5 transition-colors cursor-pointer"
                    >
                      <div className="space-y-2.5">
                        <p className="font-mono text-xs font-semibold text-blue-800 dark:text-sky-400 tabular-nums">
                          {card.index}
                        </p>
                        <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                          {card.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {card.desc}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 dark:text-sky-300 group-hover:translate-x-0.5 transition-transform">
                        {card.cta}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Compact Topper Spotlight Teaser */}
            <section className="py-14 lg:py-16 bg-white dark:bg-slate-900">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="rounded-xl overflow-hidden border border-blue-900/20 dark:border-blue-800 bg-gradient-to-r from-blue-950 to-blue-900 text-white grid md:grid-cols-12 items-center">
                  <div className="md:col-span-4 bg-slate-950 flex items-center justify-center">
                    <BrandImage
                      src={IMAGES.topperAditya}
                      alt="Aditya Bhushan Pandey — Sultanpur District Topper and UP State Rank 6"
                      fallbackLabel="Aditya Bhushan Pandey — 96.83%"
                      className="w-full h-72 md:h-80 object-contain"
                    />
                  </div>
                  <div className="md:col-span-8 p-8 sm:p-10 space-y-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-sky-200">
                      <Award className="w-4 h-4 shrink-0" />
                      <span>Merit Highlight · Session {featuredTopper.session}</span>
                    </div>
                    <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                      {featuredTopper.studentName} — {featuredTopper.score}
                    </h2>
                    <p className="text-base text-sky-100">
                      {featuredTopper.title} · {featuredTopper.rankText}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <button
                        type="button"
                        onClick={() => onNavigatePage('results')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-blue-950 hover:bg-sky-50 text-sm font-bold cursor-pointer whitespace-nowrap"
                      >
                        View All Results & Notices
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigatePage('contact')}
                        className="text-sm font-semibold text-sky-200 hover:text-white hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                      >
                        Contact & Location
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* ================= ABOUT & FACULTY PAGE ================= */}
        {activePage === 'about' && (
          <>
            <PageHeader
              breadcrumbLabel="About"
              title="About Krishna Coaching Center"
              subtitle="Dedicated mentorship, bilingual clarity, and disciplined academic care in Kadipur, Sultanpur, Uttar Pradesh."
              onNavigatePage={onNavigatePage}
            />

            <section className="py-14 lg:py-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-5">
                  <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 aspect-[3/4] max-w-sm mx-auto lg:mx-0">
                    <BrandImage
                      src={IMAGES.directorSangeeta}
                      alt="Sangeeta Mishra, Director and Manager at Krishna Coaching Center, Kadipur"
                      fallbackLabel="Sangeeta Mishra (M.A., B.Ed.)"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <p className="text-xs font-semibold text-blue-800 dark:text-sky-400">
                      Director’s Desk
                    </p>
                    <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1">
                      {INSTITUTE.director}
                    </h2>
                    <p className="text-sm font-semibold text-blue-800 dark:text-sky-300 mt-0.5">
                      Director & Manager · {INSTITUTE.directorQualification}
                    </p>
                  </div>

                  <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    Krishna Coaching Center was established to provide students in Kadipur and across Sultanpur district with structured, trustworthy education under one roof. Whether preparing for CBSE, ICSE, or UP Board exams—or building early foundations for IIT, NEET, Jawahar Navodaya Vidyalaya, and Sainik School—every student receives clear instruction in English with patient Hindi explanation.
                  </p>

                  <blockquote className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                    “Our goal is simple: clarity in fundamentals, regularity in practice, and honest progress updates for every family who places their trust in us.”
                  </blockquote>

                  <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                    {WHY_CHOOSE_ITEMS.map((item) => (
                      <div key={item.number} className="space-y-1.5">
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {item.number}. {item.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="py-14 lg:py-16 bg-slate-50 dark:bg-slate-950">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <div>
                  <p className="text-xs font-semibold text-blue-800 dark:text-sky-400">
                    Experienced Teachers
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
                    Dedicated faculty committed to student clarity
                  </h2>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {teachers.map((t) => (
                    <div
                      key={t.id}
                      className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-white dark:bg-slate-900 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="font-semibold text-blue-800 dark:text-sky-400">
                            {t.isDirector ? 'Director & Manager' : 'Faculty'}
                          </span>
                          <span className="tabular-nums">{t.experience}</span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                          {t.name}
                        </h3>
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {t.qualification} · {t.subject}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                          {t.bio}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex items-center justify-between">
                        <span>{t.classes}</span>
                        {t.isSample && (
                          <span className="text-amber-700 dark:text-amber-400 font-medium">Sample</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ================= COURSES & STUDY MATERIALS PAGE ================= */}
        {activePage === 'courses' && (
          <>
            <PageHeader
              breadcrumbLabel="Courses"
              title="Classes, Courses & Study Materials"
              subtitle="Structured academic batches for CBSE, ICSE, and UP Board (Classes 6–12), Foundation tracks, and Entrance Preparation."
              onNavigatePage={onNavigatePage}
            />

            <section className="py-14 lg:py-16 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                    Programs by Track
                  </h2>

                  <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/80 dark:bg-slate-800">
                    {(['All', 'School Board', 'Foundation', 'Entrance Prep'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setClassFilter(cat)}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          classFilter === cat
                            ? 'bg-white dark:bg-slate-900 text-blue-900 dark:text-sky-300 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredClasses.map((course) => (
                    <div
                      key={course.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-5"
                    >
                      <div className="space-y-3">
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-blue-800 dark:text-sky-400">{course.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{course.board}</span>
                        </div>
                        <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                          {course.name}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {course.description}
                        </p>
                        <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <p><span className="font-semibold text-slate-800 dark:text-slate-200">Subjects:</span> {course.subjects.join(', ')}</p>
                          <p><span className="font-semibold text-slate-800 dark:text-slate-200">Medium:</span> {course.medium}</p>
                          <p><span className="font-semibold text-slate-800 dark:text-slate-200">Schedule:</span> {course.schedule}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                        <div>
                          <p className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                            ₹{course.monthlyFee.toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-500">/mo</span>
                          </p>
                          {course.isSample && (
                            <p className="text-[11px] text-amber-700 dark:text-amber-400">Sample fee guide</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigatePage('admission')}
                          className="px-4 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Enroll Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Learning Environment Photo Trio */}
                <div className="grid md:grid-cols-3 gap-6 pt-4">
                  <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="h-48">
                      <BrandImage src={IMAGES.scienceMathLab} alt="Mathematics and Optics Study Desk" className="w-full h-full object-cover" />
                    </div>
                    <div className="p-4">
                      <p className="font-display text-sm font-bold text-slate-900 dark:text-white">Structured Maths & Science Notes</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Formula sheets, optics diagrams & NCERT proofs</p>
                    </div>
                  </div>
                  <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="h-48">
                      <BrandImage src={IMAGES.foundationGroup} alt="Small group mentoring session" className="w-full h-full object-cover" />
                    </div>
                    <div className="p-4">
                      <p className="font-display text-sm font-bold text-slate-900 dark:text-white">Personal Doubt Mentorship</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Guided small-group problem solving sessions</p>
                    </div>
                  </div>
                  <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="h-48">
                      <BrandImage src={IMAGES.campusLibrary} alt="Reference library and quiet reading hall" className="w-full h-full object-cover" />
                    </div>
                    <div className="p-4">
                      <p className="font-display text-sm font-bold text-slate-900 dark:text-white">Quiet Reading & Test Hall</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Focused environment for weekly examinations</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Sample Study Materials */}
            <section className="py-14 lg:py-16 bg-white dark:bg-slate-900">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-blue-800 dark:text-sky-400">
                      Study Materials & Notes
                    </p>
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                      Sample notes & worksheets
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => (user ? onOpenPortal('student') : onOpenAuth())}
                    className="text-xs font-semibold text-blue-800 dark:text-sky-300 hover:underline cursor-pointer"
                  >
                    Full library in Student Portal →
                  </button>
                </div>

                <div className="grid lg:grid-cols-3 gap-5">
                  {materials.map((m) => (
                    <div
                      key={m.id}
                      className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-blue-800 dark:text-sky-400">{m.className}</span>
                          <span aria-hidden="true">·</span>
                          <span>{m.subject}</span>
                          <span aria-hidden="true">·</span>
                          <span>{m.medium}</span>
                          {m.isSample && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-700 dark:text-amber-400">Sample</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {m.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{m.summary}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReadingMaterial(m)}
                        className="w-fit inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-blue-800 dark:border-sky-500 text-blue-900 dark:text-sky-300 hover:bg-blue-50 dark:hover:bg-blue-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Read / Print
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ================= RESULTS, TESTIMONIALS & NOTICES PAGE ================= */}
        {activePage === 'results' && (
          <>
            <PageHeader
              breadcrumbLabel="Results"
              title="Topper Results & Achievements"
              subtitle="Celebrating our district and state-level performers, parent feedback, and latest institute announcements."
              onNavigatePage={onNavigatePage}
            />

            <section className="py-14 lg:py-16 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                {/* Prestige Honor Roll Plate */}
                <div className="bg-blue-950 text-white rounded-xl border border-blue-800 overflow-hidden grid lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-5 bg-slate-950 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-blue-800/80">
                    <BrandImage
                      src={IMAGES.topperAditya}
                      alt="Aditya Bhushan Pandey — Sultanpur District Topper and UP State Rank 6 at Krishna Coaching Center"
                      fallbackLabel="Aditya Bhushan Pandey — 96.83%"
                      className="w-full h-full max-h-[460px] object-contain"
                    />
                  </div>

                  <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center space-y-5">
                    <div className="flex flex-wrap items-center gap-2 text-sky-200 text-xs font-semibold">
                      <Award className="w-4 h-4 shrink-0" />
                      <span>Featured Merit Honor · {featuredTopper.session}</span>
                      <span aria-hidden="true">·</span>
                      <span>{featuredTopper.className} ({featuredTopper.board})</span>
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                          {featuredTopper.studentName}
                        </h2>
                        <p className="text-base sm:text-lg text-sky-200 font-semibold mt-2">
                          {featuredTopper.title} · {featuredTopper.rankText}
                        </p>
                      </div>
                      <div className="lg:text-right">
                        <p className="font-mono text-4xl sm:text-5xl font-bold tracking-tight tabular-nums text-white">
                          {featuredTopper.score}
                        </p>
                        <p className="text-xs text-blue-200 mt-0.5">Aggregate Board Marks</p>
                      </div>
                    </div>

                    <p className="text-sm sm:text-base text-blue-100 leading-relaxed max-w-2xl">
                      {featuredTopper.description ||
                        'Recognized among the top scholars in Uttar Pradesh for outstanding command over Mathematics and Science through dedicated mentoring at Krishna Coaching Center.'}
                    </p>

                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-blue-800">
                      <div>
                        <p className="text-xs text-blue-300">District Rank</p>
                        <p className="font-display text-lg font-bold text-white">1st (Sultanpur)</p>
                      </div>
                      <div>
                        <p className="text-xs text-blue-300">State Merit</p>
                        <p className="font-display text-lg font-bold text-white">UP Rank 6</p>
                      </div>
                      <div>
                        <p className="text-xs text-blue-300">Session</p>
                        <p className="font-mono text-lg font-bold text-white tabular-nums">{featuredTopper.session}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {otherAchievements.length > 0 && (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {otherAchievements.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>{item.className} · {item.board}</span>
                          <span className="font-mono tabular-nums">{item.session}</span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                          {item.studentName}
                        </h3>
                        <p className="font-mono text-2xl font-bold text-blue-800 dark:text-sky-400 tabular-nums">
                          {item.score}
                        </p>
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {item.title} · {item.rankText}
                        </p>
                        {item.isSample && (
                          <p className="text-xs text-amber-700 dark:text-amber-400">Sample record</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Announcements & Testimonials */}
            <section className="py-14 lg:py-16 bg-white dark:bg-slate-900">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10">
                <div className="lg:col-span-5 space-y-5">
                  <div>
                    <p className="text-xs font-semibold text-blue-800 dark:text-sky-400">
                      Latest Announcements
                    </p>
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                      Notice board
                    </h2>
                  </div>

                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950">
                    {announcements.map((a) => (
                      <div key={a.id} className="p-5 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-blue-800 dark:text-sky-400 capitalize">
                            {a.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{a.targetClass}</span>
                          {a.pinned && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-slate-700 dark:text-slate-300">Pinned</span>
                            </>
                          )}
                          {a.isSample && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-700 dark:text-amber-400">Sample</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {a.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {a.message}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-5">
                  <div>
                    <p className="text-xs font-semibold text-blue-800 dark:text-sky-400">
                      Testimonials
                    </p>
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                      What parents and students value
                    </h2>
                  </div>

                  <div className="space-y-4">
                    {testimonials.map((item) => (
                      <blockquote
                        key={item.id}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3"
                      >
                        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                          “{item.quote}”
                        </p>
                        <footer className="pt-3 border-t border-slate-200 dark:border-slate-800">
                          <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {item.role} · Session {item.session}
                          </p>
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* ================= ONLINE ADMISSION PAGE ================= */}
        {activePage === 'admission' && (
          <>
            <PageHeader
              breadcrumbLabel="Admission"
              title={`Online Admission · Session ${INSTITUTE.session}`}
              subtitle="Submit student details below to receive an instant Application Number. Limited seats per batch for focused personal mentoring."
              onNavigatePage={onNavigatePage}
            />

            <section className="py-14 lg:py-16 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {admConfirmation ? (
                  <div className="bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-800 rounded-xl p-8 text-center space-y-4">
                    <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                      Admission Application Received
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Thank you, <span className="font-semibold">{admConfirmation.name}</span> ({admConfirmation.className}). Save your Application Number for reference:
                    </p>
                    <p className="font-mono text-3xl font-bold text-blue-900 dark:text-sky-300 tabular-nums tracking-wide">
                      {admConfirmation.appNo}
                    </p>
                    <p className="text-xs text-slate-500">
                      Our office at Kadipur will reach out shortly, or call {INSTITUTE.phones.join(' / ')} with this reference number.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-blue-800 text-blue-900 dark:text-sky-300 dark:border-sky-500 text-sm font-semibold cursor-pointer"
                      >
                        <Printer className="w-4 h-4" />
                        Print Confirmation
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdmConfirmation(null)}
                        className="px-4 py-2 rounded-lg bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
                      >
                        Submit Another Application
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleAdmissionSubmit}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-5 shadow-xs"
                  >
                    {admError && (
                      <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{admError}</span>
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Student Full Name *
                        </label>
                        <input
                          required
                          value={admName}
                          onChange={(e) => setAdmName(e.target.value)}
                          placeholder="Full name"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Father’s Name *
                        </label>
                        <input
                          required
                          value={admFather}
                          onChange={(e) => setAdmFather(e.target.value)}
                          placeholder="Father's name"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Mother’s Name
                        </label>
                        <input
                          value={admMother}
                          onChange={(e) => setAdmMother(e.target.value)}
                          placeholder="Mother's name"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Date of Birth
                        </label>
                        <input
                          type="date"
                          value={admDob}
                          onChange={(e) => setAdmDob(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Mobile Number *
                        </label>
                        <input
                          required
                          type="tel"
                          value={admMobile}
                          onChange={(e) => setAdmMobile(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Email (Optional)
                        </label>
                        <input
                          type="email"
                          value={admEmail}
                          onChange={(e) => setAdmEmail(e.target.value)}
                          placeholder="student@example.com"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Class / Batch *
                        </label>
                        <select
                          value={admClass}
                          onChange={(e) => setAdmClass(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                        >
                          {CLASS_OPTIONS.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Board / Track *
                        </label>
                        <select
                          value={admBoard}
                          onChange={(e) => setAdmBoard(e.target.value as BoardType)}
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                        >
                          {BOARD_OPTIONS.map((b) => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                        Select Subjects *
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {SUBJECT_OPTIONS.map((sub) => {
                          const active = admSubjects.includes(sub);
                          return (
                            <button
                              key={sub}
                              type="button"
                              onClick={() => toggleSubject(sub)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-blue-900 border-blue-900 text-white dark:bg-blue-600 dark:border-blue-600'
                                  : 'bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                              }`}
                            >
                              {sub}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Previous School (Optional)
                        </label>
                        <input
                          value={admPrevSchool}
                          onChange={(e) => setAdmPrevSchool(e.target.value)}
                          placeholder="School name"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Home Address
                        </label>
                        <input
                          value={admAddress}
                          onChange={(e) => setAdmAddress(e.target.value)}
                          placeholder="Village / Locality, Kadipur"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                      <p className="text-xs text-slate-500">
                        Need help filling this form? Call {INSTITUTE.phones.join(' or ')}.
                      </p>
                      <button
                        type="submit"
                        disabled={admSubmitting}
                        className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                      >
                        {admSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        {admSubmitting ? 'Submitting...' : 'Submit Admission Form'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </section>

            {/* Frequently Asked Questions */}
            <section className="py-14 lg:py-16 bg-white dark:bg-slate-900">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10">
                <div className="lg:col-span-4 space-y-2">
                  <p className="text-xs font-semibold text-blue-800 dark:text-sky-400">
                    Frequently Asked Questions
                  </p>
                  <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                    Common questions about admissions & batches
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Speak directly with our desk on {INSTITUTE.phones.join(' or ')}.
                  </p>
                </div>

                <div className="lg:col-span-8 divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {FAQ_ITEMS.map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={idx} className="bg-slate-50/60 dark:bg-slate-950">
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                        >
                          <span className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                            {faq.q}
                          </span>
                          {isOpen ? (
                            <ChevronUp className="w-4 h-4 text-blue-800 dark:text-sky-400 shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ================= CONTACT & LOCATION PAGE ================= */}
        {activePage === 'contact' && (
          <>
            <PageHeader
              breadcrumbLabel="Contact"
              title="Contact & Campus Location"
              subtitle="Visit Krishna Coaching Center in Kadipur, Sultanpur, or send an inquiry for batch timings and demo classes."
              onNavigatePage={onNavigatePage}
            />

            <section className="py-14 lg:py-16 bg-white dark:bg-slate-900">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                      <div className="flex items-center gap-2 text-blue-800 dark:text-sky-400 text-sm font-semibold">
                        <MapPin className="w-4 h-4" />
                        Campus Address
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {INSTITUTE.fullAddress}
                      </p>
                      <div className="flex flex-wrap gap-3 pt-1">
                        <button
                          type="button"
                          onClick={handleCopyAddress}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-800 dark:text-sky-400 hover:underline cursor-pointer"
                        >
                          {copiedAddr ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          {copiedAddr ? 'Copied' : 'Copy Address'}
                        </button>
                        <a
                          href={INSTITUTE.mapDirectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 dark:text-sky-400 hover:underline"
                        >
                          Get Directions
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                      <div className="flex items-center gap-2 text-blue-800 dark:text-sky-400 text-sm font-semibold">
                        <Phone className="w-4 h-4" />
                        Call or WhatsApp
                      </div>
                      <div className="space-y-1.5">
                        {INSTITUTE.phones.map((num) => (
                          <a
                            key={num}
                            href={`tel:+91${num}`}
                            className="block font-mono text-base font-bold text-slate-900 dark:text-white hover:text-blue-800 dark:hover:text-sky-300 tabular-nums"
                          >
                            +91 {num}
                          </a>
                        ))}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                        Director: {INSTITUTE.director} ({INSTITUTE.directorQualification})
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 h-80 bg-slate-100 dark:bg-slate-800">
                    <iframe
                      title="Krishna Coaching Center Kadipur Sultanpur Location Map"
                      src={INSTITUTE.mapEmbedUrl}
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                </div>

                <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      Send an Inquiry
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Ask about batch timings, fee structure, or demo classes.
                    </p>
                  </div>

                  {inqDone && (
                    <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                      Inquiry submitted successfully! Our team will contact you shortly.
                    </div>
                  )}
                  {inqError && (
                    <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
                      {inqError}
                    </div>
                  )}

                  <form onSubmit={handleInquirySubmit} className="space-y-3.5">
                    <input
                      required
                      value={inqName}
                      onChange={(e) => setInqName(e.target.value)}
                      placeholder="Your Name *"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                    <input
                      required
                      type="tel"
                      value={inqMobile}
                      onChange={(e) => setInqMobile(e.target.value)}
                      placeholder="Mobile Number *"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="email"
                        value={inqEmail}
                        onChange={(e) => setInqEmail(e.target.value)}
                        placeholder="Email (optional)"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                      <select
                        value={inqClass}
                        onChange={(e) => setInqClass(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        {CLASS_OPTIONS.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      required
                      rows={4}
                      value={inqMsg}
                      onChange={(e) => setInqMsg(e.target.value)}
                      placeholder="How can we help you? *"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      disabled={inqSubmitting}
                      className="w-full py-2.5 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                    >
                      {inqSubmitting ? 'Sending...' : 'Send Inquiry'}
                    </button>
                  </form>
                </div>
              </div>
            </section>
          </>
        )}
      </div>

      {/* Shared Multi-Page Footer */}
      <SiteFooter onNavigatePage={onNavigatePage} />

      {/* Public Study Material Reader Modal */}
      {readingMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <div className="w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden print-only-area">
            <div className="flex items-start justify-between gap-4 px-6 py-4 bg-blue-950 text-white">
              <div>
                <p className="text-xs text-sky-200">
                  {readingMaterial.className} · {readingMaterial.subject} · {readingMaterial.medium}
                </p>
                <h3 className="font-display text-lg font-bold mt-0.5">{readingMaterial.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setReadingMaterial(null)}
                className="no-print w-8 h-8 rounded-lg flex items-center justify-center hover:bg-blue-900 cursor-pointer"
                aria-label="Close material"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 max-h-[68vh] overflow-y-auto academic-prose text-slate-800 dark:text-slate-200">
              <ReactMarkdown>{readingMaterial.content}</ReactMarkdown>
            </div>
            <div className="no-print px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
