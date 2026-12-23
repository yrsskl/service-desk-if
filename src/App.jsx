import React, { useState, useMemo, useRef, useEffect } from 'react';
import { loadCloudState, saveCloudState, subscribeCloudState } from './lib/cloudSync';
import {
  LayoutDashboard,
  Wrench,
  Repeat,
  Users,
  Calendar as CalendarIcon,
  BarChart3,
  Settings,
  Plus,
  Search,
  Bell,
  Sun,
  Moon,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Package,
  UserCheck,
  Download,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  Phone,
  Store,
  User,
  MessageSquare,
  History,
  Image as ImageIcon,
  Trash2,
  Edit3,
  Filter,
  ArrowUpDown,
  Columns,
  Table as TableIcon,
  Shield,
  Activity,
  TrendingUp,
  Layers,
  Cpu,
  Check,
  AlertCircle,
  CalendarClock,
  ExternalLink,
  Printer,
  Copy,
  Database,
  Upload,
  RotateCcw,
  Keyboard,
  Send
} from 'lucide-react';

// --- КОНСТАНТИ ТА ДОВІДНИКИ ---

const MAIN_STORE_NAME = 'Івано-Франківськ, вул. Бельведерська, 32б';
const STORAGE_KEY = 'service_desk_if_crm_v1';

const SERVICE_CATEGORIES = [
  'Чистка ПК',
  'Збірка ПК',
  'Перезбірка ПК',
  'Діагностика ПК',
  'Налаштування ПК',
  'Чистка відеокарти',
  'Чистка ноутбука'
];

const SERVICE_STATUSES = [
  'Новий запис',
  'Очікує приймання',
  'Прийнято',
  'Очікує майстра',
  'У роботі',
  'Очікує запчастини',
  'Потрібне погодження клієнта',
  'Готово',
  'Видано клієнту',
  'Скасовано'
];

const TRADEIN_STATUSES = [
  'Новий запис',
  'Очікує приймання',
  'Прийнято на перевірку',
  'На перевірці',
  'Потрібна додаткова діагностика',
  'Перевірку завершено',
  'Очікує рішення клієнта',
  'Угоду завершено',
  'Відмовлено'
];

const PRIORITIES = ['Низький', 'Середній', 'Високий', 'Терміновий'];
const ROLES = ['Адміністратор', 'Керівник', 'Продавець', 'Майстер'];

const INITIAL_STORES = [
  { id: 's1', name: MAIN_STORE_NAME, address: 'м. Івано-Франківськ, вул. Бельведерська, 32б' }
];

const INITIAL_EMPLOYEES = [
  { id: 'e1', name: 'Максим Савченко', role: 'Майстер', store: MAIN_STORE_NAME },
  { id: 'e2', name: 'Олександр Коваленко', role: 'Майстер', store: MAIN_STORE_NAME },
  { id: 'e3', name: 'Ірина Мельник', role: 'Продавець', store: MAIN_STORE_NAME },
  { id: 'e4', name: 'Андрій Ткаченко', role: 'Керівник', store: MAIN_STORE_NAME }
];

const INITIAL_CUSTOMERS = [
  { id: 'c1', name: 'Тарас Шевчук', phone: '+380671234567', createdAt: '2026-10-12' },
  { id: 'c2', name: 'Марія Поліщук', phone: '+380509876543', createdAt: '2026-11-05' },
  { id: 'c3', name: 'Володимир Лисенко', phone: '+380931112233', createdAt: '2026-11-20' },
  { id: 'c4', name: 'Наталія Олійник', phone: '+380684445566', createdAt: '2026-12-01' },
  { id: 'c5', name: 'Ігор Романюк', phone: '+380957778899', createdAt: '2026-12-10' },
  { id: 'c6', name: 'Сергій Павленко', phone: '+380632223344', createdAt: '2026-12-15' }
];

const addHours = (hours) => {
  const d = new Date(Date.now() + hours * 3600000);
  return d.toISOString().slice(0, 16);
};

const addDays = (days, hour = 14) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString().slice(0, 16);
};

const nowIso = () => new Date().toISOString().slice(0, 16);

const INITIAL_SERVICE_ORDERS = [
  {
    id: 'SRV-2041',
    customerId: 'c1',
    customerName: 'Тарас Шевчук',
    phone: '+380671234567',
    store: MAIN_STORE_NAME,
    serviceType: 'Чистка відеокарти',
    deviceType: 'Відеокарта',
    deviceModel: 'ASUS TUF GeForce RTX 4070 Ti 12GB',
    description: 'Заміна термопасти та термопрокладок, під навантаженням гріється до 88°C.',
    createdAt: addDays(-2, 10),
    statusUpdatedAt: addHours(-29),
    plannedDate: addDays(-1, 18),
    deadline: addHours(-5),
    assignee: 'Максим Савченко',
    managerComment: 'Клієнт просив передзвонити перед заміною прокладок.',
    price: 1200,
    status: 'У роботі',
    priority: 'Високий',
    photos: [],
    comments: [
      { id: 'cm1', author: 'Максим Савченко', text: 'Розібрав карту, термопаста висохла. Прокладки в нормі.', date: addDays(-1, 11) }
    ],
    history: [
      { id: 'h1', date: addDays(-2, 10), author: 'Ірина Мельник', action: 'Створено замовлення зі статусом "Новий запис"' },
      { id: 'h2', date: addDays(-1, 10), author: 'Максим Савченко', action: 'Змінено статус на "У роботі"' }
    ]
  },
  {
    id: 'SRV-2042',
    customerId: 'c2',
    customerName: 'Марія Поліщук',
    phone: '+380509876543',
    store: MAIN_STORE_NAME,
    serviceType: 'Збірка ПК',
    deviceType: 'Системний блок',
    deviceModel: 'Ryzen 7 7800X3D + RTX 4080 Super + 32GB DDR5',
    description: 'Повна збірка в корпусі Lian Li O11 Dynamic, кабель-менеджмент, оновлення BIOS.',
    createdAt: addDays(0, 9),
    statusUpdatedAt: addHours(-3),
    plannedDate: addDays(0, 19),
    deadline: addHours(4),
    assignee: 'Олександр Коваленко',
    managerComment: 'Усі комплектуючі зі складу вже на видачі.',
    price: 2500,
    status: 'Очікує майстра',
    priority: 'Терміновий',
    photos: [],
    comments: [],
    history: [
      { id: 'h3', date: addDays(0, 9), author: 'Ірина Мельник', action: 'Створено замовлення зі статусом "Очікує майстра"' }
    ]
  },
  {
    id: 'SRV-2043',
    customerId: 'c3',
    customerName: 'Володимир Лисенко',
    phone: '+380931112233',
    store: MAIN_STORE_NAME,
    serviceType: 'Чистка ноутбука',
    deviceType: 'Ноутбук',
    deviceModel: 'Lenovo Legion 5 Pro 16ACH6H',
    description: 'Профілактична чистка від пилу та заміна на фазовий перехід Honeywell PTM7950.',
    createdAt: addDays(-1, 14),
    statusUpdatedAt: addHours(-18),
    plannedDate: addDays(1, 16),
    deadline: addDays(2, 18),
    assignee: 'Максим Савченко',
    managerComment: 'Клієнт забере після 18:00.',
    price: 1100,
    status: 'Прийнято',
    priority: 'Середній',
    photos: [],
    comments: [],
    history: [
      { id: 'h4', date: addDays(-1, 14), author: 'Максим Савченко', action: 'Прийнято на сервіс' }
    ]
  },
  {
    id: 'SRV-2044',
    customerId: 'c4',
    customerName: 'Наталія Олійник',
    phone: '+380684445566',
    store: MAIN_STORE_NAME,
    serviceType: 'Діагностика ПК',
    deviceType: 'Системний блок',
    deviceModel: 'EVOLVE GamePart i5-12400F / RX 6700 XT',
    description: 'Не запускається після перепаду напруги. Перевірити БЖ та материнську плату.',
    createdAt: addDays(-4, 12),
    statusUpdatedAt: addDays(-3, 10),
    plannedDate: addDays(-2, 15),
    deadline: addDays(-1, 12),
    assignee: 'Андрій Ткаченко',
    managerComment: 'Потрібно погодити заміну БЖ be quiet! 650W.',
    price: 500,
    status: 'Потрібне погодження клієнта',
    priority: 'Високий',
    photos: [],
    comments: [
      { id: 'cm2', author: 'Андрій Ткаченко', text: 'Клієнтка не бере слухавку, написали у Viber.', date: addDays(-1, 16) }
    ],
    history: [
      { id: 'h5', date: addDays(-4, 12), author: 'Андрій Ткаченко', action: 'Створено замовлення' },
      { id: 'h6', date: addDays(-3, 10), author: 'Андрій Ткаченко', action: 'Змінено статус на "Потрібне погодження клієнта"' }
    ]
  },
  {
    id: 'SRV-2045',
    customerId: 'c5',
    customerName: 'Ігор Романюк',
    phone: '+380957778899',
    store: MAIN_STORE_NAME,
    serviceType: 'Налаштування ПК',
    deviceType: 'Системний блок',
    deviceModel: 'Custom PC Core i7-13700K / RX 7800 XT',
    description: 'Встановлення Windows 11 Pro, драйверів, андервольтинг процесора.',
    createdAt: addDays(-1, 11),
    statusUpdatedAt: addHours(-2),
    plannedDate: addDays(0, 13),
    deadline: addDays(0, 18),
    assignee: 'Олександр Коваленко',
    managerComment: 'Готово до видачі, СМС відправлено.',
    price: 900,
    status: 'Готово',
    priority: 'Середній',
    photos: [],
    comments: [],
    history: [
      { id: 'h7', date: addDays(-1, 11), author: 'Олександр Коваленко', action: 'Створено замовлення' },
      { id: 'h8', date: addDays(0, 11), author: 'Олександр Коваленко', action: 'Змінено статус на "Готово"' }
    ]
  },
  {
    id: 'SRV-2046',
    customerId: 'c6',
    customerName: 'Сергій Павленко',
    phone: '+380632223344',
    store: MAIN_STORE_NAME,
    serviceType: 'Чистка ПК',
    deviceType: 'Системний блок',
    deviceModel: 'MSI MPG Trident AS',
    description: 'Комплексна чистка корпусу, заміна термопасти на CPU.',
    createdAt: addDays(0, 8),
    statusUpdatedAt: addHours(-1),
    plannedDate: addDays(0, 12),
    deadline: addDays(0, 16),
    assignee: 'Олександр Коваленко',
    managerComment: 'Оплачено карткою.',
    price: 850,
    status: 'Видано клієнту',
    priority: 'Низький',
    photos: [],
    comments: [],
    history: [
      { id: 'h9', date: addDays(0, 8), author: 'Олександр Коваленко', action: 'Створено замовлення' },
      { id: 'h10', date: addDays(0, 12), author: 'Олександр Коваленко', action: 'Видано клієнту' }
    ]
  },
  {
    id: 'SRV-2047',
    customerId: 'c1',
    customerName: 'Тарас Шевчук',
    phone: '+380671234567',
    store: MAIN_STORE_NAME,
    serviceType: 'Перезбірка ПК',
    deviceType: 'Системний блок',
    deviceModel: 'NZXT H7 Flow (перенос зі старого корпусу)',
    description: 'Перенос комплектуючих у новий корпус та встановлення СРО Arctic Liquid Freezer III.',
    createdAt: addDays(0, 11),
    statusUpdatedAt: addHours(-1),
    plannedDate: addDays(1, 15),
    deadline: addDays(1, 18),
    assignee: 'Максим Савченко',
    managerComment: 'Очікуємо приймання системника від клієнта.',
    price: 1800,
    status: 'Очікує приймання',
    priority: 'Середній',
    photos: [],
    comments: [],
    history: [
      { id: 'h11', date: addDays(0, 11), author: 'Ірина Мельник', action: 'Створено новий запис' }
    ]
  }
];

