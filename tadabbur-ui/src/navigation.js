import {
  ArrowLeftRight, Binary, Copy, FlaskConical, Gavel, Globe, Hand, Hash, History, Library,
  MessageSquare, MoonStar, Scale, Scroll, Shield, Sparkles, User,
} from 'lucide-react';

/** The study sections, shared by the header menus, the mobile menu and the search. */
export const SECTION_GROUPS = [
  {
    title: 'الأحكام',
    icon: Gavel,
    links: [
      { name: 'آيات الأحكام', path: '/ahkam', icon: Gavel },
      { name: 'الناسخ والمنسوخ', path: '/nasikh', icon: ArrowLeftRight },
      { name: 'التشريعات', path: '/tashriaat', icon: Scale },
    ],
  },
  {
    title: 'البلاغة',
    icon: Sparkles,
    links: [
      { name: 'الأمثال القرآنية', path: '/amthal', icon: Sparkles },
      { name: 'المتشابهات والروابط', path: '/mutash', icon: Copy },
      { name: 'الثنائيات القرآنية', path: '/contrasts', icon: Scale },
      { name: 'الفواصل القرآنية', path: '/endings', icon: Hash },
    ],
  },
  {
    title: 'القصص',
    icon: Library,
    links: [
      { name: 'القصص القرآنية', path: '/stories', icon: Library },
      { name: 'شخصيات القرآن', path: '/characters', icon: User },
      { name: 'الحوارات القرآنية', path: '/dialogues', icon: MessageSquare },
    ],
  },
  {
    title: 'العلوم',
    icon: FlaskConical,
    links: [
      { name: 'الآيات الكونية', path: '/cosmic', icon: Globe },
      { name: 'أقسام الله', path: '/aqsam', icon: Scroll },
      { name: 'الأرقام القرآنية', path: '/arqam', icon: Binary },
      { name: 'أسباب النزول', path: '/asbab', icon: History },
    ],
  },
  {
    title: 'العبادات',
    icon: MoonStar,
    links: [
      { name: 'الأدعية القرآنية', path: '/duas', icon: Hand },
      { name: 'أسماء الله الحسنى', path: '/asma', icon: Sparkles },
      { name: 'حصن المسلم', path: '/hisnmuslim', icon: Shield },
    ],
  },
];

export const SECTIONS = SECTION_GROUPS.flatMap((group) => group.links);
