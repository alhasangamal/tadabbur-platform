import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuranData } from '../context/QuranDataContext';
import toast from 'react-hot-toast';
import { API_BASE } from '../config';
import { SPRING } from '../components/motion';
import { haptic } from '../native';
import {
  Mail,
  Code,
  Database,
  BrainCircuit,
  MessageSquare,
  Send,
  CheckCircle2,
  Clock,
  AlertCircle,
  Sparkles,
  BookOpen,
  Globe,
  MessageCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';

const DRAFT_KEY = 'tadabbur_contact_draft';
const EMPTY_FORM = { type: 'general', name: '', email: '', page: '', message: '' };
const SEND_FAILED = 'تعذر إرسال الرسالة حالياً.';

export default function AboutPage() {
  const { isRtl } = useQuranData();
  const [formData, setFormData] = useState(() => {
    try {
      return { ...EMPTY_FORM, ...JSON.parse(localStorage.getItem(DRAFT_KEY)) };
    } catch {
      return EMPTY_FORM;
    }
  });
  const [sent, setSent] = useState(null); // the last message: { text, delivered }
  const [errorMessage, setErrorMessage] = useState('');

  // The contact form is all that needs the server; wake it while the visitor writes
  useEffect(() => {
    fetch(`${API_BASE}/health`).catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTypeSelect = (type) => {
    setFormData((prev) => ({ ...prev, type }));
  };

  // Shows the message as sent right away: the server can take a minute to wake up.
  // The text stays on the phone until the server has it, and comes back if sending fails.
  const handleSubmit = async (e) => {
    e.preventDefault();
    const message = Object.fromEntries(Object.entries(formData).map(([key, value]) => [key, value.trim()]));
    localStorage.setItem(DRAFT_KEY, JSON.stringify(message));
    setErrorMessage('');
    setSent({ text: message.message, delivered: false });
    setFormData(EMPTY_FORM);

    try {
      const response = await fetch(`${API_BASE}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(message),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(typeof data.detail === 'string' ? data.detail : SEND_FAILED);
      }
      localStorage.removeItem(DRAFT_KEY);
      setSent({ text: message.message, delivered: true });
      haptic('success');
    } catch (error) {
      const reason = error instanceof TypeError ? 'تعذر الاتصال بالخادم. تحقق من الإنترنت.' : error.message;
      setSent(null);
      setFormData((current) => (current.message ? current : message));
      setErrorMessage(`${reason} رسالتك محفوظة ويمكنك إعادة إرسالها.`);
      haptic('warning');
      toast.error('لم تصل رسالتك، وهي محفوظة في صفحة عن المنصة', { duration: 6000 });
    }
  };

  const messageTypes = [
    { id: 'bug', label: 'الإبلاغ عن خطأ', icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800' },
    { id: 'suggestion', label: 'اقتراح', icon: Sparkles, color: 'text-gold-500', bg: 'bg-gold-50 dark:bg-gold-900/20', border: 'border-gold-200 dark:border-gold-800' },
    { id: 'correction', label: 'تصحيح بيانات', icon: BookOpen, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-200 dark:border-blue-800' },
    { id: 'general', label: 'عام', icon: MessageSquare, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-800' },
  ];

  const pages = [
    'الصفحة الرئيسية',
    'فهرس السور',
    'عرض السورة',
    'الرسم البياني للمفاهيم',
    'آيات الأحكام',
    'الناسخ والمنسوخ',
    'التشريعات',
    'الأمثال القرآنية',
    'المتشابهات',
    'الثنائيات',
    'القصص القرآنية',
    'أخرى',
  ];

  return (
    <div className="w-full max-w-5xl mx-auto space-y-12 animate-fade pb-20 px-4 md:px-0">
      <Helmet>
        <title>عن المنصة وتواصل معنا | منصة تدبر</title>
        <meta
          name="description"
          content="تعرّف على منصة تدبر، مشروع غير ربحي خالص لوجه الله يهدف لخدمة كتاب الله وتسهيل تدبر آياته."
        />
      </Helmet>

      <div className="text-center space-y-4 pt-4">
        <h1 className="text-4xl md:text-5xl font-bold font-kufi text-emerald-900 dark:text-emerald-400">
          من نحن
        </h1>
        <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">
          مشروع تقني غير ربحي، قائم على الجهود الذاتية، يهدف إلى توظيف أحدث تقنيات الويب والذكاء الاصطناعي لخدمة كتاب الله، وتيسير تدبره،
          وعرض علومه بطريقة معاصرة وتفاعلية.
        </p>
      </div>

      <div className="flex flex-col gap-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl overflow-hidden h-fit w-full"
        >
          <div className="bg-gradient-to-br from-emerald-800 to-emerald-900 p-8 md:p-12 text-center relative overflow-hidden flex flex-col md:flex-row items-center gap-8 justify-center">
            <div className="absolute top-0 right-0 opacity-10">
              <Database className="w-64 h-64 -mr-10 -mt-10" />
            </div>

            <div className="relative z-10 flex-shrink-0">
              <div className="w-48 h-48 rounded-full mb-4 shadow-2xl ring-4 ring-gold-400/80 ring-offset-8 ring-offset-emerald-900/50 mx-auto relative overflow-hidden">
                <img
                  src="/WhatsApp Image 2025-09-29 at 21.35.26_7739398b.jpg"
                  alt="Alhassan Gamal"
                  className="w-full h-full object-cover object-top"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://ui-avatars.com/api/?name=Alhassan+Gamal&background=047857&color=fff';
                  }}
                />
              </div>
            </div>

            <div className={`relative z-10 flex flex-col items-center ${isRtl ? 'md:items-start md:text-right' : 'md:items-start md:text-left'} text-center`}>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">الحسن جمال</h2>
              <p className="text-gold-400 font-medium tracking-wide text-lg md:text-xl">عالم بيانات وخبير تحليلات استراتيجية</p>
              <p className="text-emerald-100/80 text-md mt-1" dir="ltr">Data Scientist & Strategic Analytics Expert</p>

              <div className="flex items-center gap-3 mt-6">
                <a href="https://www.linkedin.com/in/alhasan-gamal-480473173/" target="_blank" rel="noopener noreferrer" className="p-2.5 bg-white/10 hover:bg-white/20 hover:scale-110 rounded-full transition-all text-white border border-white/10 hover:border-white/30 shadow-lg" title="LinkedIn">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                    <rect x="2" y="9" width="4" height="12"></rect>
                    <circle cx="4" cy="4" r="2"></circle>
                  </svg>
                </a>
                <a href="https://github.com/alhasangamal" target="_blank" rel="noopener noreferrer" className="p-2.5 bg-white/10 hover:bg-white/20 hover:scale-110 rounded-full transition-all text-white border border-white/10 hover:border-white/30 shadow-lg" title="GitHub">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path>
                    <path d="M9 18c-4.51 2-5-2-7-2"></path>
                  </svg>
                </a>
                <a href="https://alhassanprortfolio.netlify.app/" target="_blank" rel="noopener noreferrer" className="p-2.5 bg-white/10 hover:bg-white/20 hover:scale-110 rounded-full transition-all text-white border border-white/10 hover:border-white/30 shadow-lg" title="Portfolio Website">
                  <Globe className="w-5 h-5" />
                </a>
                <a href="mailto:alhasangamal19@gmail.com" className="p-2.5 bg-white/10 hover:bg-white/20 hover:scale-110 rounded-full transition-all text-white border border-white/10 hover:border-white/30 shadow-lg" title="Email">
                  <Mail className="w-5 h-5" />
                </a>
                <a href="https://api.whatsapp.com/send?phone=201033257024" target="_blank" rel="noopener noreferrer" className="p-2.5 bg-white/10 hover:bg-white/20 hover:scale-110 rounded-full transition-all text-white border border-white/10 hover:border-white/30 shadow-lg" title="WhatsApp">
                  <MessageCircle className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>

          <div className="p-8 md:p-12 space-y-8">
            <div className="space-y-4 max-w-4xl mx-auto">
              <h3 className="text-2xl font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-3 border-b border-gray-100 dark:border-gray-700 pb-3">
                <Code className="w-6 h-6" />
                عن المطور
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-lg text-justify">
                متخصص في هندسة البيانات وبناء نماذج الذكاء الاصطناعي، مع خبرة في تصميم حلول ذكاء الأعمال
                والتحليلات المتقدمة. جاءت منصة تدبر كامتداد لهذه الخبرة لتقديم تجربة قرآنية معاصرة
                تُسهل التدبر والاستكشاف وتربط المعاني والعلاقات بأسلوب بصري وتقني حديث.
              </p>
              
              <div className="bg-emerald-50/50 dark:bg-emerald-900/20 border-r-4 border-emerald-600 p-6 rounded-2xl space-y-3">
                <h4 className="text-xl font-bold text-emerald-900 dark:text-emerald-400 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-gold-500" />
                  النية والاحتساب
                </h4>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg italic">
                  "هذا العمل خالصٌ لوجه الله تعالى، لا نبتغي منه جزاءً ولا شكوراً، بل هو صدقة جارية تهدف لخدمة كتاب الله وتيسير تدبره لكل مسلم ومسلمة حول العالم. نسأل الله أن يتقبل هذا الجهد المتواضع ويجعله في ميزان الحسنات."
                </p>
                <div className="text-emerald-800 dark:text-emerald-500 font-serif text-xl text-center pt-2">
                  ﴿ إِنَّمَا نُطْعِمُكُمْ لِوَجْهِ اللَّهِ لَا نُرِيدُ مِنكُمْ جَزَاءً وَلَا شُكُورًا ﴾
                </div>
              </div>

              <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-lg text-justify">
                المشروع غير ربحي تماماً، والهدف الوحيد هو توظيف التقنية في تسهيل الوصول إلى
                المفاهيم، والموضوعات، والروابط بين السور والآيات في بيئة استخدام واضحة ومريحة.
              </p>
            </div>

            <div className="space-y-4 max-w-4xl mx-auto">
              <h3 className="text-2xl font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-3 border-b border-gray-100 dark:border-gray-700 pb-3">
                <BrainCircuit className="w-6 h-6" />
                التقنيات وراء المنصة
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-lg mb-4">
                تم بناء المنصة باستخدام هيكلية حديثة تجمع بين الواجهة التفاعلية، وواجهات برمجة
                التطبيقات السريعة، وقواعد البيانات العلائقية والرسمية.
              </p>
              <div className="flex flex-wrap gap-3">
                {['Python', 'FastAPI', 'React', 'Neo4j', 'PostgreSQL', 'TailwindCSS', 'Playwright', 'Machine Learning'].map((tech) => (
                  <span key={tech} className="px-4 py-2 bg-sand-100 dark:bg-gray-700 text-emerald-800 dark:text-emerald-300 rounded-full text-md font-medium border border-sand-200 dark:border-gray-600 shadow-sm transition-transform hover:scale-105" dir="ltr">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl p-8 md:p-12 w-full max-w-4xl mx-auto"
        >
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-2">
              <Mail className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              تواصل معنا
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              يمكنك إرسال اقتراح، بلاغ خطأ، أو تصحيح بيانات، وسيتم إرساله فعليًا إلى البريد المخصص للاستقبال.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">
                نوع الرسالة <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {messageTypes.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => handleTypeSelect(type.id)}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-300 ${
                      formData.type === type.id
                        ? `${type.bg} ${type.border} ${type.color} shadow-md scale-[1.02]`
                        : 'border-gray-100 dark:border-gray-700 hover:border-emerald-200 dark:hover:border-emerald-800 text-gray-500 bg-gray-50 dark:bg-gray-800/50'
                    }`}
                  >
                    <type.icon className={`w-6 h-6 mb-2 ${formData.type === type.id ? type.color : 'text-gray-400'}`} />
                    <span className="font-medium text-sm">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">
                  الاسم
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="اكتب اسمك هنا..."
                  className="w-full bg-sand-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="example@mail.com"
                  dir="ltr"
                  className="w-full bg-sand-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">
                الصفحة / القسم المعني
              </label>
              <select
                name="page"
                value={formData.page}
                onChange={handleChange}
                className="w-full bg-sand-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all appearance-none"
              >
                <option value="">-- اختر الصفحة (اختياري) --</option>
                {pages.map((page) => (
                  <option key={page} value={page}>{page}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">
                نص الرسالة <span className="text-red-500">*</span>
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={5}
                placeholder="اكتب تفاصيل الرسالة هنا بدقة..."
                className="w-full bg-sand-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all resize-none"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={(sent && !sent.delivered) || !formData.message.trim()}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
              <span>{errorMessage ? 'إعادة المحاولة' : 'إرسال الرسالة'}</span>
            </button>

            {sent && (
              <motion.div
                role="status"
                initial={{ opacity: 0, y: 24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={SPRING.gentle}
                className="rounded-2xl rounded-tr-md bg-emerald-50 dark:bg-emerald-900/30 px-5 py-4 text-emerald-950 dark:text-emerald-50"
              >
                <p className="whitespace-pre-wrap line-clamp-4">{sent.text}</p>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-300">
                  {sent.delivered ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                  {sent.delivered ? 'وصلت رسالتك. شكرًا لتواصلك.' : 'في الطريق، يمكنك متابعة التصفح'}
                </p>
              </motion.div>
            )}

            {errorMessage && (
              <div role="alert" className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 px-4 py-3 text-sm text-red-700 dark:text-red-300">
                {errorMessage}
              </div>
            )}
          </form>
        </motion.div>
      </div>
    </div>
  );
}