const INITIAL_TRADEIN_ORDERS = [
  {
    id: 'TI-501',
    customerId: 'c3',
    customerName: 'Володимир Лисенко',
    phone: '+380931112233',
    store: MAIN_STORE_NAME,
    category: 'Відеокарта',
    brandModel: 'Sapphire Nitro+ AMD Radeon RX 7800 XT 16GB',
    completeness: 'Повний комплект, коробка, чек',
    condition: 'Ідеальний (як новий)',
    conditionComment: 'Пломби на місці, без майнінгу, тихі вентилятори.',
    receivedDate: addDays(-1, 15),
    statusUpdatedAt: addHours(-10),
    deadline: addHours(3),
    assignee: 'Максим Савченко',
    preliminaryPrice: 16500,
    finalPrice: 16000,
    result: 'Схвалено до викупу',
    status: 'На перевірці',
    priority: 'Високий',
    photos: [],
    comments: [
      { id: 'tcm1', author: 'Максим Савченко', text: 'FurMark 30 хв — макс 64°C, пам’ять ок.', date: addDays(0, 10) }
    ],
    history: [
      { id: 'th1', date: addDays(-1, 15), author: 'Максим Савченко', action: 'Створено заявку Trade-In' }
    ]
  },
  {
    id: 'TI-502',
    customerId: 'c2',
    customerName: 'Марія Поліщук',
    phone: '+380509876543',
    store: MAIN_STORE_NAME,
    category: 'Ноутбук',
    brandModel: 'Apple MacBook Air 13 M1 8/256GB Space Gray',
    completeness: 'Ноутбук + оригінальний зарядний пристрій',
    condition: 'Добрий (є дрібні сліди використання)',
    conditionComment: 'Батарея 89%, 190 циклів. Дрібна подряпина на кришці.',
    receivedDate: addDays(-2, 11),
    statusUpdatedAt: addDays(-1, 15),
    deadline: addHours(-2),
    assignee: 'Олександр Коваленко',
    preliminaryPrice: 21000,
    finalPrice: 19500,
    result: 'Очікує підтвердження ціни клієнтом',
    status: 'Очікує рішення клієнта',
    priority: 'Високий',
    photos: [],
    comments: [],
    history: [
      { id: 'th2', date: addDays(-2, 11), author: 'Ірина Мельник', action: 'Прийнято на перевірку' }
    ]
  },
  {
    id: 'TI-503',
    customerId: 'c6',
    customerName: 'Сергій Павленко',
    phone: '+380632223344',
    store: MAIN_STORE_NAME,
    category: 'Відеокарта',
    brandModel: 'Gigabyte GeForce RTX 3070 Gaming OC',
    completeness: 'Тільки карта',
    condition: 'Середній',
    conditionComment: 'Трохи шумлять вентилятори на 80%.',
    receivedDate: addDays(0, 10),
    statusUpdatedAt: addHours(-2),
    deadline: addDays(1, 14),
    assignee: 'Олександр Коваленко',
    preliminaryPrice: 9500,
    finalPrice: null,
    result: 'Очікує тестування',
    status: 'Прийнято на перевірку',
    priority: 'Середній',
    photos: [],
    comments: [],
    history: [
      { id: 'th3', date: addDays(0, 10), author: 'Олександр Коваленко', action: 'Створено заявку Trade-In' }
    ]
  }
];

const INITIAL_LOGS = [
  { id: 'l1', time: '10:42', user: 'Олександр Коваленко', role: 'Майстер', action: 'Оновив статус SRV-2046 на "Видано клієнту"' },
  { id: 'l2', time: '10:15', user: 'Ірина Мельник', role: 'Продавець', action: 'Створила нове замовлення SRV-2047' },
  { id: 'l3', time: '09:50', user: 'Максим Савченко', role: 'Майстер', action: 'Додав коментар до Trade-In TI-501 (RX 7800 XT)' },
  { id: 'l4', time: '09:12', user: 'Андрій Ткаченко', role: 'Керівник', action: 'Змінив дедлайн для SRV-2044' }
];

// --- ДОПОМІЖНІ ФУНКЦІЇ ---

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function getDeadlineInfo(deadline, status) {
  const closedStatuses = ['Готово', 'Видано клієнту', 'Скасовано', 'Угоду завершено', 'Відмовлено'];
  if (closedStatuses.includes(status)) {
    return { color: 'gray', label: 'Завершено', remaining: '—', badgeClass: 'bg-slate-500/15 text-slate-400 border-slate-500/30' };
  }
  if (!deadline) {
    return { color: 'gray', label: 'Без дедлайну', remaining: 'Не вказано', badgeClass: 'bg-slate-500/15 text-slate-400 border-slate-500/30' };
  }

  const now = new Date();
  const dl = new Date(deadline);
  const diffMs = dl - now;
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMs < 0) {
    const overH = Math.abs(diffHours);
    const text = overH >= 24 ? `Прострочено ${Math.floor(overH / 24)}д ${overH % 24}г` : `Прострочено ${overH}г`;
    return { color: 'red', label: 'Прострочено', remaining: text, badgeClass: 'bg-red-500/15 text-red-400 border-red-500/30' };
  }
  if (diffHours <= 24) {
    return { color: 'yellow', label: 'Наближається', remaining: `Залишилось ${diffHours}г`, badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30' };
  }
  return { color: 'green', label: 'В нормі', remaining: `Через ${diffDays}д ${diffHours % 24}г`, badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' };
}

function getStaleDurationText(iso) {
  if (!iso) return 'нещодавно';
  const diffMs = Date.now() - new Date(iso).getTime();
  const hours = Math.max(0, Math.floor(diffMs / 3600000));
  if (hours < 1) return 'без змін < 1 год';
  if (hours < 24) return `без змін ${hours} год`;
  const days = Math.floor(hours / 24);
  return `без змін ${days} дн`;
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Новий запис':
      return 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30';
    case 'Очікує приймання':
    case 'Очікує майстра':
    case 'Очікує запчастини':
      return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    case 'Прийнято':
    case 'Прийнято на перевірку':
    case 'У роботі':
    case 'На перевірці':
      return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30';
    case 'Потрібне погодження клієнта':
    case 'Очікує рішення клієнта':
    case 'Потрібна додаткова діагностика':
      return 'bg-orange-500/15 text-orange-400 border-orange-500/30';
    case 'Готово':
    case 'Видано клієнту':
    case 'Перевірку завершено':
    case 'Угоду завершено':
      return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    case 'Скасовано':
    case 'Відмовлено':
      return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
    default:
      return 'bg-slate-500/15 text-slate-400 border-slate-500/30';
  }
}

function getPriorityBadgeClass(priority) {
  switch (priority) {
    case 'Терміновий':
      return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    case 'Високий':
      return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
    case 'Середній':
      return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30';
    default:
      return 'text-slate-400 bg-slate-500/10 border-slate-500/30';
  }
}

function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function isSameDay(d1, d2) {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

function cleanPhoneForLink(phone) {
  return (phone || '').replace(/[^\d+]/g, '');
}

// --- ГОЛОВНИЙ КОМПОНЕНТ ---

export default function App() {
  const saved = useMemo(() => loadFromStorage(), []);

  const [darkMode, setDarkMode] = useState(saved?.darkMode ?? true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentRole, setCurrentRole] = useState(saved?.currentRole ?? 'Адміністратор');

  // Локальна база в стані + автозбереження у localStorage
  const [stores] = useState(INITIAL_STORES);
  const [employees, setEmployees] = useState(saved?.employees ?? INITIAL_EMPLOYEES);
  const [serviceTypes, setServiceTypes] = useState(
    saved?.serviceTypes ?? [
      'Діагностика',
      'Заміна дисплея',
      'Заміна акумулятора',
      'Чистка / профілактика',
      'Прошивка / налаштування',
      'Інший ремонт',
    ]
  );
  const [customers, setCustomers] = useState(saved?.customers ?? INITIAL_CUSTOMERS);
  const [serviceOrders, setServiceOrders] = useState(saved?.serviceOrders ?? INITIAL_SERVICE_ORDERS);
  const [tradeInOrders, setTradeInOrders] = useState(saved?.tradeInOrders ?? INITIAL_TRADEIN_ORDERS);
  const [logs, setLogs] = useState(saved?.logs ?? INITIAL_LOGS);
  const [lastSavedAt, setLastSavedAt] = useState(() => new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' }));

  useEffect(() => {
    try {
      const payload = { darkMode, currentRole, customers, serviceOrders, tradeInOrders, logs, employees, serviceTypes };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setLastSavedAt(new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' }));
    } catch {
      // ignore quota errors
    }
  }, [darkMode, currentRole, customers, serviceOrders, tradeInOrders, logs, employees, serviceTypes]);
const isRemoteUpdate = useRef(false);
const isCloudLoaded = useRef(false);

  // 1. Завантажуємо дані з хмари при відкритті та слухаємо інші пристрої
  useEffect(() => {
  loadCloudState()
  .then((remote) => {
    if (!remote) return;
    isRemoteUpdate.current = true;
    if (remote.serviceOrders) setServiceOrders(remote.serviceOrders);
    if (remote.tradeInOrders) setTradeInOrders(remote.tradeInOrders);
    if (remote.customers) setCustomers(remote.customers);
    if (remote.logs) setLogs(remote.logs);
    if (remote.employees) setEmployees(remote.employees);
    if (remote.serviceTypes) setServiceTypes(remote.serviceTypes);
  })
  .finally(() => {
    isCloudLoaded.current = true;
  });

    const unsubscribe = subscribeCloudState((remote) => {
      isRemoteUpdate.current = true;
      if (remote.serviceOrders) setServiceOrders(remote.serviceOrders);
      if (remote.tradeInOrders) setTradeInOrders(remote.tradeInOrders);
      if (remote.customers) setCustomers(remote.customers);
      if (remote.logs) setLogs(remote.logs);
      if (remote.employees) setEmployees(remote.employees);
      if (remote.serviceTypes) setServiceTypes(remote.serviceTypes);
    });

    return unsubscribe;
  }, []);

  // 2. Автоматично відправляємо будь-які зміни в Supabase
  useEffect(() => {
    if (!isCloudLoaded.current) return;
    if (isRemoteUpdate.current) {
      isRemoteUpdate.current = false;
      return;
    }
    const timer = setTimeout(() => {
      saveCloudState({
        serviceOrders,
        tradeInOrders,
        customers,
        logs,
        employees,
        serviceTypes,
      });
    }, 500);
    return () => clearTimeout(timer);
 }, [serviceOrders, tradeInOrders, customers, logs, employees, serviceTypes]);
  // Сповіщення (toast)
  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const addLog = (action) => {
    const time = new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
    setLogs((prev) => [{ id: `l-${Date.now()}`, time, user: 'Ви', role: currentRole, action }, ...prev]);
  };
  const addEmployee = (name) => {
  const trimmed = name.trim();
  if (!trimmed) return;
  setEmployees((prev) => [...prev, { id: `emp-${Date.now()}`, name: trimmed, role: 'Майстер' }]);
  addLog(`Додано виконавця: ${trimmed}`);
};

const renameEmployee = (id, newName) => {
  const trimmed = newName.trim();
  if (!trimmed) return;
  setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, name: trimmed } : e)));
  addLog(`Змінено ім'я виконавця на: ${trimmed}`);
};

const deleteEmployee = (id) => {
  setEmployees((prev) => prev.filter((e) => e.id !== id));
  addLog(`Видалено виконавця`);
};

const addServiceType = (name) => {
  const trimmed = name.trim();
  if (!trimmed || serviceTypes.includes(trimmed)) return;
  setServiceTypes((prev) => [...prev, trimmed]);
  addLog(`Додано послугу: ${trimmed}`);
};

const deleteServiceType = (name) => {
  setServiceTypes((prev) => prev.filter((t) => t !== name));
  addLog(`Видалено послугу: ${name}`);
};

const deleteServiceOrder = (id) => {
    if (!window.confirm('Видалити це сервісне замовлення?')) return;
    setServiceOrders((prev) => prev.filter((o) => o.id !== id));
    addLog(`Видалено сервісне замовлення`);
  };

  const deleteTradeInOrder = (id) => {
    if (!window.confirm('Видалити цей запис Trade-In?')) return;
    setTradeInOrders((prev) => prev.filter((o) => o.id !== id));
    addLog(`Видалено запис Trade-In`);
  };

  // Модалки та панелі
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [quickModalDefaultType, setQuickModalDefaultType] = useState('service');
  const [quickModalPrefillPhone, setQuickModalPrefillPhone] = useState('');
  const [commandOpen, setCommandOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Стан фільтрів для Сервісної черги
  const [srvViewMode, setSrvViewMode] = useState('table');
  const [srvQuickChip, setSrvQuickChip] = useState('all'); // 'all' | 'today' | 'overdue' | 'ready' | 'new'
  const [srvSearch, setSrvSearch] = useState('');
  const [srvCategoryFilter, setSrvCategoryFilter] = useState('Усі');
  const [srvStatusFilter, setSrvStatusFilter] = useState('Усі');
  const [srvAssigneeFilter, setSrvAssigneeFilter] = useState('Усі');
  const [srvDeadlineFilter, setSrvDeadlineFilter] = useState('Усі');
  const [srvSortBy, setSrvSortBy] = useState('deadline');

  // Стан фільтрів для Trade-In
  const [tiViewMode, setTiViewMode] = useState('table');
  const [tiSearch, setTiSearch] = useState('');
  const [tiStatusFilter, setTiStatusFilter] = useState('Усі');

  // Клієнти, Календар, Аналітика
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [analyticsPeriod, setAnalyticsPeriod] = useState('week');
  const [globalSearch, setGlobalSearch] = useState('');

  // Гарячі клавіші для ПК: N, Ctrl+K / /, Esc
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      const isInput = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === 'Escape') {
        setCommandOpen(false);
        setQuickModalOpen(false);
        setSelectedOrder(null);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
        return;
      }
      if (!isInput && e.key === '/') {
        e.preventDefault();
        setCommandOpen(true);
        return;
      }
      if (!isInput && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setQuickModalDefaultType(activeTab === 'tradein' ? 'tradein' : 'service');
        setQuickModalPrefillPhone('');
        setQuickModalOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab]);

  // Класи теми (TELEMART.ua стиль)
  const theme = darkMode
    ? {
        bg: 'bg-[#0f1117] text-slate-100',
        sidebar: 'bg-[#161922] border-slate-800/80',
        topbar: 'bg-[#161922]/90 border-slate-800/80 backdrop-blur-md',
        card: 'bg-[#1e222e] border-slate-800/80',
        cardHover: 'hover:bg-[#242938] border-slate-700/80',
        input: 'bg-[#0f1117] border-slate-700/80 text-slate-100 placeholder-slate-500 focus:border-indigo-500',
        subtle: 'text-slate-400',
        divider: 'border-slate-800/80',
        tableHeader: 'bg-[#161922] text-slate-400',
        tableRow: 'hover:bg-[#242938]/60 border-slate-800/60'
      }
    : {
        bg: 'bg-slate-50 text-slate-900',
        sidebar: 'bg-white border-slate-200',
        topbar: 'bg-white/90 border-slate-200 backdrop-blur-md',
        card: 'bg-white border-slate-200 shadow-sm',
        cardHover: 'hover:bg-slate-50 border-slate-300',
        input: 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-indigo-600',
        subtle: 'text-slate-500',
        divider: 'border-slate-200',
        tableHeader: 'bg-slate-100 text-slate-600',
        tableRow: 'hover:bg-slate-50 border-slate-200'
      };

  // --- СТАТИСТИКА ДЛЯ DASHBOARD ---
  const stats = useMemo(() => {
    const today = new Date();
    const newToday = serviceOrders.filter((o) => isSameDay(new Date(o.createdAt), today)).length;
    const inProgress = serviceOrders.filter((o) => o.status === 'У роботі').length;
    const awaitingIntake = serviceOrders.filter((o) => o.status === 'Очікує приймання').length;
    const awaitingPickup = serviceOrders.filter((o) => o.status === 'Готово').length;
    const doneToday = serviceOrders.filter((o) => o.status === 'Видано клієнту' && isSameDay(new Date(o.plannedDate || o.createdAt), today)).length;
    const overdue = serviceOrders.filter((o) => getDeadlineInfo(o.deadline, o.status).color === 'red').length
      + tradeInOrders.filter((o) => getDeadlineInfo(o.deadline, o.status).color === 'red').length;
    const tradeInQueue = tradeInOrders.filter((o) => !['Угоду завершено', 'Відмовлено'].includes(o.status)).length;
    const totalActive = serviceOrders.filter((o) => !['Видано клієнту', 'Скасовано'].includes(o.status)).length + tradeInQueue;

    return { newToday, inProgress, awaitingIntake, awaitingPickup, doneToday, overdue, tradeInQueue, totalActive };
  }, [serviceOrders, tradeInOrders]);

  const attentionItems = useMemo(() => {
    const items = [];
    serviceOrders.forEach((o) => {
      const dl = getDeadlineInfo(o.deadline, o.status);
      if (dl.color === 'red') {
        items.push({ type: 'service', order: o, reason: 'Прострочений дедлайн', badge: 'bg-red-500/15 text-red-400 border-red-500/30', icon: AlertTriangle });
      } else if (o.status === 'Потрібне погодження клієнта') {
        items.push({ type: 'service', order: o, reason: 'Очікує відповіді клієнта', badge: 'bg-orange-500/15 text-orange-400 border-orange-500/30', icon: Phone });
      } else if (o.status === 'Готово') {
        items.push({ type: 'service', order: o, reason: 'Очікує видачі пристрою', badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', icon: Package });
      } else if (dl.color === 'yellow') {
        items.push({ type: 'service', order: o, reason: 'Дедлайн сьогодні', badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30', icon: Clock });
      }
    });
    tradeInOrders.forEach((o) => {
      const dl = getDeadlineInfo(o.deadline, o.status);
      if (dl.color === 'red') {
        items.push({ type: 'tradein', order: o, reason: 'Trade-In: прострочено перевірку', badge: 'bg-red-500/15 text-red-400 border-red-500/30', icon: AlertTriangle });
      } else if (o.status === 'Очікує рішення клієнта') {
        items.push({ type: 'tradein', order: o, reason: 'Trade-In: очікує рішення клієнта', badge: 'bg-orange-500/15 text-orange-400 border-orange-500/30', icon: Repeat });
      }
    });
    return items;
  }, [serviceOrders, tradeInOrders]);

  // --- ОПЕРАЦІЇ ІЗ ЗАМОВЛЕННЯМИ ---

  const updateServiceStatus = (orderId, newStatus) => {
    setServiceOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId || o.status === newStatus) return o;
        return {
          ...o,
          status: newStatus,
          statusUpdatedAt: nowIso(),
          history: [
            { id: `h-${Date.now()}`, date: nowIso(), author: `Ви (${currentRole})`, action: `Статус змінено: "${o.status}" → "${newStatus}"` },
            ...o.history
          ]
        };
      })
    );
    addLog(`Змінив статус ${orderId} на "${newStatus}"`);
    showToast(`Статус ${orderId} оновлено: ${newStatus}`);
  };

  const updateTradeInStatus = (orderId, newStatus) => {
    setTradeInOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId || o.status === newStatus) return o;
        return {
          ...o,
          status: newStatus,
          statusUpdatedAt: nowIso(),
          history: [
            { id: `th-${Date.now()}`, date: nowIso(), author: `Ви (${currentRole})`, action: `Статус змінено: "${o.status}" → "${newStatus}"` },
            ...o.history
          ]
        };
      })
    );
    addLog(`Змінив статус Trade-In ${orderId} на "${newStatus}"`);
    showToast(`Статус ${orderId} оновлено: ${newStatus}`);
  };

  const updateOrderDetails = (type, orderId, updates, historyMsg) => {
    const updater = (prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const newHistory = historyMsg
          ? [{ id: `h-${Date.now()}`, date: nowIso(), author: `Ви (${currentRole})`, action: historyMsg }, ...o.history]
          : o.history;
        return {
          ...o,
          ...updates,
          statusUpdatedAt: updates.status && updates.status !== o.status ? nowIso() : o.statusUpdatedAt,
          history: newHistory
        };
      });
    if (type === 'service') setServiceOrders(updater);
    else setTradeInOrders(updater);
    if (historyMsg) addLog(`${orderId}: ${historyMsg}`);
    showToast(`Зміни в ${orderId} збережено`);
  };

  const deleteOrder = (type, orderId) => {
    if (type === 'service') setServiceOrders((prev) => prev.filter((o) => o.id !== orderId));
    else setTradeInOrders((prev) => prev.filter((o) => o.id !== orderId));
    setSelectedOrder(null);
    addLog(`Видалив замовлення ${orderId}`);
    showToast(`Замовлення ${orderId} видалено`, 'info');
  };

  // --- РЕЗЕРВНІ КОПІЇ JSON ТА ЕКСПОРТ CSV ---

  const exportToCSV = (rows, filename) => {
    const headers = ['Номер', 'Клієнт', 'Телефон', 'Послуга/Пристрій', 'Магазин', 'Дедлайн', 'Відповідальний', 'Статус', 'Вартість'];
    const csvContent = [
      headers.join(';'),
      ...rows.map((r) => [
        r.id,
        r.customerName,
        r.phone,
        r.serviceType || r.brandModel,
        MAIN_STORE_NAME,
        formatDateTime(r.deadline),
        r.assignee,
        r.status,
        r.price ?? r.finalPrice ?? r.preliminaryPrice ?? 0
      ].join(';'))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Файл ${filename} експортовано`);
  };

  const handleBackupJSON = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      store: MAIN_STORE_NAME,
      customers,
      serviceOrders,
      tradeInOrders,
      logs
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `service_desk_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Резервну копію JSON збережено на ПК');
  };

  const handleRestoreJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (Array.isArray(parsed.customers)) setCustomers(parsed.customers);
        if (Array.isArray(parsed.serviceOrders)) setServiceOrders(parsed.serviceOrders);
        if (Array.isArray(parsed.tradeInOrders)) setTradeInOrders(parsed.tradeInOrders);
        if (Array.isArray(parsed.logs)) setLogs(parsed.logs);
        showToast('Дані успішно відновлено з резервної копії!');
      } catch {
        showToast('Помилка: некоректний файл JSON', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDemo = () => {
    setCustomers(INITIAL_CUSTOMERS);
    setServiceOrders(INITIAL_SERVICE_ORDERS);
    setTradeInOrders(INITIAL_TRADEIN_ORDERS);
    setLogs(INITIAL_LOGS);
    localStorage.removeItem(STORAGE_KEY);
    showToast('Базу скинуто до демо-даних', 'info');
  };

  // --- ФІЛЬТРАЦІЯ СЕРВІСНОЇ ЧЕРГИ ---
  const filteredServiceOrders = useMemo(() => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const next7 = new Date(now);
    next7.setDate(next7.getDate() + 7);
    const priorityRank = { 'Терміновий': 4, 'Високий': 3, 'Середній': 2, 'Низький': 1 };

    return serviceOrders
      .filter((o) => {
        // Швидкі чіпси
        if (srvQuickChip === 'today' && !(o.deadline && isSameDay(new Date(o.deadline), now))) return false;
        if (srvQuickChip === 'overdue' && getDeadlineInfo(o.deadline, o.status).color !== 'red') return false;
        if (srvQuickChip === 'ready' && o.status !== 'Готово') return false;
        if (srvQuickChip === 'new' && o.status !== 'Новий запис') return false;

        const q = (srvSearch || globalSearch).toLowerCase();
        if (q) {
          const match = o.id.toLowerCase().includes(q)
            || o.customerName.toLowerCase().includes(q)
            || o.phone.toLowerCase().includes(q)
            || o.deviceModel.toLowerCase().includes(q)
            || o.serviceType.toLowerCase().includes(q);
          if (!match) return false;
        }
        if (srvCategoryFilter !== 'Усі' && o.serviceType !== srvCategoryFilter) return false;
        if (srvStatusFilter !== 'Усі' && o.status !== srvStatusFilter) return false;
        if (srvAssigneeFilter !== 'Усі' && o.assignee !== srvAssigneeFilter) return false;

        if (srvDeadlineFilter !== 'Усі') {
          if (srvDeadlineFilter === 'Без встановленого дедлайну' && o.deadline) return false;
          if (!o.deadline && srvDeadlineFilter !== 'Без встановленого дедлайну') return false;
          if (o.deadline) {
            const dl = new Date(o.deadline);
            if (srvDeadlineFilter === 'На сьогодні' && !isSameDay(dl, now)) return false;
            if (srvDeadlineFilter === 'На завтра' && !isSameDay(dl, tomorrow)) return false;
            if (srvDeadlineFilter === 'Прострочені' && getDeadlineInfo(o.deadline, o.status).color !== 'red') return false;
            if (srvDeadlineFilter === 'На наступні 7 днів' && (dl < now || dl > next7)) return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (srvSortBy === 'deadline') {
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return new Date(a.deadline) - new Date(b.deadline);
        }
        if (srvSortBy === 'createdAt') return new Date(b.createdAt) - new Date(a.createdAt);
        return (priorityRank[b.priority] || 0) - (priorityRank[a.priority] || 0);
      });
  }, [serviceOrders, srvQuickChip, srvSearch, globalSearch, srvCategoryFilter, srvStatusFilter, srvAssigneeFilter, srvDeadlineFilter, srvSortBy]);

  // --- ФІЛЬТРАЦІЯ TRADE-IN ---
  const filteredTradeInOrders = useMemo(() => {
    return tradeInOrders.filter((o) => {
      const q = (tiSearch || globalSearch).toLowerCase();
      if (q) {
        const match = o.id.toLowerCase().includes(q)
          || o.customerName.toLowerCase().includes(q)
          || o.phone.toLowerCase().includes(q)
          || o.brandModel.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (tiStatusFilter !== 'Усі' && o.status !== tiStatusFilter) return false;
      return true;
    });
  }, [tradeInOrders, tiSearch, globalSearch, tiStatusFilter]);

  const activeOrderObj = useMemo(() => {
    if (!selectedOrder) return null;
    if (selectedOrder.type === 'service') return serviceOrders.find((o) => o.id === selectedOrder.id) || null;
    return tradeInOrders.find((o) => o.id === selectedOrder.id) || null;
  }, [selectedOrder, serviceOrders, tradeInOrders]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'service', label: 'Сервісна черга', icon: Wrench, badge: serviceOrders.filter((o) => !['Видано клієнту', 'Скасовано'].includes(o.status)).length },
    { id: 'tradein', label: 'Trade-In', icon: Repeat, badge: tradeInOrders.filter((o) => !['Угоду завершено', 'Відмовлено'].includes(o.status)).length },
    { id: 'customers', label: 'Клієнти', icon: Users },
    { id: 'calendar', label: 'Календар', icon: CalendarIcon },
    { id: 'analytics', label: 'Аналітика', icon: BarChart3 },
    { id: 'settings', label: 'Налаштування', icon: Settings }
  ];

  // --- РЕНДЕР DASHBOARD ---
  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Огляд SERVICE DESK</h1>
          <p className={`text-sm flex items-center gap-1.5 mt-0.5 ${theme.subtle}`}>
            <Store className="w-4 h-4 text-orange-400" /> {MAIN_STORE_NAME}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <Database className="w-3.5 h-3.5" /> Локально збережено о {lastSavedAt}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
            <Shield className="w-3.5 h-3.5" /> {currentRole}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Нові записи сьогодні', value: stats.newToday, icon: Plus, accent: 'text-indigo-400 bg-indigo-500/15', onClick: () => { setSrvQuickChip('new'); setActiveTab('service'); } },
          { label: 'У роботі', value: stats.inProgress, icon: Wrench, accent: 'text-cyan-400 bg-cyan-500/15', onClick: () => { setSrvQuickChip('all'); setSrvStatusFilter('У роботі'); setActiveTab('service'); } },
          { label: 'Очікують приймання', value: stats.awaitingIntake, icon: Clock, accent: 'text-amber-400 bg-amber-500/15', onClick: () => { setSrvQuickChip('all'); setSrvStatusFilter('Очікує приймання'); setActiveTab('service'); } },
          { label: 'Очікують видачі', value: stats.awaitingPickup, icon: Package, accent: 'text-emerald-400 bg-emerald-500/15', onClick: () => { setSrvQuickChip('ready'); setActiveTab('service'); } },
          { label: 'Виконані сьогодні', value: stats.doneToday, icon: CheckCircle2, accent: 'text-green-400 bg-green-500/15', onClick: () => { setSrvQuickChip('all'); setSrvStatusFilter('Видано клієнту'); setActiveTab('service'); } },
          { label: 'Прострочені замовлення', value: stats.overdue, icon: AlertTriangle, accent: 'text-rose-400 bg-rose-500/15', border: stats.overdue > 0 ? 'border-rose-500/50 ring-1 ring-rose-500/20' : '', onClick: () => { setSrvQuickChip('overdue'); setActiveTab('service'); } },
          { label: 'Черга Trade-In', value: stats.tradeInQueue, icon: Repeat, accent: 'text-orange-400 bg-orange-500/15', onClick: () => setActiveTab('tradein') },
          { label: 'Усього активних', value: stats.totalActive, icon: Layers, accent: 'text-purple-400 bg-purple-500/15', onClick: () => { setSrvQuickChip('all'); setSrvStatusFilter('Усі'); setActiveTab('service'); } }
        ].map((card, i) => (
          <button
            key={i}
            onClick={card.onClick}
            className={`text-left p-5 rounded-2xl border transition-all duration-200 ${theme.card} ${theme.cardHover} ${card.border || ''}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2.5 rounded-xl ${card.accent}`}>
                <card.icon className="w-5 h-5" />
              </div>
              <ChevronRight className={`w-4 h-4 ${theme.subtle}`} />
            </div>
            <div className="text-3xl font-bold tracking-tight mb-1">{card.value}</div>
            <div className={`text-sm font-medium ${theme.subtle}`}>{card.label}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-2 rounded-2xl border p-5 ${theme.card}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-rose-400" />
              Потребують уваги ({attentionItems.length})
            </h2>
            <span className={`text-xs ${theme.subtle}`}>Автоматичний моніторинг</span>
          </div>
          {attentionItems.length === 0 ? (
            <div className={`text-center py-8 ${theme.subtle}`}>Усі замовлення під контролем! Прострочень немає.</div>
          ) : (
            <div className="space-y-3">
              {attentionItems.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedOrder({ type: item.type, id: item.order.id })}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${theme.cardHover} ${theme.divider}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg border ${item.badge}`}>
                      <item.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm">{item.order.id}</span>
                        <span className="text-sm font-medium">{item.order.customerName}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${item.badge}`}>{item.reason}</span>
                      </div>
                      <div className={`text-xs mt-1 ${theme.subtle}`}>
                        {item.order.serviceType || item.order.brandModel} • {item.order.assignee}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-medium">{getDeadlineInfo(item.order.deadline, item.order.status).remaining}</div>
                    <div className={`text-[11px] ${theme.subtle}`}>{formatDateTime(item.order.deadline)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`rounded-2xl border p-5 ${theme.card}`}>
          <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-indigo-400" />
            Журнал активності
          </h2>
          <div className="space-y-3">
            {logs.slice(0, 6).map((log) => (
              <div key={log.id} className={`pb-3 border-b last:border-0 last:pb-0 ${theme.divider}`}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-indigo-400">{log.user} ({log.role})</span>
                  <span className={theme.subtle}>{log.time}</span>
                </div>
                <p className={`text-sm ${theme.subtle}`}>{log.action}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // --- РЕНДЕР СЕРВІСНОЇ ЧЕРГИ ---
  const renderServiceQueue = () => (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Сервісна черга</h1>
          <p className={`text-sm ${theme.subtle}`}>{MAIN_STORE_NAME} • Знайдено: {filteredServiceOrders.length}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className={`flex p-1 rounded-xl border ${theme.card}`}>
            <button onClick={() => setSrvViewMode('table')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${srvViewMode === 'table' ? 'bg-indigo-600 text-white' : theme.subtle}`}>
              <TableIcon className="w-4 h-4" /> Таблиця
            </button>
            <button onClick={() => setSrvViewMode('kanban')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${srvViewMode === 'kanban' ? 'bg-indigo-600 text-white' : theme.subtle}`}>
              <Columns className="w-4 h-4" /> Kanban
            </button>
          </div>
          <button onClick={() => exportToCSV(filteredServiceOrders, 'service_orders.csv')} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-medium transition ${theme.card} ${theme.cardHover}`}>
            <Download className="w-4 h-4" /> Експорт CSV
          </button>
        </div>
      </div>

      {/* Швидкі чіпси-фільтри в 1 клік */}
      <div className="flex items-center gap-2 flex-wrap">
        {[
          { id: 'all', label: 'Усі', count: serviceOrders.length },
          { id: 'today', label: 'Сьогодні', count: serviceOrders.filter((o) => o.deadline && isSameDay(new Date(o.deadline), new Date())).length },
          { id: 'overdue', label: 'Прострочені', count: serviceOrders.filter((o) => getDeadlineInfo(o.deadline, o.status).color === 'red').length, danger: true },
          { id: 'ready', label: 'Очікують видачі', count: serviceOrders.filter((o) => o.status === 'Готово').length },
          { id: 'new', label: 'Нові', count: serviceOrders.filter((o) => o.status === 'Новий запис').length }
        ].map((chip) => {
          const active = srvQuickChip === chip.id;
          return (
            <button
              key={chip.id}
              onClick={() => setSrvQuickChip(chip.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 ${
                active
                  ? chip.danger ? 'bg-rose-600 text-white border-rose-500' : 'bg-indigo-600 text-white border-indigo-500'
                  : `${theme.card} ${theme.cardHover}`
              }`}
            >
              <span>{chip.label}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${active ? 'bg-white/20' : 'bg-slate-500/20'}`}>{chip.count}</span>
            </button>
          );
        })}
      </div>

      {/* Панель фільтрів */}
      <div className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 ${theme.card}`}>
        <div className="relative">
          <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${theme.subtle}`} />
          <input type="text" placeholder="Пошук №, клієнт, тел..." value={srvSearch} onChange={(e) => setSrvSearch(e.target.value)} className={`w-full pl-9 pr-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`} />
        </div>
        <select value={srvCategoryFilter} onChange={(e) => setSrvCategoryFilter(e.target.value)} className={`px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`}>
          <option value="Усі">Усі послуги</option>
          {SERVICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={srvStatusFilter} onChange={(e) => setSrvStatusFilter(e.target.value)} className={`px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`}>
          <option value="Усі">Усі статуси</option>
          {SERVICE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={srvDeadlineFilter} onChange={(e) => setSrvDeadlineFilter(e.target.value)} className={`px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`}>
          <option value="Усі">Будь-який дедлайн</option>
          <option value="На сьогодні">На сьогодні</option>
          <option value="На завтра">На завтра</option>
          <option value="Прострочені">Прострочені</option>
          <option value="На наступні 7 днів">На наступні 7 днів</option>
          <option value="Без встановленого дедлайну">Без встановленого дедлайну</option>
        </select>
        <select value={srvSortBy} onChange={(e) => setSrvSortBy(e.target.value)} className={`px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`}>
          <option value="deadline">Сорт: за дедлайном</option>
          <option value="createdAt">Сорт: новіші зверху</option>
          <option value="priority">Сорт: за пріоритетом</option>
        </select>
      </div>

      {srvViewMode === 'table' ? (
        <div className={`rounded-2xl border overflow-hidden ${theme.card}`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className={`text-xs uppercase font-semibold ${theme.tableHeader}`}>
                <tr>
                  <th className="px-4 py-3">№ Замовлення</th>
                  <th className="px-4 py-3">Клієнт / Телефон</th>
                  <th className="px-4 py-3">Послуга / Пристрій</th>
                  <th className="px-4 py-3">Дедлайн</th>
                  <th className="px-4 py-3">Відповідальний</th>
                  <th className="px-4 py-3">Вартість</th>
                  <th className="px-4 py-3">Статус (швидка зміна)</th>
                  <th className="px-4 py-3 text-right">Дії</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {filteredServiceOrders.map((order) => {
                  const dl = getDeadlineInfo(order.deadline, order.status);
                  return (
                    <tr key={order.id} className={`transition ${theme.tableRow}`}>
                      <td className="px-4 py-3 font-semibold whitespace-nowrap">
                        <button onClick={() => setSelectedOrder({ type: 'service', id: order.id })} className="text-indigo-400 hover:underline flex items-center gap-1">
                          {order.id}
                        </button>
                        <span className={`inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded border ${getPriorityBadgeClass(order.priority)}`}>
                          {order.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-medium">{order.customerName}</div>
                        <div className={`text-xs ${theme.subtle}`}>{order.phone}</div>
                      </td>
                      <td className="px-4 py-3 min-w-[200px]">
                        <div className="font-medium">{order.serviceType}</div>
                        <div className={`text-xs truncate max-w-[240px] ${theme.subtle}`}>{order.deviceModel}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium ${dl.badgeClass}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${dl.color === 'red' ? 'bg-red-400' : dl.color === 'yellow' ? 'bg-amber-400' : dl.color === 'green' ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                          {dl.remaining}
                        </span>
                        <div className={`text-[11px] mt-0.5 ${theme.subtle}`}>{formatDateTime(order.deadline)}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs">{order.assignee}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs font-semibold">{order.price ? `${order.price} ₴` : '—'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <select
                          value={order.status}
                          onChange={(e) => updateServiceStatus(order.id, e.target.value)}
                          className={`text-xs font-medium px-2.5 py-1.5 rounded-lg border outline-none cursor-pointer ${getStatusBadgeClass(order.status)} bg-transparent`}
                        >
                          {SERVICE_STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-[#1e222e] text-slate-100">{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
  <button
    onClick={(e) => {
      e.stopPropagation();
      deleteServiceOrder(order.id);
    }}
    className="px-2.5 py-1.5 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/25 text-xs font-medium"
  >
    Видалити
  </button>
</td>
                    </tr>
                  );
                })}
                {filteredServiceOrders.length === 0 && (
                  <tr>
                    <td colSpan={7} className={`text-center py-10 ${theme.subtle}`}>За вашим фільтром замовлень не знайдено.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {['Новий запис', 'Очікує приймання', 'Прийнято', 'Очікує майстра', 'У роботі', 'Потрібне погодження клієнта', 'Готово', 'Видано клієнту'].map((statusCol) => {
            const colOrders = filteredServiceOrders.filter((o) => o.status === statusCol);
            return (
              <div
                key={statusCol}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const id = e.dataTransfer.getData('orderId');
                  const type = e.dataTransfer.getData('orderType');
                  if (id && type === 'service') updateServiceStatus(id, statusCol);
                }}
                className={`min-w-[275px] w-[275px] shrink-0 rounded-2xl border p-3 flex flex-col max-h-[70vh] ${theme.card}`}
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-lg border ${getStatusBadgeClass(statusCol)}`}>{statusCol}</span>
                  <span className={`text-xs font-bold ${theme.subtle}`}>{colOrders.length}</span>
                </div>
                <div className="space-y-2.5 overflow-y-auto pr-1 flex-1">
                  {colOrders.map((order) => {
                    const dl = getDeadlineInfo(order.deadline, order.status);
                    return (
                      <div
                        key={order.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('orderId', order.id);
                          e.dataTransfer.setData('orderType', 'service');
                        }}
                        onClick={() => setSelectedOrder({ type: 'service', id: order.id })}
                        className={`p-3 rounded-xl border cursor-grab active:cursor-grabbing transition ${darkMode ? 'bg-[#161922] border-slate-800 hover:border-indigo-500/50' : 'bg-slate-50 border-slate-200 hover:border-indigo-400'}`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-bold text-indigo-400">{order.id}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border ${getPriorityBadgeClass(order.priority)}`}>{order.priority}</span>
                        </div>
                        <div className="font-semibold text-sm mb-0.5">{order.serviceType}</div>
                        <div className={`text-xs truncate mb-2 ${theme.subtle}`}>{order.deviceModel}</div>
                        <div className={`text-xs mb-2 flex items-center justify-between ${theme.subtle}`}>
                          <span>{order.customerName}</span>
                          <span className="font-medium text-slate-300">{order.price ? `${order.price} ₴` : ''}</span>
                        </div>
                        <div className="flex items-center justify-between gap-1 flex-wrap">
                          <span className={`text-[11px] px-2 py-0.5 rounded-lg border inline-flex items-center gap-1 ${dl.badgeClass}`}>
                            <Clock className="w-3 h-3" /> {dl.remaining}
                          </span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded bg-slate-500/10 border border-slate-500/20 ${theme.subtle}`}>
                            {getStaleDurationText(order.statusUpdatedAt || order.createdAt)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // --- РЕНДЕР TRADE-IN ---
  const renderTradeIn = () => (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Repeat className="w-6 h-6 text-orange-400" /> Черга Trade-In
          </h1>
          <p className={`text-sm ${theme.subtle}`}>{MAIN_STORE_NAME}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className={`flex p-1 rounded-xl border ${theme.card}`}>
            <button onClick={() => setTiViewMode('table')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${tiViewMode === 'table' ? 'bg-orange-600 text-white' : theme.subtle}`}>
              <TableIcon className="w-4 h-4" /> Таблиця
            </button>
            <button onClick={() => setTiViewMode('kanban')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${tiViewMode === 'kanban' ? 'bg-orange-600 text-white' : theme.subtle}`}>
              <Columns className="w-4 h-4" /> Kanban
            </button>
          </div>
          <button onClick={() => exportToCSV(filteredTradeInOrders, 'tradein_orders.csv')} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-medium ${theme.card} ${theme.cardHover}`}>
            <Download className="w-4 h-4" /> Експорт CSV
          </button>
        </div>
      </div>

      <div className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-2 gap-3 ${theme.card}`}>
        <div className="relative">
          <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${theme.subtle}`} />
          <input type="text" placeholder="Пошук №, модель, клієнт..." value={tiSearch} onChange={(e) => setTiSearch(e.target.value)} className={`w-full pl-9 pr-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`} />
        </div>
        <select value={tiStatusFilter} onChange={(e) => setTiStatusFilter(e.target.value)} className={`px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`}>
          <option value="Усі">Усі статуси Trade-In</option>
          {TRADEIN_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {tiViewMode === 'table' ? (
        <div className={`rounded-2xl border overflow-hidden ${theme.card}`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className={`text-xs uppercase font-semibold ${theme.tableHeader}`}>
                <tr>
                  <th className="px-4 py-3">№</th>
                  <th className="px-4 py-3">Клієнт</th>
                  <th className="px-4 py-3">Пристрій / Стан</th>
                  <th className="px-4 py-3">Оцінка (Попер. / Фін.)</th>
                  <th className="px-4 py-3">Дедлайн</th>
                  <th className="px-4 py-3">Статус</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {filteredTradeInOrders.map((order) => {
                  const dl = getDeadlineInfo(order.deadline, order.status);
                  return (
                    <tr key={order.id} className={`transition ${theme.tableRow}`}>
                      <td className="px-4 py-3 font-semibold whitespace-nowrap">
                        <button onClick={() => setSelectedOrder({ type: 'tradein', id: order.id })} className="text-orange-400 hover:underline">{order.id}</button>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-medium">{order.customerName}</div>
                        <div className={`text-xs ${theme.subtle}`}>{order.phone}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{order.brandModel}</div>
                        <div className={`text-xs ${theme.subtle}`}>{order.category} • {order.condition}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-xs">Попер: <span className="font-semibold">{order.preliminaryPrice ? `${order.preliminaryPrice} ₴` : '—'}</span></div>
                        <div className="text-xs text-emerald-400">Фін: <span className="font-semibold">{order.finalPrice ? `${order.finalPrice} ₴` : '—'}</span></div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${dl.badgeClass}`}>{dl.remaining}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <select
                          value={order.status}
                          onChange={(e) => updateTradeInStatus(order.id, e.target.value)}
                          className={`text-xs font-medium px-2.5 py-1.5 rounded-lg border outline-none cursor-pointer ${getStatusBadgeClass(order.status)} bg-transparent`}
                        >
                          {TRADEIN_STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-[#1e222e] text-slate-100">{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {['Новий запис', 'Прийнято на перевірку', 'На перевірці', 'Очікує рішення клієнта', 'Угоду завершено', 'Відмовлено'].map((statusCol) => {
            const colOrders = filteredTradeInOrders.filter((o) => o.status === statusCol);
            return (
              <div
                key={statusCol}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const id = e.dataTransfer.getData('orderId');
                  const type = e.dataTransfer.getData('orderType');
                  if (id && type === 'tradein') updateTradeInStatus(id, statusCol);
                }}
                className={`min-w-[265px] w-[265px] shrink-0 rounded-2xl border p-3 ${theme.card}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-lg border ${getStatusBadgeClass(statusCol)}`}>{statusCol}</span>
                  <span className={`text-xs font-bold ${theme.subtle}`}>{colOrders.length}</span>
                </div>
                <div className="space-y-2.5">
                  {colOrders.map((o) => (
                    <div
                      key={o.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('orderId', o.id);
                        e.dataTransfer.setData('orderType', 'tradein');
                      }}
                      onClick={() => setSelectedOrder({ type: 'tradein', id: o.id })}
                      className={`p-3 rounded-xl border cursor-grab ${darkMode ? 'bg-[#161922] border-slate-800' : 'bg-slate-50 border-slate-200'}`}
                    >
                      <div className="text-xs font-bold text-orange-400 mb-1">{o.id}</div>
                      <div className="text-sm font-medium mb-1">{o.brandModel}</div>
                      <div className={`text-xs ${theme.subtle}`}>{o.customerName}</div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs font-semibold text-emerald-400">
                          {o.finalPrice ? `${o.finalPrice} ₴` : o.preliminaryPrice ? `~${o.preliminaryPrice} ₴` : 'Оцінка...'}
                        </span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded bg-slate-500/10 border border-slate-500/20 ${theme.subtle}`}>
                          {getStaleDurationText(o.statusUpdatedAt || o.receivedDate)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // --- РЕНДЕР КЛІЄНТІВ ---
  const renderCustomers = () => {
    const filtered = customers.filter((c) => {
      const q = customerSearch.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q);
    });
    const activeCustomer = customers.find((c) => c.id === selectedCustomerId) || filtered[0];
    const custService = activeCustomer ? serviceOrders.filter((o) => o.customerId === activeCustomer.id || o.phone === activeCustomer.phone) : [];
    const custTradeIn = activeCustomer ? tradeInOrders.filter((o) => o.customerId === activeCustomer.id || o.phone === activeCustomer.phone) : [];
    const totalSpent = custService.filter((o) => o.status === 'Видано клієнту' || o.status === 'Готово').reduce((acc, o) => acc + (Number(o.price) || 0), 0);

    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">База клієнтів</h1>
          <p className={`text-sm ${theme.subtle}`}>Швидкий пошук за номером телефону та історія звернень</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={`rounded-2xl border p-4 space-y-3 ${theme.card}`}>
            <div className="relative">
              <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${theme.subtle}`} />
              <input type="text" placeholder="Введіть телефон або ім'я..." value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)} className={`w-full pl-9 pr-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`} />
            </div>
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {filtered.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCustomerId(c.id)}
                  className={`w-full text-left p-3 rounded-xl border transition ${
                    activeCustomer?.id === c.id ? 'bg-indigo-600/15 border-indigo-500/50 text-indigo-300' : `${theme.cardHover} ${theme.divider}`
                  }`}
                >
                  <div className="font-semibold text-sm">{c.name}</div>
                  <div className={`text-xs flex items-center gap-1 mt-0.5 ${theme.subtle}`}>
                    <Phone className="w-3 h-3" /> {c.phone}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className={`lg:col-span-2 rounded-2xl border p-6 ${theme.card}`}>
            {activeCustomer ? (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/60">
                  <div>
                    <h2 className="text-xl font-bold">{activeCustomer.name}</h2>
                    <div className={`text-sm flex items-center gap-2 mt-1 ${theme.subtle}`}>
                      <Phone className="w-4 h-4" /> {activeCustomer.phone} • Клієнт з {activeCustomer.createdAt}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setQuickModalDefaultType('service'); setQuickModalPrefillPhone(activeCustomer.phone); setQuickModalOpen(true); }} className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition">
                      + Послуга
                    </button>
                    <button onClick={() => { setQuickModalDefaultType('tradein'); setQuickModalPrefillPhone(activeCustomer.phone); setQuickModalOpen(true); }} className="px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold transition">
                      + Trade-In
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className={`p-3.5 rounded-xl border ${theme.divider}`}>
                    <div className={`text-xs ${theme.subtle}`}>Усього звернень</div>
                    <div className="text-2xl font-bold mt-1">{custService.length + custTradeIn.length}</div>
                  </div>
                  <div className={`p-3.5 rounded-xl border ${theme.divider}`}>
                    <div className={`text-xs ${theme.subtle}`}>Активні замовлення</div>
                    <div className="text-2xl font-bold mt-1 text-cyan-400">
                      {custService.filter((o) => !['Видано клієнту', 'Скасовано'].includes(o.status)).length}
                    </div>
                  </div>
                  <div className={`p-3.5 rounded-xl border ${theme.divider}`}>
                    <div className={`text-xs ${theme.subtle}`}>Сума послуг</div>
                    <div className="text-2xl font-bold mt-1 text-emerald-400">{totalSpent} ₴</div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Історія сервісних замовлень та Trade-In</h3>
                  <div className="space-y-2.5">
                    {custService.map((o) => (
                      <div key={o.id} onClick={() => setSelectedOrder({ type: 'service', id: o.id })} className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between ${theme.cardHover} ${theme.divider}`}>
                        <div>
                          <span className="font-semibold text-sm text-indigo-400 mr-2">{o.id}</span>
                          <span className="text-sm font-medium">{o.serviceType}</span>
                          <div className={`text-xs ${theme.subtle}`}>{o.deviceModel}</div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-lg border ${getStatusBadgeClass(o.status)}`}>{o.status}</span>
                      </div>
                    ))}
                    {custTradeIn.map((o) => (
                      <div key={o.id} onClick={() => setSelectedOrder({ type: 'tradein', id: o.id })} className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between ${theme.cardHover} ${theme.divider}`}>
                        <div>
                          <span className="font-semibold text-sm text-orange-400 mr-2">{o.id}</span>
                          <span className="text-sm font-medium">Trade-In: {o.brandModel}</span>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-lg border ${getStatusBadgeClass(o.status)}`}>{o.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className={`text-center py-12 ${theme.subtle}`}>Оберіть клієнта зі списку</div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // --- РЕНДЕР КАЛЕНДАРЯ ---
  const renderCalendar = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = firstDay === 0 ? 6 : firstDay - 1;
    const cells = [];

    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

    const monthName = calendarMonth.toLocaleString('uk-UA', { month: 'long', year: 'numeric' });

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight capitalize">Календар дедлайнів</h1>
            <p className={`text-sm ${theme.subtle}`}>{MAIN_STORE_NAME}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setCalendarMonth(new Date(year, month - 1, 1))} className={`p-2 rounded-xl border ${theme.card} ${theme.cardHover}`}>
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold capitalize min-w-[140px] text-center">{monthName}</span>
            <button onClick={() => setCalendarMonth(new Date(year, month + 1, 1))} className={`p-2 rounded-xl border ${theme.card} ${theme.cardHover}`}>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className={`rounded-2xl border overflow-hidden ${theme.card}`}>
          <div className={`grid grid-cols-7 text-center text-xs font-semibold py-2.5 border-b ${theme.tableHeader} ${theme.divider}`}>
            {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'].map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7">
            {cells.map((date, idx) => {
              if (!date) return <div key={idx} className={`min-h-[100px] border-r border-b ${theme.divider} opacity-30`} />;
              const isToday = isSameDay(date, new Date());
              const dayOrders = [
                ...serviceOrders.filter((o) => o.deadline && isSameDay(new Date(o.deadline), date)).map((o) => ({ ...o, _type: 'service' })),
                ...tradeInOrders.filter((o) => o.deadline && isSameDay(new Date(o.deadline), date)).map((o) => ({ ...o, _type: 'tradein' }))
              ];
              return (
                <div key={idx} className={`min-h-[100px] p-2 border-r border-b ${theme.divider} ${isToday ? 'bg-indigo-500/10' : ''}`}>
                  <div className={`text-xs font-bold mb-1.5 ${isToday ? 'text-indigo-400' : theme.subtle}`}>
                    {date.getDate()} {isToday && '• Сьогодні'}
                  </div>
                  <div className="space-y-1">
                    {dayOrders.map((o) => {
                      const dl = getDeadlineInfo(o.deadline, o.status);
                      return (
                        <button key={o.id} onClick={() => setSelectedOrder({ type: o._type, id: o.id })} className={`w-full text-left text-[11px] px-1.5 py-1 rounded border truncate ${dl.badgeClass}`}>
                          {o.id}: {o.serviceType || o.brandModel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // --- РЕНДЕР АНАЛІТИКИ ---
  const renderAnalytics = () => {
    const popularServices = SERVICE_CATEGORIES.map((cat) => ({
      name: cat,
      count: serviceOrders.filter((o) => o.serviceType === cat).length
    })).sort((a, b) => b.count - a.count);
    const maxCatCount = Math.max(...popularServices.map((s) => s.count), 1);

    const empLoad = employees.map((e) => ({
      name: e.name,
      role: e.role,
      active: serviceOrders.filter((o) => o.assignee === e.name && !['Видано клієнту', 'Скасовано'].includes(o.status)).length
        + tradeInOrders.filter((o) => o.assignee === e.name && !['Угоду завершено', 'Відмовлено'].includes(o.status)).length
    }));

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Аналітика та KPI</h1>
            <p className={`text-sm ${theme.subtle}`}>{MAIN_STORE_NAME}</p>
          </div>
          <div className={`flex p-1 rounded-xl border ${theme.card}`}>
            {[{ id: 'day', label: 'День' }, { id: 'week', label: 'Тиждень' }, { id: 'month', label: 'Місяць' }].map((p) => (
              <button key={p.id} onClick={() => setAnalyticsPeriod(p.id)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${analyticsPeriod === p.id ? 'bg-indigo-600 text-white' : theme.subtle}`}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className={`p-5 rounded-2xl border ${theme.card}`}>
            <div className={`text-xs ${theme.subtle}`}>Середній час виконання</div>
            <div className="text-3xl font-bold mt-2">14.2 год</div>
            <div className="text-xs text-emerald-400 mt-1 flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" /> -12% до мин. періоду</div>
          </div>
          <div className={`p-5 rounded-2xl border ${theme.card}`}>
            <div className={`text-xs ${theme.subtle}`}>Виконання вчасно (SLA)</div>
            <div className="text-3xl font-bold mt-2 text-emerald-400">86%</div>
            <div className={`text-xs mt-1 ${theme.subtle}`}>Цільовий показник: 90%</div>
          </div>
          <div className={`p-5 rounded-2xl border ${theme.card}`}>
            <div className={`text-xs ${theme.subtle}`}>Прострочені замовлення</div>
            <div className="text-3xl font-bold mt-2 text-rose-400">{stats.overdue}</div>
            <div className={`text-xs mt-1 ${theme.subtle}`}>Сервіс + Trade-In</div>
          </div>
          <div className={`p-5 rounded-2xl border ${theme.card}`}>
            <div className={`text-xs ${theme.subtle}`}>Перевірок Trade-In</div>
            <div className="text-3xl font-bold mt-2 text-orange-400">{tradeInOrders.length}</div>
            <div className={`text-xs mt-1 ${theme.subtle}`}>Активних у черзі: {stats.tradeInQueue}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`p-5 rounded-2xl border ${theme.card}`}>
            <h3 className="font-semibold mb-4">Найпопулярніші послуги</h3>
            <div className="space-y-3">
              {popularServices.map((s) => (
                <div key={s.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{s.name}</span>
                    <span className="font-bold">{s.count}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full" style={{ width: `${(s.count / maxCatCount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`p-5 rounded-2xl border ${theme.card}`}>
            <h3 className="font-semibold mb-4">Навантаження на працівників</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {empLoad.map((e) => (
                <div key={e.name} className={`p-3.5 rounded-xl border ${theme.divider}`}>
                  <div className="font-medium text-sm">{e.name}</div>
                  <div className={`text-[11px] ${theme.subtle}`}>{e.role}</div>
                  <div className="text-2xl font-bold text-indigo-400 mt-1">{e.active}</div>
                  <div className={`text-xs ${theme.subtle}`}>активних замовлень</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // --- РЕНДЕР НАЛАШТУВАНЬ ---
  const renderSettings = () => (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Налаштування системи</h1>
        <p className={`text-sm ${theme.subtle}`}>Локальна база на ПК, резервні копії, тема та гарячі клавіші</p>
      </div>

      {/* Локальна база та резервні копії */}
      <div className={`p-5 rounded-2xl border space-y-4 ${theme.card}`}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-semibold flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-400" /> Локальна база та резервні копії
          </h3>
          <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            Автозбереження увімкнено ({lastSavedAt})
          </span>
        </div>
        <p className={`text-xs ${theme.subtle}`}>
          Усі замовлення, клієнти, Trade-In та історія змін автоматично зберігаються прямо на цьому комп’ютері у браузері (`localStorage`). Домен і сервер не потрібні! Раз на тиждень рекомендується зберігати резервну копію JSON.
        </p>
        <div className="flex flex-wrap gap-3">
          <button onClick={handleBackupJSON} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition">
            <Download className="w-4 h-4" /> Зберегти резервну копію (JSON)
          </button>
          <label className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium cursor-pointer transition ${theme.cardHover} ${theme.divider}`}>
            <Upload className="w-4 h-4 text-emerald-400" /> Відновити з файлу (JSON)
            <input type="file" accept=".json" onChange={handleRestoreJSON} className="hidden" />
          </label>
          <button onClick={handleResetDemo} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 text-sm font-medium transition">
            <RotateCcw className="w-4 h-4" /> Скинути до демо-даних
          </button>
        </div>
      </div>

      {/* Як закріпити як програму на ПК */}
      <div className={`p-5 rounded-2xl border space-y-2 ${theme.card}`}>
        <h3 className="font-semibold flex items-center gap-2">
          <Cpu className="w-5 h-5 text-orange-400" /> Як користуватися як програмою на ПК (без домену)
        </h3>
        <ol className={`text-xs space-y-1.5 list-decimal list-inside ${theme.subtle}`}>
          <li>Відкрий цю сторінку в <strong>Google Chrome</strong> або <strong>Microsoft Edge</strong>.</li>
          <li>У правому верхньому куті натисни <strong>⋮ (Меню)</strong> → <strong>Зберегти та поділитися</strong> → <strong>Створити ярлик…</strong> (або <em>Встановити як додаток</em>).</li>
          <li>Постав галочку <strong>«Відкривати у вікні»</strong> — на робочому столі з’явиться іконка <strong>SERVICE DESK</strong>, яка відкривається як звичайна програма без панелі браузера.</li>
        </ol>
      </div>

      {/* Гарячі клавіші */}
      <div className={`p-5 rounded-2xl border space-y-3 ${theme.card}`}>
        <h3 className="font-semibold flex items-center gap-2">
          <Keyboard className="w-5 h-5 text-indigo-400" /> Гарячі клавіші для швидкої роботи
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className={`p-3 rounded-xl border flex items-center justify-between ${theme.divider}`}>
            <span>Новий запис</span>
            <kbd className="px-2 py-1 rounded bg-slate-800 text-slate-200 font-mono">N</kbd>
          </div>
          <div className={`p-3 rounded-xl border flex items-center justify-between ${theme.divider}`}>
            <span>Швидкий пошук</span>
            <kbd className="px-2 py-1 rounded bg-slate-800 text-slate-200 font-mono">Ctrl + K</kbd>
          </div>
          <div className={`p-3 rounded-xl border flex items-center justify-between ${theme.divider}`}>
            <span>Закрити вікно</span>
            <kbd className="px-2 py-1 rounded bg-slate-800 text-slate-200 font-mono">Esc</kbd>
          </div>
        </div>
      </div>

      {/* Тема та роль */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={`p-5 rounded-2xl border space-y-3 ${theme.card}`}>
          <h3 className="font-semibold">Тема інтерфейсу</h3>
          <div className="flex flex-col gap-2">
            <button onClick={() => setDarkMode(true)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium ${darkMode ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : theme.cardHover}`}>
              <Moon className="w-4 h-4" /> Темна графітова (TELEMART)
            </button>
            <button onClick={() => setDarkMode(false)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium ${!darkMode ? 'bg-indigo-600/20 border-indigo-500 text-indigo-600' : theme.cardHover}`}>
              <Sun className="w-4 h-4" /> Світла тема
            </button>
          </div>
        </div>

        <div className={`p-5 rounded-2xl border space-y-3 ${theme.card}`}>
          <h3 className="font-semibold">Активний магазин</h3>
          <div className={`p-3.5 rounded-xl border flex items-center gap-3 ${theme.divider}`}>
            <Store className="w-5 h-5 text-orange-400 shrink-0" />
            <div>
              <div className="font-semibold text-sm">{MAIN_STORE_NAME}</div>
              <div className={`text-xs ${theme.subtle}`}>Єдиний активний магазин у системі</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // --- ОСНОВНИЙ LAYOUT ---
  return (
    <div className={`min-h-screen flex ${theme.bg} transition-colors duration-200`}>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 border-r flex flex-col transition-transform duration-200 ${theme.sidebar} ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-orange-500 flex items-center justify-center text-white font-black text-sm shadow-lg shadow-indigo-500/25">
              SD
            </div>
            <div>
              <div className="font-black tracking-tight text-sm leading-none">SERVICE DESK</div>
              <div className="text-[10px] font-semibold text-orange-400 tracking-wider mt-0.5">ІВ.-ФРАНКІВСЬК • 32Б</div>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25' : `${theme.subtle} hover:bg-slate-800/50 hover:text-slate-100`
                }`}
              >
                <span className="flex items-center gap-3">
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-indigo-500/15 text-indigo-400'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className={`p-4 border-t ${theme.divider}`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm">
              {currentRole[0]}
            </div>
            <div className="overflow-hidden">
              <div className="text-sm font-semibold truncate">{currentRole}</div>
              <div className={`text-xs truncate ${theme.subtle}`}>Бельведерська, 32б</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className={`sticky top-0 z-30 h-16 border-b px-4 lg:px-6 flex items-center justify-between gap-4 ${theme.topbar}`}>
          <div className="flex items-center gap-3 flex-1">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl border border-slate-700/60">
              <Menu className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCommandOpen(true)}
              className={`max-w-md w-full hidden sm:flex items-center justify-between px-3.5 py-2 rounded-xl border text-sm transition ${theme.input} hover:border-indigo-500/60`}
            >
              <span className={`flex items-center gap-2 ${theme.subtle}`}>
                <Search className="w-4 h-4" /> Швидкий пошук по телефону, №, імені...
              </span>
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-500/20">Ctrl+K</kbd>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button onClick={() => setDarkMode(!darkMode)} className={`p-2 rounded-xl border transition ${theme.card} ${theme.cardHover}`} title="Перемкнути тему">
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            <button
              onClick={() => { setActiveTab('dashboard'); showToast(`Замовлень, що потребують уваги: ${attentionItems.length}`, 'info'); }}
              className={`relative p-2 rounded-xl border transition ${theme.card} ${theme.cardHover}`}
            >
              <Bell className="w-4 h-4" />
              {stats.overdue > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {stats.overdue}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setQuickModalDefaultType(activeTab === 'tradein' ? 'tradein' : 'service');
                setQuickModalPrefillPhone('');
                setQuickModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 transition"
              title="Гаряча клавіша: N"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Новий запис</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'service' && renderServiceQueue()}
          {activeTab === 'tradein' && renderTradeIn()}
          {activeTab === 'customers' && renderCustomers()}
          {activeTab === 'calendar' && renderCalendar()}
          {activeTab === 'analytics' && renderAnalytics()}
          {activeTab === 'settings' && (
  <div className="space-y-4">
    {renderSettings()}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Виконавці */}
      <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
        <h3 className="font-semibold text-sm">Виконавці (майстри)</h3>
        <div className="space-y-2">
          {employees.map((emp) => (
            <div key={emp.id} className="flex items-center gap-2">
              <input
                type="text"
                defaultValue={emp.name}
                onBlur={(e) => renameEmployee(emp.id, e.target.value)}
                className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/20 border border-white/10 text-sm outline-none"
              />
              <button
                onClick={() => deleteEmployee(emp.id)}
                className="px-2.5 py-1.5 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/25 text-xs"
              >
                Видалити
              </button>
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addEmployee(e.target.empName.value);
            e.target.reset();
          }}
          className="flex gap-2 pt-2"
        >
          <input
            name="empName"
            placeholder="Новий виконавець..."
            className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/20 border border-white/10 text-sm outline-none"
          />
          <button type="submit" className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium">
            Додати
          </button>
        </form>
      </div>

      {/* Назви послуг */}
      <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
        <h3 className="font-semibold text-sm">Назви послуг</h3>
        <div className="flex flex-wrap gap-2">
          {serviceTypes.map((srv) => (
            <span key={srv} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/20 border border-white/10 text-xs">
              {srv}
              <button
                onClick={() => deleteServiceType(srv)}
                className="text-red-400 hover:text-red-300 font-bold"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addServiceType(e.target.srvName.value);
            e.target.reset();
          }}
          className="flex gap-2 pt-2"
        >
          <input
            name="srvName"
            placeholder="Нова послуга..."
            className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/20 border border-white/10 text-sm outline-none"
          />
          <button type="submit" className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium">
            Додати
          </button>
        </form>
      </div>
    </div>
  </div>
)}
        </main>
      </div>

      {/* Command Palette (Ctrl+K / /) */}
      {commandOpen && (
        <CommandPaletteModal
          serviceOrders={serviceOrders}
          tradeInOrders={tradeInOrders}
          customers={customers}
          theme={theme}
          onClose={() => setCommandOpen(false)}
          onSelectOrder={(type, id) => {
            setSelectedOrder({ type, id });
            setCommandOpen(false);
          }}
          onSelectCustomer={(id) => {
            setSelectedCustomerId(id);
            setActiveTab('customers');
            setCommandOpen(false);
          }}
          onNewOrder={() => {
            setCommandOpen(false);
            setQuickModalOpen(true);
          }}
        />
      )}

      {/* Модалка «Швидкий новий запис» */}
      {quickModalOpen && (
        <QuickCreateModal
          defaultType={quickModalDefaultType}
          prefillPhone={quickModalPrefillPhone}
          customers={customers}
          serviceOrders={serviceOrders}
          tradeInOrders={tradeInOrders}
          employees={employees}
          theme={theme}
          onClose={() => setQuickModalOpen(false)}
          onCreate={(type, data, newCustomer) => {
            if (newCustomer) setCustomers((prev) => [newCustomer, ...prev]);
            if (type === 'service') {
              const newId = `SRV-${2048 + serviceOrders.length}`;
              const order = {
                id: newId,
                ...data,
                store: MAIN_STORE_NAME,
                createdAt: nowIso(),
                statusUpdatedAt: nowIso(),
                photos: [],
                comments: [],
                history: [{ id: `h-${Date.now()}`, date: nowIso(), author: `Ви (${currentRole})`, action: 'Створено нове сервісне замовлення' }]
              };
              setServiceOrders((prev) => [order, ...prev]);
              addLog(`Створив сервісне замовлення ${newId} (${order.serviceType})`);
              showToast(`Замовлення ${newId} створено!`);
              setActiveTab('service');
            } else {
              const newId = `TI-${504 + tradeInOrders.length}`;
              const order = {
                id: newId,
                ...data,
                store: MAIN_STORE_NAME,
                receivedDate: nowIso(),
                statusUpdatedAt: nowIso(),
                photos: [],
                comments: [],
                history: [{ id: `th-${Date.now()}`, date: nowIso(), author: `Ви (${currentRole})`, action: 'Створено нову заявку Trade-In' }]
              };
              setTradeInOrders((prev) => [order, ...prev]);
              addLog(`Створив заявку Trade-In ${newId} (${order.brandModel})`);
              showToast(`Trade-In ${newId} створено!`);
              setActiveTab('tradein');
            }
            setQuickModalOpen(false);
          }}
        />
      )}

      {/* Slide-over картка замовлення */}
      {activeOrderObj && (
        <OrderDetailPanel
          type={selectedOrder.type}
          order={activeOrderObj}
          currentRole={currentRole}
          theme={theme}
          showToast={showToast}
          onClose={() => setSelectedOrder(null)}
          onUpdate={(updates, historyMsg) => updateOrderDetails(selectedOrder.type, activeOrderObj.id, updates, historyMsg)}
          onDelete={() => deleteOrder(selectedOrder.type, activeOrderObj.id)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-[100] px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-2.5 text-sm font-medium ${
          toast.type === 'error' ? 'bg-rose-950 border-rose-500/50 text-rose-200' : 'bg-[#1e222e] border-indigo-500/40 text-slate-100'
        }`}>
          <CheckCircle2 className={`w-4 h-4 ${toast.type === 'error' ? 'text-rose-400' : 'text-emerald-400'}`} />
          {toast.msg}
        </div>
      )}
    </div>
  );
}

// --- COMMAND PALETTE (Ctrl+K) ---

function CommandPaletteModal({ serviceOrders, tradeInOrders, customers, theme, onClose, onSelectOrder, onSelectCustomer, onNewOrder }) {
  const [query, setQuery] = useState('');
  const q = query.toLowerCase().trim();

  const foundService = serviceOrders.filter((o) => !q || o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || o.phone.includes(q) || o.deviceModel.toLowerCase().includes(q)).slice(0, 5);
  const foundTradeIn = tradeInOrders.filter((o) => !q || o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || o.phone.includes(q) || o.brandModel.toLowerCase().includes(q)).slice(0, 4);
  const foundCustomers = customers.filter((c) => !q || c.name.toLowerCase().includes(q) || c.phone.includes(q)).slice(0, 4);

  return (
    <div className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-start justify-center pt-[12vh] p-4" onClick={onClose}>
      <div className={`w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden ${theme.card}`} onClick={(e) => e.stopPropagation()}>
        <div className={`flex items-center gap-3 px-4 py-3 border-b ${theme.divider}`}>
          <Search className="w-5 h-5 text-indigo-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Введіть телефон, ім’я, модель або номер замовлення..."
            className="flex-1 bg-transparent outline-none text-sm"
          />
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-500/20">Esc</kbd>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          <button onClick={onNewOrder} className="w-full text-left px-3 py-2.5 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-400 text-sm font-semibold flex items-center gap-2">
            <Plus className="w-4 h-4" /> Створити нове замовлення (N)
          </button>

          {foundService.length > 0 && (
            <div>
              <div className={`px-3 py-1 text-[11px] font-semibold uppercase ${theme.subtle}`}>Сервісні замовлення</div>
              {foundService.map((o) => (
                <button key={o.id} onClick={() => onSelectOrder('service', o.id)} className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between text-sm ${theme.cardHover}`}>
                  <div>
                    <span className="font-bold text-indigo-400 mr-2">{o.id}</span>
                    <span>{o.customerName} — {o.serviceType}</span>
                  </div>
                  <span className={`text-xs ${theme.subtle}`}>{o.phone}</span>
                </button>
              ))}
            </div>
          )}

          {foundTradeIn.length > 0 && (
            <div>
              <div className={`px-3 py-1 text-[11px] font-semibold uppercase ${theme.subtle}`}>Trade-In</div>
              {foundTradeIn.map((o) => (
                <button key={o.id} onClick={() => onSelectOrder('tradein', o.id)} className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between text-sm ${theme.cardHover}`}>
                  <div>
                    <span className="font-bold text-orange-400 mr-2">{o.id}</span>
                    <span>{o.brandModel}</span>
                  </div>
                  <span className={`text-xs ${theme.subtle}`}>{o.customerName}</span>
                </button>
              ))}
            </div>
          )}

          {foundCustomers.length > 0 && (
            <div>
              <div className={`px-3 py-1 text-[11px] font-semibold uppercase ${theme.subtle}`}>Клієнти</div>
              {foundCustomers.map((c) => (
                <button key={c.id} onClick={() => onSelectCustomer(c.id)} className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between text-sm ${theme.cardHover}`}>
                  <span className="font-medium">{c.name}</span>
                  <span className={`text-xs ${theme.subtle}`}>{c.phone}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- МОДАЛЬНЕ ВІКНО ШВИДКОГО СТВОРЕННЯ ---

function QuickCreateModal({ defaultType, prefillPhone, customers, serviceOrders, tradeInOrders, employees, theme, onClose, onCreate }) {
  const [type, setType] = useState(defaultType);
  const [phone, setPhone] = useState(prefillPhone || '+380');
  const [customerName, setCustomerName] = useState('');
  const [assignee, setAssignee] = useState(employees[0]?.name || '');
  const [priority, setPriority] = useState('Середній');
  const [deadline, setDeadline] = useState(addDays(1, 18));

  const [serviceType, setServiceType] = useState(SERVICE_CATEGORIES[0]);
  const [deviceModel, setDeviceModel] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');

  const [tiCategory, setTiCategory] = useState('Відеокарта');
  const [brandModel, setBrandModel] = useState('');
  const [completeness, setCompleteness] = useState('Повний комплект');
  const [condition, setCondition] = useState('Добрий');
  const [preliminaryPrice, setPreliminaryPrice] = useState('');

  const matchedCustomer = useMemo(() => {
    const clean = phone.replace(/\s+/g, '');
    if (clean.length < 9) return null;
    return customers.find((c) => c.phone.replace(/\s+/g, '').includes(clean) || clean.includes(c.phone.replace(/\s+/g, ''))) || null;
  }, [phone, customers]);

  const matchedOrdersCount = useMemo(() => {
    if (!matchedCustomer) return 0;
    return serviceOrders.filter((o) => o.customerId === matchedCustomer.id).length
      + tradeInOrders.filter((o) => o.customerId === matchedCustomer.id).length;
  }, [matchedCustomer, serviceOrders, tradeInOrders]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalName = matchedCustomer ? matchedCustomer.name : customerName.trim();
    if (!finalName || !phone.trim()) return;

    const newCustomer = matchedCustomer ? null : {
      id: `c-${Date.now()}`,
      name: finalName,
      phone: phone.trim(),
      createdAt: new Date().toISOString().slice(0, 10)
    };
    const customerId = matchedCustomer ? matchedCustomer.id : newCustomer.id;

    if (type === 'service') {
      onCreate('service', {
        customerId,
        customerName: finalName,
        phone: phone.trim(),
        serviceType,
        deviceType: 'ПК / Комплектуючі',
        deviceModel: deviceModel || 'Не вказано',
        description,
        plannedDate: deadline,
        deadline,
        assignee,
        managerComment: '',
        price: Number(price) || 0,
        status: 'Новий запис',
        priority
      }, newCustomer);
    } else {
      onCreate('tradein', {
        customerId,
        customerName: finalName,
        phone: phone.trim(),
        category: tiCategory,
        brandModel: brandModel || 'Не вказано',
        completeness,
        condition,
        conditionComment: description,
        deadline,
        assignee,
        preliminaryPrice: Number(preliminaryPrice) || null,
        finalPrice: null,
        result: 'Очікує перевірки',
        status: 'Новий запис',
        priority
      }, newCustomer);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden ${theme.card}`}>
        <div className={`px-6 py-4 border-b flex items-center justify-between ${theme.divider}`}>
          <div>
            <h2 className="text-lg font-bold">Швидкий новий запис</h2>
            <p className={`text-xs ${theme.subtle}`}>{MAIN_STORE_NAME}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-900/60 border border-slate-800">
            <button type="button" onClick={() => setType('service')} className={`py-2 rounded-lg text-sm font-semibold transition ${type === 'service' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>
              Сервісна послуга
            </button>
            <button type="button" onClick={() => setType('tradein')} className={`py-2 rounded-lg text-sm font-semibold transition ${type === 'tradein' ? 'bg-orange-600 text-white' : 'text-slate-400'}`}>
              Trade-In перевірка
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-medium mb-1 ${theme.subtle}`}>Номер телефону клієнта *</label>
              <input type="text" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+380671234567" className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`} />
              {matchedCustomer && (
                <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <UserCheck className="w-3.5 h-3.5" /> Існуючий клієнт ({matchedOrdersCount} замовлень)
                </div>
              )}
            </div>
            <div>
              <label className={`block text-xs font-medium mb-1 ${theme.subtle}`}>Ім'я клієнта *</label>
              <input type="text" required value={matchedCustomer ? matchedCustomer.name : customerName} onChange={(e) => setCustomerName(e.target.value)} disabled={!!matchedCustomer} placeholder="Введіть ім'я" className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${theme.input} ${matchedCustomer ? 'opacity-80' : ''}`} />
            </div>
          </div>

          {type === 'service' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={`block text-xs font-medium mb-1 ${theme.subtle}`}>Тип послуги</label>
                <select value={serviceType} onChange={(e) => setServiceType(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`}>
                  {SERVICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${theme.subtle}`}>Модель пристрою</label>
                <input type="text" required value={deviceModel} onChange={(e) => setDeviceModel(e.target.value)} placeholder="Напр: RTX 4070 Ti / Legion 5" className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`} />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={`block text-xs font-medium mb-1 ${theme.subtle}`}>Категорія пристрою</label>
                <select value={tiCategory} onChange={(e) => setTiCategory(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`}>
                  <option>Відеокарта</option>
                  <option>Ноутбук</option>
                  <option>Процесор</option>
                  <option>Системний блок</option>
                  <option>Монітор</option>
                </select>
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${theme.subtle}`}>Виробник та модель</label>
                <input type="text" required value={brandModel} onChange={(e) => setBrandModel(e.target.value)} placeholder="Напр: Sapphire RX 7800 XT" className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`} />
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${theme.subtle}`}>Комплектація</label>
                <input type="text" value={completeness} onChange={(e) => setCompleteness(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`} />
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${theme.subtle}`}>Зовнішній стан</label>
                <input type="text" value={condition} onChange={(e) => setCondition(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`} />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-medium mb-1 ${theme.subtle}`}>Відповідальний</label>
              <select value={assignee} onChange={(e) => setAssignee(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`}>
                {employees.map((e) => <option key={e.id} value={e.name}>{e.name}</option>)}
              </select>
            </div>
            <div>
              <label className={`block text-xs font-medium mb-1 ${theme.subtle}`}>Пріоритет</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-medium mb-1 ${theme.subtle}`}>Дедлайн виконання</label>
              <input type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`} />
            </div>
            <div>
              <label className={`block text-xs font-medium mb-1 ${theme.subtle}`}>{type === 'service' ? 'Вартість послуги (₴)' : 'Попередня оцінка (₴)'}</label>
              <input type="number" value={type === 'service' ? price : preliminaryPrice} onChange={(e) => (type === 'service' ? setPrice(e.target.value) : setPreliminaryPrice(e.target.value))} placeholder="0" className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`} />
            </div>
          </div>

          <div>
            <label className={`block text-xs font-medium mb-1 ${theme.subtle}`}>{type === 'service' ? 'Опис проблеми / побажання' : 'Коментар щодо стану пристрою'}</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Деталі замовлення..." className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className={`px-4 py-2 rounded-xl border text-sm font-medium ${theme.cardHover} ${theme.divider}`}>
              Скасувати
            </button>
            <button type="submit" className={`px-5 py-2 rounded-xl text-white text-sm font-semibold shadow-lg ${type === 'service' ? 'bg-indigo-600 hover:bg-indigo-500' : 'bg-orange-600 hover:bg-orange-500'}`}>
              Створити запис
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- ДЕТАЛЬНА КАРТКА ЗАМОВЛЕННЯ (SLIDE-OVER) ---

function OrderDetailPanel({ type, order, currentRole, theme, showToast, onClose, onUpdate, onDelete }) {
  const [newComment, setNewComment] = useState('');
  const [editDeadline, setEditDeadline] = useState(order.deadline || '');
  const fileInputRef = useRef(null);
  const statuses = type === 'service' ? SERVICE_STATUSES : TRADEIN_STATUSES;
  const dl = getDeadlineInfo(order.deadline, order.status);
  const phoneClean = cleanPhoneForLink(order.phone);
  const amount = order.price ?? order.finalPrice ?? order.preliminaryPrice ?? 0;

  const handleDeadlineSave = () => {
    if (editDeadline === order.deadline) return;
    onUpdate({ deadline: editDeadline }, `Змінено дедлайн: ${formatDateTime(order.deadline)} → ${formatDateTime(editDeadline)}`);
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    const cm = { id: `cm-${Date.now()}`, author: `Ви (${currentRole})`, text: newComment.trim(), date: nowIso() };
    onUpdate({ comments: [cm, ...(order.comments || [])] }, 'Додано внутрішній коментар');
    setNewComment('');
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onUpdate({ photos: [...(order.photos || []), { name: file.name, url: reader.result }] }, `Прикріплено фото: ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const copyMessage = (label, text) => {
    navigator.clipboard?.writeText(text);
    showToast(`Скопійовано: "${label}"`);
  };

 const handlePrintTicket = () => {
    const noteText = (order.notes || order.note || order.comment || order.internalNotes || '').trim();

    const html = `
      <!doctype html>
      <html lang="uk">
      <head>
        <meta charset="utf-8" />
        <title>Талон ${order.id}</title>
        <style>
          @page {
            size: 100mm 100mm;
            margin: 0;
          }
          * {
            box-sizing: border-box;
          }
          body {
            font-family: Arial, sans-serif;
            width: 100mm;
            margin: 0;
            padding: 3mm;
            color: #000;
            background: #fff;
          }
          .ticket {
            border: 1.5px solid #000;
            border-radius: 2px;
            padding: 2.5mm 3mm;
          }
          h2 {
            margin: 0 0 0.8mm 0;
            font-size: 14px;
            font-weight: bold;
          }
          .store {
            font-size: 9px;
            font-weight: bold;
            margin-bottom: 1.5mm;
            border-bottom: 1.2px solid #000;
            padding-bottom: 1mm;
          }
          .row {
            margin: 1mm 0;
            font-size: 10px;
            line-height: 1.2;
          }
          .note-box {
            margin-top: 1.5mm;
            padding: 1.2mm 2mm;
            border: 1px solid #000;
            font-size: 10px;
            line-height: 1.2;
            word-break: break-word;
          }
          .muted {
            font-size: 8px;
            line-height: 1.15;
            margin-top: 1.5mm;
            border-top: 1px solid #000;
            padding-top: 1mm;
          }
          .cut {
            border-top: 1.2px dashed #000;
            margin: 2.5mm 0 2mm 0;
            text-align: center;
            font-size: 8px;
            font-weight: bold;
            padding-top: 1mm;
          }
          .sticker {
            border: 1.5px solid #000;
            border-radius: 2px;
            padding: 2mm 2.5mm;
          }
          .sticker-title {
            font-size: 12px;
            font-weight: bold;
            margin-bottom: 0.8mm;
          }
          .sticker-row {
            font-size: 9.5px;
            line-height: 1.2;
            margin-top: 0.6mm;
            word-break: break-word;
          }
        </style>
      </head>
      <body>
        <div class="ticket">
          <h2>SERVICE DESK • ${order.id}</h2>
          <div class="store">${MAIN_STORE_NAME}</div>
          <div class="row"><strong>Дата:</strong> ${formatDateTime(order.createdAt || order.receivedDate)}</div>
          <div class="row"><strong>Клієнт:</strong> ${order.customerName} (${order.phone})</div>
          <div class="row"><strong>Послуга / Тип:</strong> ${order.serviceType || `Trade-In (${order.category})`}</div>
          <div class="row"><strong>Пристрій:</strong> ${order.deviceModel || order.brandModel}</div>
          <div class="row"><strong>Дедлайн:</strong> ${formatDateTime(order.deadline)} &nbsp;|&nbsp; <strong>Сума:</strong> ${amount ? `${amount} ₴` : 'Після діагн.'}</div>
          <div class="row"><strong>Майстер:</strong> ${order.assignee}</div>
          ${noteText ? `<div class="note-box"><strong>Примітка / Вн. №:</strong> ${noteText}</div>` : ''}
          <div class="muted">Дякуємо за довіру! При отриманні пристрою пред'явіть цей талон або назвіть номер замовлення.</div>
        </div>

        <div class="cut">✂ ВІДРІЗНА НАЛІПКА НА ПРИСТРІЙ</div>

        <div class="sticker">
          <div class="sticker-title">${order.id} • ${order.customerName}</div>
          <div class="sticker-row"><strong>${order.deviceModel || order.brandModel}</strong></div>
          <div class="sticker-row">Тел: ${order.phone} &nbsp;|&nbsp; Дедлайн: ${formatDateTime(order.deadline)}</div>
          ${noteText ? `<div class="sticker-row"><strong>Примітка:</strong> ${noteText}</div>` : ''}
        </div>
      </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();

    iframe.contentWindow.focus();
    setTimeout(() => {
      iframe.contentWindow.print();
      setTimeout(() => document.body.removeChild(iframe), 1000);
    }, 250);
  };

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();

    iframe.contentWindow.focus();
    setTimeout(() => {
      iframe.contentWindow.print();
      setTimeout(() => document.body.removeChild(iframe), 1000);
    }, 250);
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
      <div className={`w-full max-w-xl h-full border-l flex flex-col shadow-2xl ${theme.card}`}>
        <div className={`px-6 py-4 border-b flex items-center justify-between ${theme.divider}`}>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-lg font-black ${type === 'service' ? 'text-indigo-400' : 'text-orange-400'}`}>{order.id}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full border ${dl.badgeClass}`}>{dl.remaining}</span>
            </div>
            <div className={`text-xs ${theme.subtle}`}>{order.customerName} • {order.phone}</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintTicket}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold border border-slate-700"
            >
              <Printer className="w-3.5 h-3.5" /> Друк талона
            </button>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-800">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs mb-1 ${theme.subtle}`}>Статус</label>
              <select
                value={order.status}
                onChange={(e) => onUpdate({ status: e.target.value }, `Статус: "${order.status}" → "${e.target.value}"`)}
                className={`w-full px-3 py-2 rounded-xl border text-sm font-medium outline-none ${theme.input}`}
              >
                {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className={`block text-xs mb-1 ${theme.subtle}`}>Пріоритет</label>
              <select
                value={order.priority}
                onChange={(e) => onUpdate({ priority: e.target.value }, `Пріоритет: "${order.priority}" → "${e.target.value}"`)}
                className={`w-full px-3 py-2 rounded-xl border text-sm font-medium outline-none ${theme.input}`}
              >
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <div className={`p-4 rounded-xl border space-y-2 ${theme.divider}`}>
            <div className="text-sm font-semibold">{order.serviceType || `Trade-In: ${order.category}`}</div>
            <div className="text-sm">{order.deviceModel || order.brandModel}</div>
            <p className={`text-xs ${theme.subtle}`}>{order.description || order.conditionComment || 'Без опису'}</p>
          </div>

          {/* Швидкі повідомлення клієнту (Viber / Telegram) */}
          <div className={`p-4 rounded-xl border space-y-3 ${theme.divider}`}>
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold flex items-center gap-1.5 text-indigo-400">
                <Send className="w-3.5 h-3.5" /> Повідомлення клієнту (в 1 клік)
              </h4>
              <div className="flex gap-2">
                <a href={`viber://chat?number=${encodeURIComponent(phoneClean)}`} className="text-[11px] font-semibold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 hover:bg-purple-500/30">
                  Viber
                </a>
                <a href={`https://t.me/${phoneClean}`} target="_blank" rel="noreferrer" className="text-[11px] font-semibold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 hover:bg-sky-500/30">
                  Telegram
                </a>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => copyMessage('Прийнято в роботу', `Вітаємо! Ваше замовлення ${order.id} (${order.deviceModel || order.brandModel}) прийнято в роботу. Адреса: ${MAIN_STORE_NAME}. Орієнтовний термін: ${formatDateTime(order.deadline)}.`)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${theme.cardHover} ${theme.divider}`}
              >
                <Copy className="w-3 h-3" /> Прийнято в роботу
              </button>
              <button
                onClick={() => copyMessage('Готово до видачі', `Вітаємо! Ваше замовлення ${order.id} готове до видачі за адресою: ${MAIN_STORE_NAME}. ${amount ? `Сума до оплати: ${amount} ₴.` : ''} Чекаємо на вас!`)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${theme.cardHover} ${theme.divider}`}
              >
                <Copy className="w-3 h-3" /> Готово до видачі
              </button>
              <button
                onClick={() => copyMessage('Потрібне погодження', `Вітаємо! По замовленню ${order.id} (${order.deviceModel || order.brandModel}) потрібне ваше погодження деталей перед продовженням робіт. Будь ласка, передзвоніть нам або напишіть тут.`)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${theme.cardHover} ${theme.divider}`}
              >
                <Copy className="w-3 h-3" /> Потрібне погодження
              </button>
            </div>
          </div>

          <div className={`p-4 rounded-xl border space-y-2 ${theme.divider}`}>
            <label className={`text-xs font-semibold flex items-center gap-1.5 ${theme.subtle}`}>
              <CalendarClock className="w-4 h-4 text-indigo-400" /> Дедлайн (зміна фіксується в історії)
            </label>
            <div className="flex gap-2">
              <input type="datetime-local" value={editDeadline} onChange={(e) => setEditDeadline(e.target.value)} className={`flex-1 px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`} />
              <button onClick={handleDeadlineSave} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">
                Зберегти
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold flex items-center gap-1.5"><ImageIcon className="w-4 h-4" /> Фотографії пристрою</h4>
              <input type="file" accept="image/*" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" />
              <button onClick={() => fileInputRef.current?.click()} className="text-xs text-indigo-400 hover:underline font-medium">+ Прикріпити фото</button>
            </div>
            {order.photos?.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {order.photos.map((p, i) => (
                  <img key={i} src={p.url} alt={p.name} className="w-full h-24 object-cover rounded-xl border border-slate-700" />
                ))}
              </div>
            ) : (
              <div className={`text-xs p-3 rounded-xl border border-dashed ${theme.divider} ${theme.subtle}`}>Фотографій ще не додано</div>
            )}
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold flex items-center gap-1.5"><MessageSquare className="w-4 h-4" /> Внутрішні коментарі</h4>
            <div className="flex gap-2">
              <input type="text" placeholder="Написати коментар..." value={newComment} onChange={(e) => setNewComment(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddComment()} className={`flex-1 px-3 py-2 rounded-xl border text-sm outline-none ${theme.input}`} />
              <button onClick={handleAddComment} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold">Додати</button>
            </div>
            <div className="space-y-2">
              {(order.comments || []).map((c) => (
                <div key={c.id} className={`p-3 rounded-xl border text-xs ${theme.divider}`}>
                  <div className="flex justify-between mb-1">
                    <span className="font-semibold text-indigo-400">{c.author}</span>
                    <span className={theme.subtle}>{formatDateTime(c.date)}</span>
                  </div>
                  <p>{c.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-semibold flex items-center gap-1.5"><History className="w-4 h-4" /> Історія змін</h4>
            <div className="space-y-2">
              {(order.history || []).map((h) => (
                <div key={h.id} className={`text-xs p-2.5 rounded-lg border ${theme.divider}`}>
                  <div className={`flex justify-between mb-0.5 ${theme.subtle}`}>
                    <span className="font-medium">{h.author}</span>
                    <span>{formatDateTime(h.date)}</span>
                  </div>
                  <div>{h.action}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={`px-6 py-3 border-t flex items-center justify-between ${theme.divider}`}>
          <button onClick={onDelete} className="flex items-center gap-1.5 text-xs font-semibold text-rose-400 hover:text-rose-300">
            <Trash2 className="w-4 h-4" /> Видалити замовлення
          </button>
          <button onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold">
            Закрити
          </button>
        </div>
      </div>
    </div>
  );
}
