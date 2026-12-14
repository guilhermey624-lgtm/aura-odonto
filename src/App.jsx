import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  XCircle,
  Search,
  MessageCircle,
  MapPin,
  Menu,
  X,
  Plus,
  Trash2,
  Edit3,
  LogOut,
  Lock,
  Stethoscope,
  Award,
  CreditCard,
  Building2,
  Users,
  FileText,
  ChevronRight,
  AlertCircle,
  Settings,
  Sliders,
  Check
} from 'lucide-react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  serverTimestamp,
  getDocs
} from 'firebase/firestore';
import { auth, db } from './lib/firebase';

// --- DADOS INICIAIS DE PRODUÇÃO (SEED DATA) ---
const INITIAL_TREATMENTS = [
  {
    id: 'limpeza-dentaria',
    name: 'Limpeza Dentária (Profilaxia)',
    category: 'Prevenção',
    duration: '45 min',
    priceLabel: 'A partir de R$ 190',
    description: 'Remoção de tártaro, placa bacteriana e polimento ultrassônico indolor com aplicação de flúor remineralizante.',
    image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'clareamento-dental',
    name: 'Clareamento Dental',
    category: 'Estética',
    duration: '60 min',
    priceLabel: 'A partir de R$ 650',
    description: 'Protocolo de clareamento de consultório com dessensibilizantes avançados e acompanhamento caseiro seguro.',
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'aparelhos-ortodonticos',
    name: 'Aparelhos Ortodônticos',
    category: 'Ortodontia',
    duration: '40 min',
    priceLabel: 'Avaliação + Plano',
    description: 'Alinhadores transparentes digitais e aparelhos estéticos ou autoligados para correção funcional e estética.',
    image: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'implantes-dentarios',
    name: 'Implantes Dentários',
    category: 'Reabilitação',
    duration: '90 min',
    priceLabel: 'Planejamento 3D',
    description: 'Substituição de raízes dentárias com implantes de titânio de alta fixação e próteses cerâmicas naturais.',
    image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'tratamento-de-canal',
    name: 'Tratamento de Canal (Endodontia)',
    category: 'Especialidades',
    duration: '60 min',
    priceLabel: 'Sob avaliação',
    description: 'Endodontia mecanizada e rotatória de precisão, com foco no conforto do paciente e preservação do dente natural.',
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'extracao-dentaria',
    name: 'Extração Dentária',
    category: 'Cirurgia',
    duration: '50 min',
    priceLabel: 'Sob avaliação',
    description: 'Cirurgias orais minimamente invasivas, incluindo sisos inclusos, com protocolo de recuperação acelerada.',
    image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'restauracoes',
    name: 'Restaurações Estéticas',
    category: 'Dentística',
    duration: '45 min',
    priceLabel: 'A partir de R$ 240',
    description: 'Resinas compostas nanoparticuladas de alta resistência e mimetização exata da cor e translucidez do esmalte.',
    image: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'lentes-de-contato-dental',
    name: 'Lentes de Contato Dental',
    category: 'Estética',
    duration: '75 min',
    priceLabel: 'Design Digital (DSD)',
    description: 'Facetas ultrafinas em porcelana desenhadas digitalmente para harmonia facial, brilho e naturalidade.',
    image: 'https://images.unsplash.com/photo-1606811842243-af7e16970c1f?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'avaliacao-odontologica',
    name: 'Avaliação Odontológica',
    category: 'Diagnóstico',
    duration: '40 min',
    priceLabel: 'Consulta Diagnóstica',
    description: 'Check-up clínico completo, escaneamento/exame radiográfico orientativo e plano de tratamento personalizado.',
    image: 'https://images.unsplash.com/photo-1629909615184-74f495363b67?auto=format&fit=crop&w=900&q=80'
  }
];

const INITIAL_DENTISTS = [
  {
    id: 'dra-camila-rocha',
    name: 'Dra. Camila Rocha',
    cro: 'CRO-SP 94821',
    specialty: 'Estética Dental & Lentes de Contato',
    bio: 'Especialista em Dentística e Reabilitação Estética com foco em odontologia minimamente invasiva.',
    availableTimes: ['08:30', '09:30', '10:30', '14:00', '15:30', '17:00']
  },
  {
    id: 'dr-lucas-mendes',
    name: 'Dr. Lucas Mendes',
    cro: 'CRO-SP 88412',
    specialty: 'Implantodontia & Cirurgia Oral',
    bio: 'Cirurgião-dentista especialista em implantes guiados por computador e enxertia óssea.',
    availableTimes: ['09:00', '10:00', '11:00', '14:30', '16:00', '17:30']
  },
  {
    id: 'dra-beatriz-almeida',
    name: 'Dra. Beatriz Almeida',
    cro: 'CRO-SP 102934',
    specialty: 'Ortodontia & Endodontia',
    bio: 'Especialista em alinhadores ortodônticos digitais e endodontia mecanizada de alta precisão.',
    availableTimes: ['08:00', '09:30', '11:00', '13:30', '15:00', '16:30']
  }
];

const INITIAL_PLANS = [
  {
    id: 'plano-basico',
    name: 'Plano Básico',
    priceText: 'R$ 39,90',
    period: '/mês',
    isCustomQuote: false,
    numericPrice: 39.9,
    badge: 'Essencial',
    beneficiaries: '1 beneficiário titular',
    gracePeriod: 'Carência de 30 dias para procedimentos básicos (urgência 24h)',
    summary: 'Ideal para manter a saúde bucal preventiva em dia com excelente custo-benefício.',
    benefits: [
      'Urgência e emergência odontológica 24h',
      'Consultas de avaliação e check-up preventivo',
      'Limpeza dentária (profilaxia) periódica',
      'Descontos especiais em estética e ortodontia'
    ],
    includedProcedures: [
      'Avaliação odontológica completa',
      'Limpeza dentária e aplicação de flúor',
      'Restaurações simples em resina',
      'Curativos e alívio de dor em urgências'
    ]
  },
  {
    id: 'plano-premium',
    name: 'Plano Premium',
    priceText: 'R$ 69,90',
    period: '/mês',
    isCustomQuote: false,
    numericPrice: 69.9,
    badge: 'Mais Escolhido',
    beneficiaries: '1 beneficiário titular',
    gracePeriod: 'Carência reduzida de 15 dias (urgência sem carência)',
    summary: 'Cobertura ampliada com tratamentos restauradores, endodontia e benefícios estéticos.',
    benefits: [
      'Tudo do Plano Básico incluído',
      'Cobertura ampliada para restaurações e extrações',
      'Tratamento de canal conforme cobertura do plano',
      'Condições exclusivas em clareamento e lentes'
    ],
    includedProcedures: [
      'Limpeza, prevenção e radiografias de rotina',
      'Restaurações estéticas e extrações simples',
      'Tratamento endodôntico coberto',
      'Atendimento prioritário na agenda clínica'
    ]
  },
  {
    id: 'plano-familia',
    name: 'Plano Família',
    priceText: 'R$ 119,90',
    period: '/mês',
    isCustomQuote: false,
    numericPrice: 119.9,
    badge: 'Cuidado Coletivo',
    beneficiaries: 'Até 4 beneficiários (Titular + 3 dependentes)',
    gracePeriod: 'Carência de 15 dias para rotina (urgência imediata)',
    summary: 'Proteção odontológica completa para toda a família em uma única assinatura mensal.',
    benefits: [
      'Cobertura para até 4 pessoas da família',
      'Acompanhamento preventivo infantil e adulto',
      'Central de agendamento dedicada à família',
      'Tabela diferenciada em implantes e aparelhos'
    ],
    includedProcedures: [
      'Avaliações e limpezas periódicas para todos',
      'Urgências odontológicas 24h',
      'Restaurações e procedimentos preventivos',
      'Gestão unificada na Área do Paciente'
    ]
  },
  {
    id: 'plano-empresarial',
    name: 'Plano Empresarial',
    priceText: 'Sob consulta',
    period: '',
    isCustomQuote: true,
    numericPrice: 0,
    badge: 'Corporativo',
    beneficiaries: 'A partir de 5 colaboradores (planos sob medida)',
    gracePeriod: 'Condições e carências negociadas por contrato',
    summary: 'Solução corporativa para empresas que valorizam saúde, bem-estar e baixa absenteísmo.',
    benefits: [
      'Proposta personalizada conforme porte da empresa',
      'Gestão simplificada de inclusões e exclusões',
      'Ações preventivas e check-ups na clínica',
      'Atendimento humanizado para colaboradores'
    ],
    includedProcedures: [
      'Escopo definido conforme plano contratado',
      'Atendimento de urgência e prevenção',
      'Relatórios gerenciais para o RH',
      'Suporte comercial direto com especialista'
    ]
  }
];

const INITIAL_CLINIC_INFO = {
  clinicName: 'Aura Odonto & Estética',
  tagline: 'Odontologia de precisão, estética natural e cuidado humano em um só lugar.',
  phone: '(11) 4002-8922',
  whatsappNumber: '5511999998888',
  email: 'contato@auraodonto.com.br',
  address: 'Av. Paulista, 1450 — Conj. 802, Bela Vista, São Paulo - SP',
  hours: 'Seg a Sex: 08:00 às 19:00 | Sáb: 08:00 às 13:00',
  croResponsavel: 'CLM-SP 24.890 | RT: Dra. Camila Rocha — CRO-SP 94821',
  paymentGatewayStatus: 'Configurado via API / Webhook (Pronto para chave ativa)'
};

const BRAND_LOGO_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
  <rect width="120" height="120" rx="28" fill="#0A2540"/>
  <path d="M60 22C42 22 30 33 30 48C30 59 35 67 38 78C41 88 43 98 49 98C55 98 56 80 60 80C64 80 65 98 71 98C77 98 79 88 82 78C85 67 90 59 90 48C90 33 78 22 60 22Z" fill="#FFFFFF"/>
  <path d="M78 26L81 33L88 36L81 39L78 46L75 39L68 36L75 33L78 26Z" fill="#38BDF8"/>
</svg>
`)}`;

function formatDateInputDefault() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

function buildWhatsAppUrl(phone, message) {
  const cleanPhone = (phone || '5511999998888').replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

// --- COMPONENTE PRINCIPAL ---
export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dados do Firestore em tempo real
  const [treatments, setTreatments] = useState(INITIAL_TREATMENTS);
  const [dentists, setDentists] = useState(INITIAL_DENTISTS);
  const [plans, setPlans] = useState(INITIAL_PLANS);
  const [clinicInfo, setClinicInfo] = useState(INITIAL_CLINIC_INFO);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [planRequests, setPlanRequests] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);
  const [dbConnected, setDbConnected] = useState(false);

  // Autenticação e perfil do usuário
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Filtros de tratamentos
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [treatmentSearch, setTreatmentSearch] = useState('');

  // Estado de agendamento
  const [bookingForm, setBookingForm] = useState({
    patientName: '',
    phone: '',
    email: '',
    treatmentId: INITIAL_TREATMENTS[8].id,
    dentistId: INITIAL_DENTISTS[0].id,
    date: formatDateInputDefault(),
    time: '',
    notes: ''
  });
  const [bookingConfirmation, setBookingConfirmation] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  // Modal de contratação / orçamento de planos
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState(null);
  const [checkoutData, setCheckoutData] = useState({
    fullName: '',
    email: '',
    phone: '',
    companyName: '',
    beneficiariesCount: '1',
    paymentMethod: 'pix', // 'pix' | 'card' | 'quote'
    cardLast4: '',
    notes: ''
  });
  const [checkoutSuccess, setCheckoutSuccess] = useState(null);

  // Área do paciente: edição de perfil e reagendamento
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    birthDate: '',
    address: ''
  });
  const [profileSavedMsg, setProfileSavedMsg] = useState('');
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');

  // Área administrativa: abas e formulários de edição
  const [adminTab, setAdminTab] = useState('appointments');
  const [adminStatusMsg, setAdminStatusMsg] = useState('');
  const [newTreatment, setNewTreatment] = useState({
    name: '',
    category: 'Estética',
    duration: '60 min',
    priceLabel: 'Sob avaliação',
    description: '',
    image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=80'
  });
  const [newDentist, setNewDentist] = useState({
    name: '',
    cro: '',
    specialty: '',
    bio: '',
    timesText: '09:00, 10:00, 11:00, 14:00, 15:30, 17:00'
  });
  const [newSlotDentistId, setNewSlotDentistId] = useState(INITIAL_DENTISTS[0].id);
  const [newSlotTime, setNewSlotTime] = useState('18:00');
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [planDraft, setPlanDraft] = useState(null);
  const [clinicDraft, setClinicDraft] = useState(INITIAL_CLINIC_INFO);

  // Formulário de contato
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Agendamento & Informações',
    message: ''
  });
  const [contactSent, setContactSent] = useState(false);

  // --- ESCUTA DE AUTENTICAÇÃO ---
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        setBookingForm((prev) => ({
          ...prev,
          email: prev.email || user.email || '',
          patientName: prev.patientName || user.displayName || ''
        }));
      }
    });
    return () => unsub();
  }, []);

  // --- SINCRONIZAÇÃO EM TEMPO REAL COM FIRESTORE ---
  useEffect(() => {
    const seedIfEmpty = async () => {
      try {
        const treatSnap = await getDocs(collection(db, 'treatments'));
        if (treatSnap.empty) {
          for (const item of INITIAL_TREATMENTS) {
            await setDoc(doc(db, 'treatments', item.id), item);
          }
        }

        const dentSnap = await getDocs(collection(db, 'dentists'));
        if (dentSnap.empty) {
          for (const d of INITIAL_DENTISTS) {
            await setDoc(doc(db, 'dentists', d.id), d);
          }
        }

        const planSnap = await getDocs(collection(db, 'plans'));
        if (planSnap.empty) {
          for (const p of INITIAL_PLANS) {
            await setDoc(doc(db, 'plans', p.id), p);
          }
        }

        await setDoc(doc(db, 'settings', 'clinicInfo'), INITIAL_CLINIC_INFO, { merge: true });
        setDbConnected(true);
      } catch (err) {
        console.warn('Seed inicial aguardando permissão/rede:', err.message);
      }
    };

    seedIfEmpty();

    const unsubTreatments = onSnapshot(
      collection(db, 'treatments'),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setTreatments(list);
        }
        setDbConnected(true);
      },
      () => {}
    );

    const unsubDentists = onSnapshot(
      collection(db, 'dentists'),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setDentists(list);
        }
      },
      () => {}
    );

    const unsubPlans = onSnapshot(
      collection(db, 'plans'),
      (snap) => {
        if (!snap.empty) {
          const orderMap = {
            'plano-basico': 1,
            'plano-premium': 2,
            'plano-familia': 3,
            'plano-empresarial': 4
          };
          const list = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (orderMap[a.id] || 99) - (orderMap[b.id] || 99));
          setPlans(list);
        }
      },
      () => {}
    );

    const unsubClinic = onSnapshot(
      doc(db, 'settings', 'clinicInfo'),
      (snap) => {
        if (snap.exists()) {
          const data = { ...INITIAL_CLINIC_INFO, ...snap.data() };
          setClinicInfo(data);
          setClinicDraft(data);
        }
      },
      () => {}
    );

    const unsubAppts = onSnapshot(
      query(collection(db, 'appointments')),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
        setAppointments(list);
      },
      () => {}
    );

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setPatients(list);
        if (currentUser) {
          const mine = list.find((u) => u.id === currentUser.uid || u.email === currentUser.email);
          const isAdminEmail = (currentUser.email || '').toLowerCase() === 'admin@auraodonto.com.br';
          const resolvedProfile = mine
            ? { ...mine, role: isAdminEmail ? 'admin' : mine.role || 'patient' }
            : {
                id: currentUser.uid,
                name: currentUser.displayName || currentUser.email?.split('@')[0] || 'Paciente',
                email: currentUser.email,
                phone: '',
                role: isAdminEmail ? 'admin' : 'patient',
                planName: 'Sem plano ativo'
              };
          setUserProfile(resolvedProfile);
          setProfileForm({
            name: resolvedProfile.name || '',
            phone: resolvedProfile.phone || '',
            birthDate: resolvedProfile.birthDate || '',
            address: resolvedProfile.address || ''
          });
        } else {
          setUserProfile(null);
        }
      },
      () => {}
    );

    const unsubPlanReq = onSnapshot(
      collection(db, 'planRequests'),
      (snap) => {
        setPlanRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {}
    );

    const unsubContacts = onSnapshot(
      collection(db, 'contactMessages'),
      (snap) => {
        setContactMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {}
    );

    return () => {
      unsubTreatments();
      unsubDentists();
      unsubPlans();
      unsubClinic();
      unsubAppts();
      unsubUsers();
      unsubPlanReq();
      unsubContacts();
    };
  }, [currentUser]);

  const isAdmin = userProfile?.role === 'admin' || (currentUser?.email || '').toLowerCase() === 'admin@auraodonto.com.br';

  const navigateTo = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToBookingWithTreatment = (treatmentId) => {
    setBookingForm((prev) => ({ ...prev, treatmentId }));
    setBookingConfirmation(null);
    setBookingError('');
    navigateTo('booking');
  };

  // --- CÁLCULO DE HORÁRIOS DISPONÍVEIS (PREVENÇÃO DE DUPLICIDADE) ---
  const selectedDentistObj = useMemo(
    () => dentists.find((d) => d.id === bookingForm.dentistId) || dentists[0],
    [dentists, bookingForm.dentistId]
  );

  const bookedTimesForSelectedSlot = useMemo(() => {
    return appointments
      .filter(
        (appt) =>
          appt.dentistId === bookingForm.dentistId &&
          appt.date === bookingForm.date &&
          appt.status !== 'Cancelado'
      )
      .map((appt) => appt.time);
  }, [appointments, bookingForm.dentistId, bookingForm.date]);

  const availableSlots = useMemo(() => {
    const baseTimes = selectedDentistObj?.availableTimes || ['09:00', '10:00', '14:00', '16:00'];
    return baseTimes.map((time) => ({
      time,
      isBooked: bookedTimesForSelectedSlot.includes(time)
    }));
  }, [selectedDentistObj, bookedTimesForSelectedSlot]);

  useEffect(() => {
    if (bookingForm.time && bookedTimesForSelectedSlot.includes(bookingForm.time)) {
      setBookingForm((prev) => ({ ...prev, time: '' }));
    }
  }, [bookedTimesForSelectedSlot, bookingForm.time]);

  // --- CONFIRMAR AGENDAMENTO NO FIRESTORE ---
  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setBookingError('');

    if (!bookingForm.patientName.trim() || !bookingForm.phone.trim() || !bookingForm.email.trim()) {
      setBookingError('Por favor, preencha nome completo, telefone e e-mail.');
      return;
    }
    if (!bookingForm.date || !bookingForm.time) {
      setBookingError('Selecione uma data e um horário disponível.');
      return;
    }

    // Verificação dupla contra duplicidade antes de gravar
    const latestSnap = await getDocs(collection(db, 'appointments'));
    const alreadyTaken = latestSnap.docs.some((docItem) => {
      const data = docItem.data();
      return (
        data.dentistId === bookingForm.dentistId &&
        data.date === bookingForm.date &&
        data.time === bookingForm.time &&
        data.status !== 'Cancelado'
      );
    });

    if (alreadyTaken) {
      setBookingError('Este horário acabou de ser reservado por outro paciente. Escolha outro horário disponível.');
      return;
    }

    setBookingSubmitting(true);
    try {
      const treatmentObj = treatments.find((t) => t.id === bookingForm.treatmentId) || treatments[0];
      const dentistObj = dentists.find((d) => d.id === bookingForm.dentistId) || dentists[0];
      const protocol = `AURA-${Math.floor(100000 + Math.random() * 900000)}`;

      const payload = {
        protocol,
        patientName: bookingForm.patientName.trim(),
        phone: bookingForm.phone.trim(),
        email: bookingForm.email.trim().toLowerCase(),
        userId: currentUser?.uid || null,
        treatmentId: treatmentObj?.id || '',
        treatmentName: treatmentObj?.name || 'Avaliação Odontológica',
        dentistId: dentistObj?.id || '',
        dentistName: dentistObj?.name || 'Equipe Clínica',
        date: bookingForm.date,
        time: bookingForm.time,
        notes: bookingForm.notes.trim(),
        status: 'Confirmado',
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'appointments'), payload);

      // Registra/atualiza cadastro básico do paciente se não existir
      const userDocId = currentUser?.uid || `lead-${bookingForm.email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      await setDoc(
        doc(db, 'users', userDocId),
        {
          name: payload.patientName,
          email: payload.email,
          phone: payload.phone,
          role: isAdmin ? 'admin' : 'patient',
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );

      setBookingConfirmation({ id: docRef.id, ...payload });
      setBookingForm((prev) => ({ ...prev, time: '', notes: '' }));
    } catch (err) {
      setBookingError(`Não foi possível concluir o agendamento: ${err.message}`);
    } finally {
      setBookingSubmitting(false);
    }
  };

  // --- AUTENTICAÇÃO (PACIENTE E ADMINISTRADOR) ---
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, authEmail.trim(), authPassword);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, authEmail.trim(), authPassword);
        const normalizedEmail = authEmail.trim().toLowerCase();
        await setDoc(doc(db, 'users', cred.user.uid), {
          name: authName.trim() || normalizedEmail.split('@')[0],
          email: normalizedEmail,
          phone: authPhone.trim(),
          role: normalizedEmail === 'admin@auraodonto.com.br' ? 'admin' : 'patient',
          planName: 'Sem plano ativo',
          createdAt: serverTimestamp()
        });
      }
      setAuthModalOpen(false);
      setAuthEmail('');
      setAuthPassword('');
      setAuthName('');
      setAuthPhone('');
    } catch (err) {
      setAuthError('Falha na autenticação. Verifique o e-mail e a senha (mínimo 6 caracteres).');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    if (activePage === 'admin') setActivePage('home');
  };

  // --- ÁREA DO PACIENTE ---
  const myAppointments = useMemo(() => {
    if (!currentUser) return [];
    const emailLower = (currentUser.email || '').toLowerCase();
    return appointments.filter(
      (a) => a.userId === currentUser.uid || (a.email || '').toLowerCase() === emailLower
    );
  }, [appointments, currentUser]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    await setDoc(
      doc(db, 'users', currentUser.uid),
      {
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
        birthDate: profileForm.birthDate,
        address: profileForm.address.trim(),
        email: currentUser.email,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
    setProfileSavedMsg('Dados cadastrais atualizados com sucesso.');
    setTimeout(() => setProfileSavedMsg(''), 3500);
  };

  const handleRequestCancelAppt = async (apptId) => {
    await updateDoc(doc(db, 'appointments', apptId), {
      status: 'Cancelamento Solicitado',
      updatedAt: serverTimestamp()
    });
  };

  const handleSaveReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleDate || !rescheduleTime) return;
    const conflict = appointments.some(
      (a) =>
        a.id !== rescheduleTarget.id &&
        a.dentistId === rescheduleTarget.dentistId &&
        a.date === rescheduleDate &&
        a.time === rescheduleTime &&
        a.status !== 'Cancelado'
    );
    if (conflict) {
      alert('Este horário já está ocupado para este profissional na data escolhida.');
      return;
    }
    await updateDoc(doc(db, 'appointments', rescheduleTarget.id), {
      date: rescheduleDate,
      time: rescheduleTime,
      status: 'Alteração Solicitada',
      updatedAt: serverTimestamp()
    });
    setRescheduleTarget(null);
  };

  // --- CONTRATAÇÃO DE PLANOS ---
  const openPlanCheckout = (plan) => {
    setSelectedPlanForCheckout(plan);
    setCheckoutSuccess(null);
    setCheckoutData({
      fullName: userProfile?.name || '',
      email: currentUser?.email || '',
      phone: userProfile?.phone || '',
      companyName: '',
      beneficiariesCount: plan.id === 'plano-familia' ? '4' : plan.isCustomQuote ? '15' : '1',
      paymentMethod: plan.isCustomQuote ? 'quote' : 'pix',
      cardLast4: '',
      notes: ''
    });
  };

  const handleConfirmPlanRequest = async (e) => {
    e.preventDefault();
    if (!selectedPlanForCheckout) return;

    const reqPayload = {
      planId: selectedPlanForCheckout.id,
      planName: selectedPlanForCheckout.name,
      priceText: selectedPlanForCheckout.priceText,
      isCustomQuote: !!selectedPlanForCheckout.isCustomQuote,
      paymentMethod: selectedPlanForCheckout.isCustomQuote ? 'quote' : checkoutData.paymentMethod,
      fullName: checkoutData.fullName.trim(),
      email: checkoutData.email.trim().toLowerCase(),
      phone: checkoutData.phone.trim(),
      companyName: checkoutData.companyName.trim(),
      beneficiariesCount: checkoutData.beneficiariesCount,
      notes: checkoutData.notes.trim(),
      status: selectedPlanForCheckout.isCustomQuote ? 'Orçamento Solicitado' : 'Aguardando Confirmação de Pagamento',
      gatewayMode: clinicInfo.paymentGatewayStatus,
      createdAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, 'planRequests'), reqPayload);

    if (currentUser && !selectedPlanForCheckout.isCustomQuote) {
      await setDoc(
        doc(db, 'users', currentUser.uid),
        {
          planName: selectedPlanForCheckout.name,
          planPrice: selectedPlanForCheckout.priceText,
          planStatus: 'Solicitação Registrada',
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
    }

    setCheckoutSuccess({ id: docRef.id, ...reqPayload });
  };

  // --- AÇÕES ADMINISTRATIVAS ---
  const notifyAdmin = (msg) => {
    setAdminStatusMsg(msg);
    setTimeout(() => setAdminStatusMsg(''), 3500);
  };

  const handleAdminUpdateApptStatus = async (id, status) => {
    await updateDoc(doc(db, 'appointments', id), { status, updatedAt: serverTimestamp() });
    notifyAdmin(`Status do agendamento atualizado para "${status}".`);
  };

  const handleAdminDeleteAppt = async (id) => {
    await deleteDoc(doc(db, 'appointments', id));
    notifyAdmin('Agendamento removido.');
  };

  const handleAddSlotToDentist = async (e) => {
    e.preventDefault();
    if (!newSlotTime) return;
    const target = dentists.find((d) => d.id === newSlotDentistId);
    if (!target) return;
    const currentTimes = target.availableTimes || [];
    if (currentTimes.includes(newSlotTime)) {
      notifyAdmin('Esse horário já consta na grade do dentista.');
      return;
    }
    const updatedTimes = [...currentTimes, newSlotTime].sort();
    await updateDoc(doc(db, 'dentists', target.id), { availableTimes: updatedTimes });
    notifyAdmin(`Horário ${newSlotTime} adicionado para ${target.name}.`);
  };

  const handleRemoveSlotFromDentist = async (dentistId, timeToRemove) => {
    const target = dentists.find((d) => d.id === dentistId);
    if (!target) return;
    const updatedTimes = (target.availableTimes || []).filter((t) => t !== timeToRemove);
    await updateDoc(doc(db, 'dentists', target.id), { availableTimes: updatedTimes });
    notifyAdmin(`Horário ${timeToRemove} removido de ${target.name}.`);
  };

  const handleCreateDentist = async (e) => {
    e.preventDefault();
    if (!newDentist.name.trim() || !newDentist.specialty.trim()) return;
    const timesArray = newDentist.timesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .sort();
    await addDoc(collection(db, 'dentists'), {
      name: newDentist.name.trim(),
      cro: newDentist.cro.trim() || 'CRO ativo',
      specialty: newDentist.specialty.trim(),
      bio: newDentist.bio.trim() || 'Especialista integrante do corpo clínico Aura Odonto.',
      availableTimes: timesArray.length ? timesArray : ['09:00', '11:00', '14:00', '16:00']
    });
    setNewDentist({
      name: '',
      cro: '',
      specialty: '',
      bio: '',
      timesText: '09:00, 10:00, 11:00, 14:00, 15:30, 17:00'
    });
    notifyAdmin('Novo dentista cadastrado com sucesso.');
  };

  const handleDeleteDentist = async (id) => {
    await deleteDoc(doc(db, 'dentists', id));
    notifyAdmin('Profissional removido do corpo clínico.');
  };

  const handleStartEditPlan = (plan) => {
    setEditingPlanId(plan.id);
    setPlanDraft({
      ...plan,
      benefitsText: (plan.benefits || []).join('\n'),
      proceduresText: (plan.includedProcedures || []).join('\n')
    });
  };

  const handleSavePlanEdit = async (e) => {
    e.preventDefault();
    if (!planDraft) return;
    await setDoc(doc(db, 'plans', planDraft.id), {
      ...planDraft,
      benefits: planDraft.benefitsText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      includedProcedures: planDraft.proceduresText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
    });
    setEditingPlanId(null);
    setPlanDraft(null);
    notifyAdmin('Plano odontológico atualizado no banco de dados.');
  };

  const handleCreateTreatment = async (e) => {
    e.preventDefault();
    if (!newTreatment.name.trim() || !newTreatment.description.trim()) return;
    await addDoc(collection(db, 'treatments'), {
      ...newTreatment,
      name: newTreatment.name.trim(),
      description: newTreatment.description.trim()
    });
    setNewTreatment({
      name: '',
      category: 'Estética',
      duration: '60 min',
      priceLabel: 'Sob avaliação',
      description: '',
      image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=80'
    });
    notifyAdmin('Novo tratamento adicionado ao catálogo.');
  };

  const handleDeleteTreatment = async (id) => {
    await deleteDoc(doc(db, 'treatments', id));
    notifyAdmin('Tratamento removido do catálogo.');
  };

  const handleSaveClinicInfo = async (e) => {
    e.preventDefault();
    await setDoc(doc(db, 'settings', 'clinicInfo'), clinicDraft, { merge: true });
    notifyAdmin('Informações institucionais da clínica atualizadas.');
  };

  const handleUpdatePlanRequestStatus = async (id, status, email, planName) => {
    await updateDoc(doc(db, 'planRequests', id), { status, updatedAt: serverTimestamp() });
    if (status === 'Ativo' && email) {
      const matchedUser = patients.find((p) => (p.email || '').toLowerCase() === email.toLowerCase());
      if (matchedUser) {
        await updateDoc(doc(db, 'users', matchedUser.id), {
          planName,
          planStatus: 'Ativo'
        });
      }
    }
    notifyAdmin(`Solicitação marcada como "${status}".`);
  };

  // --- CONTATO ---
  const handleSendContact = async (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) return;
    await addDoc(collection(db, 'contactMessages'), {
      ...contactForm,
      createdAt: serverTimestamp()
    });
    setContactSent(true);
    setContactForm({ name: '', email: '', phone: '', subject: 'Agendamento & Informações', message: '' });
  };

  // --- FILTRO DE TRATAMENTOS ---
  const categories = useMemo(() => {
    const set = new Set(treatments.map((t) => t.category || 'Geral'));
    return ['Todos', ...Array.from(set)];
  }, [treatments]);

  const filteredTreatments = useMemo(() => {
    return treatments.filter((t) => {
      const matchCat = selectedCategory === 'Todos' || t.category === selectedCategory;
      const q = treatmentSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [treatments, selectedCategory, treatmentSearch]);

  const floatingWhatsAppHref = buildWhatsAppUrl(
    clinicInfo.whatsappNumber,
    `Olá! Gostaria de falar com um atendente da ${clinicInfo.clinicName}.`
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 selection:bg-sky-100 selection:text-[#0A2540]">
      {/* --- BARRA SUPERIOR INSTITUCIONAL --- */}
      <div className="bg-[#0A2540] text-sky-100 text-xs py-2 px-4 border-b border-sky-900/60">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              {clinicInfo.address}
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              {clinicInfo.hours}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-800">
              <span className={`w-2 h-2 rounded-full ${dbConnected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              {dbConnected ? 'Banco de Dados em Tempo Real' : 'Conectando ao Banco...'}
            </span>
            <a
              href={`tel:${clinicInfo.phone.replace(/\D/g, '')}`}
              className="hover:text-white transition font-medium"
            >
              {clinicInfo.phone}
            </a>
          </div>
        </div>
      </div>

      {/* --- CABEÇALHO PRINCIPAL --- */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <img
              src={BRAND_LOGO_DATA_URI}
              alt={clinicInfo.clinicName}
              className="w-11 h-11 rounded-xl shadow-sm group-hover:scale-105 transition-transform"
            />
            <div>
              <span className="block text-lg sm:text-xl font-bold tracking-tight text-[#0A2540]">
                {clinicInfo.clinicName}
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-wider text-sky-600">
                Saúde & Odontologia de Precisão
              </span>
            </div>
          </button>

          {/* Navegação Desktop */}
          <nav className="hidden lg:flex items-center gap-1">
            {[
              { id: 'home', label: 'Início' },
              { id: 'treatments', label: 'Tratamentos' },
              { id: 'plans', label: 'Planos' },
              { id: 'booking', label: 'Agendar' },
              { id: 'patient', label: 'Área do Paciente' },
              { id: 'contact', label: 'Contato' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  activePage === item.id
                    ? 'bg-sky-50 text-[#0A2540] font-semibold'
                    : 'text-slate-600 hover:text-[#0A2540] hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}

            <button
              onClick={() => navigateTo('admin')}
              className={`ml-1 px-3.5 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-1.5 transition-all ${
                activePage === 'admin'
                  ? 'bg-[#0A2540] text-white'
                  : 'text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-sky-500" />
              Admin
            </button>
          </nav>

          {/* Ações de Conta */}
          <div className="hidden lg:flex items-center gap-2.5">
            {currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigateTo(isAdmin ? 'admin' : 'patient')}
                  className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0A2540] text-xs font-semibold border border-sky-200 transition"
                >
                  {userProfile?.name || currentUser.email}
                </button>
                <button
                  onClick={handleLogout}
                  title="Sair"
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                  setAuthModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#0A2540] hover:bg-sky-900 text-white text-sm font-semibold shadow-sm transition"
              >
                Entrar / Cadastrar
              </button>
            )}
          </div>

          {/* Botão Menu Mobile */}
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2.5 rounded-xl text-[#0A2540] hover:bg-slate-100 transition"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Menu Mobile */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-1.5 shadow-lg">
            {[
              { id: 'home', label: 'Início' },
              { id: 'treatments', label: 'Tratamentos Odontológicos' },
              { id: 'plans', label: 'Planos Odontológicos' },
              { id: 'booking', label: 'Agendar Consulta' },
              { id: 'patient', label: 'Área do Paciente' },
              { id: 'contact', label: 'Contato & Localização' },
              { id: 'admin', label: 'Painel Administrativo' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition ${
                  activePage === item.id
                    ? 'bg-sky-50 text-[#0A2540] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              {currentUser ? (
                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 px-4 rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Sair ({currentUser.email})
                </button>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAuthMode('login');
                    setAuthError('');
                    setAuthModalOpen(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0A2540] text-white text-sm font-semibold"
                >
                  Entrar ou Criar Conta
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* --- CONTEÚDO PRINCIPAL --- */}
      <main className="flex-1">
        {/* ==================== 1. PÁGINA INICIAL ==================== */}
        {activePage === 'home' && (
          <div>
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-[#0A2540] via-[#0F355C] to-[#0A2540] text-white">
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#38BDF8_1px,transparent_1px)] [background-size:24px_24px]" />
              <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-semibold tracking-wide">
                    <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                    CLÍNICA ODONTOLÓGICA DE ALTA PRECISÃO
                  </div>

                  <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-bold leading-[1.12] tracking-tight">
                    Sorrisos saudáveis e naturais com tecnologia e cuidado humano.
                  </h1>

                  <p className="text-base sm:text-lg text-sky-100/90 max-w-2xl leading-relaxed">
                    Na {clinicInfo.clinicName}, unimos diagnóstico digital, especialistas dedicados e protocolos
                    confortáveis para transformar a sua saúde bucal e autoestima — do check-up preventivo à reabilitação completa.
                  </p>

                  {/* 4 Botões Principais Solicitados */}
                  <div className="grid sm:grid-cols-2 gap-3.5 pt-2">
                    <button
                      onClick={() => navigateTo('booking')}
                      className="px-5 py-4 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#0A2540] font-bold text-sm sm:text-base shadow-lg shadow-sky-950/40 flex items-center justify-between transition-all active:scale-[0.99]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Calendar className="w-5 h-5" />
                        Agendar consulta
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => navigateTo('treatments')}
                      className="px-5 py-4 rounded-xl bg-white hover:bg-sky-50 text-[#0A2540] font-bold text-sm sm:text-base shadow-md flex items-center justify-between transition-all active:scale-[0.99]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Stethoscope className="w-5 h-5 text-sky-600" />
                        Conhecer os tratamentos
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => navigateTo('plans')}
                      className="px-5 py-4 rounded-xl bg-sky-900/70 hover:bg-sky-800/80 text-white border border-sky-400/30 font-semibold text-sm sm:text-base flex items-center justify-between transition-all active:scale-[0.99]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <ShieldCheck className="w-5 h-5 text-sky-400" />
                        Consultar planos odontológicos
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <a
                      href={buildWhatsAppUrl(
                        clinicInfo.whatsappNumber,
                        `Olá! Gostaria de falar com um atendente da ${clinicInfo.clinicName}.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm sm:text-base shadow-md flex items-center justify-between transition-all active:scale-[0.99]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <MessageCircle className="w-5 h-5" />
                        Falar com um atendente pelo WhatsApp
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </a>
                  </div>

                  <div className="pt-3 flex flex-wrap items-center gap-6 text-xs sm:text-sm text-sky-200/85">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-sky-400" />
                      Agendamento online sem conflito de horário
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-sky-400" />
                      Esterilização rigorosa e ambiente acolhedor
                    </span>
                  </div>
                </div>

                {/* Imagem Profissional da Clínica */}
                <div className="lg:col-span-5">
                  <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-sky-400/20 bg-sky-950">
                    <img
                      src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1100&q=85"
                      alt="Consultório odontológico moderno e sofisticado"
                      className="w-full h-[380px] sm:h-[460px] object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A2540] via-[#0A2540]/80 to-transparent p-6">
                      <p className="text-xs uppercase tracking-wider text-sky-300 font-semibold">
                        Padrão Hospitalar & Estética Avançada
                      </p>
                      <p className="text-sm text-white font-medium mt-1">
                        Atendimento individualizado com foco em diagnóstico preciso e previsibilidade clínica.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Pilares / Diferenciais */}
            <section className="py-16 bg-sky-50/60 border-b border-slate-200/70">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid md:grid-cols-3 gap-6">
                  {[
                    {
                      icon: Award,
                      title: 'Especialistas Dedicados',
                      text: 'Equipe multidisciplinar em estética dental, implantes, ortodontia, endodontia e prevenção.'
                    },
                    {
                      icon: Sparkles,
                      title: 'Tecnologia & Conforto',
                      text: 'Protocolos modernos, anestesia confortável e planejamento transparente antes de iniciar qualquer etapa.'
                    },
                    {
                      icon: Calendar,
                      title: 'Agendamento Inteligente',
                      text: 'Escolha o especialista, data e horário disponível com confirmação imediata e gestão simples pela Área do Paciente.'
                    }
                  ].map((feat, idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition"
                    >
                      <div className="w-11 h-11 rounded-xl bg-sky-100 text-[#0A2540] flex items-center justify-center mb-4">
                        <feat.icon className="w-5 h-5 text-sky-600" />
                      </div>
                      <h3 className="text-lg font-bold text-[#0A2540]">{feat.title}</h3>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">{feat.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Prévia de Tratamentos */}
            <section className="py-16 lg:py-20">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                      Especialidades Odontológicas
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-bold text-[#0A2540] mt-1">
                      Tratamentos completos para o seu sorriso
                    </h2>
                  </div>
                  <button
                    onClick={() => navigateTo('treatments')}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A2540] hover:text-sky-600 transition"
                  >
                    Ver todos os {treatments.length} tratamentos
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {treatments.slice(0, 6).map((t) => (
                    <div
                      key={t.id}
                      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
                    >
                      <div className="h-48 overflow-hidden bg-slate-100">
                        <img
                          src={t.image}
                          alt={t.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-sky-700 mb-1.5">
                            <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200/70">
                              {t.category}
                            </span>
                            <span className="text-slate-500">{t.duration}</span>
                          </div>
                          <h3 className="text-lg font-bold text-[#0A2540]">{t.name}</h3>
                          <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">{t.description}</p>
                        </div>
                        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-xs font-bold text-[#0A2540]">{t.priceLabel}</span>
                          <button
                            onClick={() => goToBookingWithTreatment(t.id)}
                            className="px-3.5 py-2 rounded-lg bg-[#0A2540] hover:bg-sky-800 text-white text-xs font-semibold transition"
                          >
                            Agendar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Corpo Clínico */}
            <section className="py-16 bg-slate-50 border-t border-slate-200/70">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl mb-10">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                    Corpo Clínico
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#0A2540] mt-1">
                    Profissionais especializados ao seu lado
                  </h2>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                  {dentists.map((d) => (
                    <div key={d.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-sky-50 text-sky-800">
                          {d.cro}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#0A2540]">{d.name}</h3>
                      <p className="text-xs font-semibold text-sky-600 mt-0.5">{d.specialty}</p>
                      <p className="text-sm text-slate-600 mt-3 leading-relaxed">{d.bio}</p>
                      <button
                        onClick={() => {
                          setBookingForm((prev) => ({ ...prev, dentistId: d.id }));
                          navigateTo('booking');
                        }}
                        className="mt-5 w-full py-2.5 px-4 rounded-xl border border-[#0A2540] text-[#0A2540] hover:bg-[#0A2540] hover:text-white text-xs font-semibold transition"
                      >
                        Agendar com {d.name.split(' ').slice(0, 2).join(' ')}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ==================== 2. SERVIÇOS ODONTOLÓGICOS ==================== */}
        {activePage === 'treatments' && (
          <section className="py-12 lg:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                    Catálogo Clínico
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-bold text-[#0A2540] mt-1">
                    Tratamentos Odontológicos
                  </h1>
                  <p className="text-slate-600 mt-2 max-w-2xl">
                    Conheça os procedimentos disponíveis na clínica e agende diretamente o atendimento ideal para você.
                  </p>
                </div>

                <div className="relative w-full lg:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={treatmentSearch}
                    onChange={(e) => setTreatmentSearch(e.target.value)}
                    placeholder="Buscar tratamento..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
              </div>

              {/* Categorias */}
              <div className="flex flex-wrap gap-2 mb-8">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition ${
                      selectedCategory === cat
                        ? 'bg-[#0A2540] text-white'
                        : 'bg-sky-50 text-[#0A2540] hover:bg-sky-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Grid de Tratamentos */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTreatments.map((t) => (
                  <div
                    key={t.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition flex flex-col"
                  >
                    <div className="h-52 bg-slate-100 overflow-hidden">
                      <img src={t.image} alt={t.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-2">
                          <span className="font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200/70">
                            {t.category}
                          </span>
                          <span className="text-slate-500 inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {t.duration}
                          </span>
                        </div>
                        <h2 className="text-xl font-bold text-[#0A2540]">{t.name}</h2>
                        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{t.description}</p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <span className="text-sm font-bold text-[#0A2540]">{t.priceLabel}</span>
                        <button
                          onClick={() => goToBookingWithTreatment(t.id)}
                          className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-[#0A2540] font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition"
                        >
                          <Calendar className="w-4 h-4" />
                          Agendar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ==================== 3. AGENDAMENTO DE CONSULTAS ==================== */}
        {activePage === 'booking' && (
          <section className="py-12 lg:py-16 bg-sky-50/40">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-8">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                  Agendamento Online
                </span>
                <h1 className="text-3xl sm:text-4xl font-bold text-[#0A2540] mt-1">
                  Agendar Consulta Odontológica
                </h1>
                <p className="text-slate-600 mt-2">
                  Selecione o tratamento, o dentista, a data e um horário disponível. Horários já ocupados são bloqueados automaticamente.
                </p>
              </div>

              {bookingConfirmation ? (
                <div className="bg-white rounded-2xl border border-emerald-200 p-6 sm:p-8 shadow-md space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                        Agendamento Confirmado • Protocolo {bookingConfirmation.protocol}
                      </span>
                      <h2 className="text-2xl font-bold text-[#0A2540] mt-1">
                        Sua consulta foi registrada com sucesso!
                      </h2>
                      <p className="text-sm text-slate-600 mt-1">
                        Enviamos o registro para o banco de dados da clínica. Confira os detalhes abaixo:
                      </p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 bg-sky-50/70 rounded-xl p-5 border border-sky-100 text-sm">
                    <div>
                      <span className="text-slate-500 block text-xs">Paciente</span>
                      <strong className="text-[#0A2540]">{bookingConfirmation.patientName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-xs">Tratamento</span>
                      <strong className="text-[#0A2540]">{bookingConfirmation.treatmentName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-xs">Dentista</span>
                      <strong className="text-[#0A2540]">{bookingConfirmation.dentistName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-xs">Data e Horário</span>
                      <strong className="text-[#0A2540]">
                        {bookingConfirmation.date} às {bookingConfirmation.time}
                      </strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={buildWhatsAppUrl(
                        clinicInfo.whatsappNumber,
                        `Olá! Confirmei meu agendamento (${bookingConfirmation.protocol}) na ${clinicInfo.clinicName}: ${bookingConfirmation.treatmentName} com ${bookingConfirmation.dentistName} em ${bookingConfirmation.date} às ${bookingConfirmation.time}. Paciente: ${bookingConfirmation.patientName}.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Enviar comprovante no WhatsApp
                    </a>
                    <button
                      onClick={() => navigateTo('patient')}
                      className="px-5 py-3 rounded-xl bg-[#0A2540] hover:bg-sky-900 text-white font-semibold text-sm transition"
                    >
                      Ver na Área do Paciente
                    </button>
                    <button
                      onClick={() => setBookingConfirmation(null)}
                      className="px-5 py-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm transition"
                    >
                      Novo agendamento
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleConfirmBooking}
                  className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
                >
                  {bookingError && (
                    <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2.5">
                      <AlertCircle className="w-5 h-5 shrink-0" />
                      <span>{bookingError}</span>
                    </div>
                  )}

                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        Nome completo *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="text"
                          required
                          value={bookingForm.patientName}
                          onChange={(e) => setBookingForm({ ...bookingForm, patientName: e.target.value })}
                          placeholder="Seu nome completo"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        Telefone / WhatsApp *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="tel"
                          required
                          value={bookingForm.phone}
                          onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })}
                          placeholder="(11) 99999-9999"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        E-mail *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="email"
                          required
                          value={bookingForm.email}
                          onChange={(e) => setBookingForm({ ...bookingForm, email: e.target.value })}
                          placeholder="voce@exemplo.com"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        Tipo de atendimento *
                      </label>
                      <select
                        value={bookingForm.treatmentId}
                        onChange={(e) => setBookingForm({ ...bookingForm, treatmentId: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-400"
                      >
                        {treatments.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        Dentista *
                      </label>
                      <select
                        value={bookingForm.dentistId}
                        onChange={(e) =>
                          setBookingForm({ ...bookingForm, dentistId: e.target.value, time: '' })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-400"
                      >
                        {dentists.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} — {d.specialty}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        Data disponível *
                      </label>
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={bookingForm.date}
                        onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value, time: '' })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                      />
                    </div>
                  </div>

                  {/* Grade de Horários */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Horários disponíveis para {selectedDentistObj?.name} em {bookingForm.date || 'data selecionada'} *
                      </label>
                      <span className="text-xs text-slate-500">Bloqueio automático de horários ocupados</span>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                      {availableSlots.map((slot) => {
                        const isSelected = bookingForm.time === slot.time;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={slot.isBooked}
                            onClick={() => setBookingForm({ ...bookingForm, time: slot.time })}
                            className={`py-2.5 px-3 rounded-xl text-sm font-semibold border transition flex flex-col items-center justify-center ${
                              slot.isBooked
                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                                : isSelected
                                ? 'bg-[#0A2540] text-white border-[#0A2540] shadow-sm'
                                : 'bg-sky-50/70 hover:bg-sky-100 text-[#0A2540] border-sky-200'
                            }`}
                          >
                            <span>{slot.time}</span>
                            <span className="text-[10px] font-normal">
                              {slot.isBooked ? 'Ocupado' : 'Livre'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Observações clínicas (opcional)
                    </label>
                    <textarea
                      rows={2}
                      value={bookingForm.notes}
                      onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                      placeholder="Ex.: sensibilidade ao frio, retorno ou preferência de atendimento..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-xs text-slate-500">
                      Ao confirmar, seu agendamento será salvo instantaneamente no sistema da clínica.
                    </p>
                    <button
                      type="submit"
                      disabled={bookingSubmitting}
                      className="px-7 py-3.5 rounded-xl bg-[#0A2540] hover:bg-sky-900 disabled:opacity-60 text-white font-bold text-sm sm:text-base shadow-md transition"
                    >
                      {bookingSubmitting ? 'Confirmando...' : 'Confirmar agendamento'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>
        )}

        {/* ==================== 4. PLANOS ODONTOLÓGICOS ==================== */}
        {activePage === 'plans' && (
          <section className="py-12 lg:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-3xl mb-10">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                  Cobertura & Assinaturas
                </span>
                <h1 className="text-3xl sm:text-4xl font-bold text-[#0A2540] mt-1">
                  Planos Odontológicos
                </h1>
                <p className="text-slate-600 mt-2">
                  Compare benefícios, procedimentos incluídos, carência e quantidade de beneficiários.{' '}
                  <span className="font-semibold text-[#0A2540]">
                    Valores exibidos como exemplos ilustrativos até a definição final da clínica (editáveis no painel administrativo).
                  </span>
                </p>
              </div>

              <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
                {plans.map((plan) => {
                  const highlight = plan.id === 'plano-premium';
                  return (
                    <div
                      key={plan.id}
                      className={`rounded-2xl p-6 flex flex-col justify-between transition-all border ${
                        highlight
                          ? 'bg-[#0A2540] text-white border-[#0A2540] shadow-xl ring-2 ring-sky-400'
                          : 'bg-white text-slate-800 border-slate-200 shadow-xs hover:shadow-md'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className={`text-xs font-bold px-3 py-1 rounded-full ${
                              highlight
                                ? 'bg-sky-400/20 text-sky-300 border border-sky-400/30'
                                : 'bg-sky-50 text-sky-800 border border-sky-200'
                            }`}
                          >
                            {plan.badge || 'Plano'}
                          </span>
                        </div>

                        <h2 className={`text-xl font-bold ${highlight ? 'text-white' : 'text-[#0A2540]'}`}>
                          {plan.name}
                        </h2>

                        <div className="mt-3 flex items-baseline gap-1">
                          <span className={`text-3xl font-extrabold ${highlight ? 'text-sky-300' : 'text-[#0A2540]'}`}>
                            {plan.priceText}
                          </span>
                          {plan.period && (
                            <span className={`text-xs ${highlight ? 'text-sky-200' : 'text-slate-500'}`}>
                              {plan.period}
                            </span>
                          )}
                        </div>

                        <p className={`text-xs mt-2 leading-relaxed ${highlight ? 'text-sky-100/85' : 'text-slate-600'}`}>
                          {plan.summary}
                        </p>

                        <div
                          className={`mt-4 p-3 rounded-xl text-xs space-y-1.5 ${
                            highlight ? 'bg-sky-950/80 border border-sky-800' : 'bg-sky-50/80 border border-sky-100'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-semibold">
                            <Users className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                            <span>{plan.beneficiaries}</span>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                            <span>{plan.gracePeriod}</span>
                          </div>
                        </div>

                        <div className="mt-5">
                          <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${highlight ? 'text-sky-300' : 'text-[#0A2540]'}`}>
                            Benefícios
                          </p>
                          <ul className="space-y-1.5 text-xs">
                            {(plan.benefits || []).map((b, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <Check className={`w-4 h-4 shrink-0 mt-0.5 ${highlight ? 'text-sky-400' : 'text-sky-600'}`} />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-5">
                          <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${highlight ? 'text-sky-300' : 'text-[#0A2540]'}`}>
                            Procedimentos incluídos
                          </p>
                          <ul className="space-y-1.5 text-xs">
                            {(plan.includedProcedures || []).map((proc, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${highlight ? 'bg-sky-400' : 'bg-[#0A2540]'}`} />
                                <span>{proc}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <button
                        onClick={() => openPlanCheckout(plan)}
                        className={`mt-7 w-full py-3 px-4 rounded-xl font-bold text-sm transition ${
                          highlight
                            ? 'bg-sky-400 hover:bg-sky-300 text-[#0A2540]'
                            : 'bg-[#0A2540] hover:bg-sky-900 text-white'
                        }`}
                      >
                        {plan.isCustomQuote ? 'Solicitar orçamento' : 'Contratar plano'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ==================== 5. ÁREA DO PACIENTE ==================== */}
        {activePage === 'patient' && (
          <section className="py-12 lg:py-16 bg-sky-50/40">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-8">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                  Portal do Paciente
                </span>
                <h1 className="text-3xl sm:text-4xl font-bold text-[#0A2540] mt-1">
                  Área do Paciente
                </h1>
                <p className="text-slate-600 mt-1">
                  Consulte seus agendamentos, próximos atendimentos, plano odontológico e atualize seus dados.
                </p>
              </div>

              {!currentUser ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-lg mx-auto shadow-xs space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-sky-100 text-[#0A2540] flex items-center justify-center mx-auto">
                    <User className="w-7 h-7 text-sky-600" />
                  </div>
                  <h2 className="text-xl font-bold text-[#0A2540]">Acesse sua conta de paciente</h2>
                  <p className="text-sm text-slate-600">
                    Entre com seu e-mail e senha para acompanhar suas consultas, solicitar alteração ou cancelamento e gerenciar seu cadastro.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <button
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError('');
                        setAuthModalOpen(true);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#0A2540] text-white text-sm font-semibold hover:bg-sky-900 transition"
                    >
                      Fazer Login
                    </button>
                    <button
                      onClick={() => {
                        setAuthMode('register');
                        setAuthError('');
                        setAuthModalOpen(true);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-sky-100 text-[#0A2540] text-sm font-semibold hover:bg-sky-200 transition"
                    >
                      Criar Conta de Paciente
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid lg:grid-cols-12 gap-6">
                  {/* Coluna Esquerda: Plano + Dados Cadastrais */}
                  <div className="lg:col-span-5 space-y-6">
                    <div className="bg-[#0A2540] text-white rounded-2xl p-6 shadow-sm">
                      <span className="text-xs uppercase tracking-wider text-sky-300 font-semibold">
                        Meu Plano Odontológico
                      </span>
                      <h2 className="text-2xl font-bold mt-1">
                        {userProfile?.planName || 'Sem plano ativo'}
                      </h2>
                      <p className="text-xs text-sky-200 mt-1">
                        Status: {userProfile?.planStatus || 'Disponível para contratação'}
                        {userProfile?.planPrice ? ` • ${userProfile.planPrice}` : ''}
                      </p>
                      <button
                        onClick={() => navigateTo('plans')}
                        className="mt-4 px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#0A2540] text-xs font-bold transition"
                      >
                        Consultar / Alterar Plano
                      </button>
                    </div>

                    <form
                      onSubmit={handleSaveProfile}
                      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
                    >
                      <h3 className="text-lg font-bold text-[#0A2540]">Dados Cadastrais</h3>
                      {profileSavedMsg && (
                        <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold">
                          {profileSavedMsg}
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Nome completo</label>
                        <input
                          type="text"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Telefone</label>
                        <input
                          type="tel"
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Data de nascimento</label>
                        <input
                          type="date"
                          value={profileForm.birthDate}
                          onChange={(e) => setProfileForm({ ...profileForm, birthDate: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Endereço</label>
                        <input
                          type="text"
                          value={profileForm.address}
                          onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-[#0A2540] hover:bg-sky-900 text-white text-sm font-semibold transition"
                      >
                        Salvar alterações
                      </button>
                    </form>
                  </div>

                  {/* Coluna Direita: Próximos Atendimentos e Histórico */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <h3 className="text-lg font-bold text-[#0A2540]">
                          Meus Agendamentos ({myAppointments.length})
                        </h3>
                        <button
                          onClick={() => navigateTo('booking')}
                          className="px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-[#0A2540] text-xs font-bold transition"
                        >
                          + Nova consulta
                        </button>
                      </div>

                      {myAppointments.length === 0 ? (
                        <p className="text-sm text-slate-500 py-6 text-center">
                          Nenhum agendamento encontrado para <strong>{currentUser.email}</strong>.
                        </p>
                      ) : (
                        <div className="space-y-3.5">
                          {myAppointments.map((appt) => (
                            <div
                              key={appt.id}
                              className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-bold text-sky-700">{appt.protocol || 'CONSULTA'}</span>
                                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-100 text-[#0A2540]">
                                    {appt.status}
                                  </span>
                                </div>
                                <h4 className="font-bold text-[#0A2540] mt-1">{appt.treatmentName}</h4>
                                <p className="text-xs text-slate-600 mt-0.5">
                                  {appt.dentistName} • <strong>{appt.date}</strong> às <strong>{appt.time}</strong>
                                </p>
                              </div>

                              {appt.status !== 'Cancelado' && (
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    onClick={() => {
                                      setRescheduleTarget(appt);
                                      setRescheduleDate(appt.date);
                                      setRescheduleTime(appt.time);
                                    }}
                                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                                  >
                                    Alterar
                                  </button>
                                  <button
                                    onClick={() => handleRequestCancelAppt(appt.id)}
                                    className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition"
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ==================== 6. ÁREA ADMINISTRATIVA ==================== */}
        {activePage === 'admin' && (
          <section className="py-12 lg:py-16 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {!currentUser || !isAdmin ? (
                <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#0A2540] text-sky-400 flex items-center justify-center mx-auto">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h1 className="text-2xl font-bold text-[#0A2540]">Painel Administrativo</h1>
                  <p className="text-sm text-slate-600">
                    Área restrita à gestão da clínica. Faça login com a conta administradora autorizada.
                  </p>
                  <button
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError('');
                      setAuthModalOpen(true);
                    }}
                    className="w-full py-3 rounded-xl bg-[#0A2540] hover:bg-sky-900 text-white font-bold text-sm transition"
                  >
                    Entrar como Administrador
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                        Gestão da Clínica
                      </span>
                      <h1 className="text-2xl sm:text-3xl font-bold text-[#0A2540]">
                        Painel Administrativo — {clinicInfo.clinicName}
                      </h1>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="px-4 py-2 rounded-xl bg-sky-50 border border-sky-100">
                        <span className="block text-lg font-extrabold text-[#0A2540]">{appointments.length}</span>
                        <span className="text-[11px] text-slate-600">Agendamentos</span>
                      </div>
                      <div className="px-4 py-2 rounded-xl bg-sky-50 border border-sky-100">
                        <span className="block text-lg font-extrabold text-[#0A2540]">{patients.length}</span>
                        <span className="text-[11px] text-slate-600">Pacientes</span>
                      </div>
                      <div className="px-4 py-2 rounded-xl bg-sky-50 border border-sky-100">
                        <span className="block text-lg font-extrabold text-[#0A2540]">{planRequests.length}</span>
                        <span className="text-[11px] text-slate-600">Planos</span>
                      </div>
                    </div>
                  </div>

                  {adminStatusMsg && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
                      {adminStatusMsg}
                    </div>
                  )}

                  {/* Abas Administrativas */}
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'appointments', label: 'Agendamentos' },
                      { id: 'patients', label: 'Pacientes' },
                      { id: 'schedule', label: 'Horários & Dentistas' },
                      { id: 'plans', label: 'Planos & Preços' },
                      { id: 'treatments', label: 'Tratamentos' },
                      { id: 'requests', label: 'Solicitações de Planos' },
                      { id: 'settings', label: 'Informações do Site' }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setAdminTab(tab.id)}
                        className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
                          adminTab === tab.id
                            ? 'bg-[#0A2540] text-white shadow-xs'
                            : 'bg-white text-slate-700 hover:bg-sky-50 border border-slate-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* TAB: AGENDAMENTOS */}
                  {adminTab === 'appointments' && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs overflow-x-auto">
                      <h2 className="text-lg font-bold text-[#0A2540] mb-4">Gerenciar Agendamentos</h2>
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="py-3 pr-4">Data / Hora</th>
                            <th className="py-3 pr-4">Paciente</th>
                            <th className="py-3 pr-4">Tratamento</th>
                            <th className="py-3 pr-4">Dentista</th>
                            <th className="py-3 pr-4">Status</th>
                            <th className="py-3 text-right">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {appointments.map((a) => (
                            <tr key={a.id}>
                              <td className="py-3 pr-4 whitespace-nowrap font-semibold text-[#0A2540]">
                                {a.date} • {a.time}
                              </td>
                              <td className="py-3 pr-4">
                                <div className="font-semibold text-slate-800">{a.patientName}</div>
                                <div className="text-xs text-slate-500">{a.phone} • {a.email}</div>
                              </td>
                              <td className="py-3 pr-4">{a.treatmentName}</td>
                              <td className="py-3 pr-4">{a.dentistName}</td>
                              <td className="py-3 pr-4">
                                <select
                                  value={a.status}
                                  onChange={(e) => handleAdminUpdateApptStatus(a.id, e.target.value)}
                                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-medium"
                                >
                                  <option value="Confirmado">Confirmado</option>
                                  <option value="Concluído">Concluído</option>
                                  <option value="Alteração Solicitada">Alteração Solicitada</option>
                                  <option value="Cancelamento Solicitado">Cancelamento Solicitado</option>
                                  <option value="Cancelado">Cancelado</option>
                                </select>
                              </td>
                              <td className="py-3 text-right">
                                <button
                                  onClick={() => handleAdminDeleteAppt(a.id)}
                                  title="Excluir agendamento"
                                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* TAB: PACIENTES */}
                  {adminTab === 'patients' && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs overflow-x-auto">
                      <h2 className="text-lg font-bold text-[#0A2540] mb-4">Pacientes Cadastrados</h2>
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="py-3 pr-4">Nome</th>
                            <th className="py-3 pr-4">E-mail</th>
                            <th className="py-3 pr-4">Telefone</th>
                            <th className="py-3 pr-4">Plano</th>
                            <th className="py-3">Perfil</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {patients.map((p) => (
                            <tr key={p.id}>
                              <td className="py-3 pr-4 font-semibold text-[#0A2540]">{p.name || '—'}</td>
                              <td className="py-3 pr-4">{p.email || '—'}</td>
                              <td className="py-3 pr-4">{p.phone || '—'}</td>
                              <td className="py-3 pr-4">{p.planName || 'Sem plano ativo'}</td>
                              <td className="py-3">
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-800">
                                  {p.role || 'patient'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* TAB: HORÁRIOS & DENTISTAS */}
                  {adminTab === 'schedule' && (
                    <div className="grid lg:grid-cols-12 gap-6">
                      <div className="lg:col-span-5 space-y-6">
                        <form
                          onSubmit={handleAddSlotToDentist}
                          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
                        >
                          <h2 className="text-lg font-bold text-[#0A2540]">Adicionar Horário Disponível</h2>
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Dentista</label>
                            <select
                              value={newSlotDentistId}
                              onChange={(e) => setNewSlotDentistId(e.target.value)}
                              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                            >
                              {dentists.map((d) => (
                                <option key={d.id} value={d.id}>
                                  {d.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Novo horário</label>
                            <input
                              type="time"
                              value={newSlotTime}
                              onChange={(e) => setNewSlotTime(e.target.value)}
                              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                            />
                          </div>
                          <button
                            type="submit"
                            className="w-full py-2.5 rounded-xl bg-[#0A2540] hover:bg-sky-900 text-white text-sm font-semibold"
                          >
                            Adicionar Horário
                          </button>
                        </form>

                        <form
                          onSubmit={handleCreateDentist}
                          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3.5"
                        >
                          <h2 className="text-lg font-bold text-[#0A2540]">Cadastrar Novo Dentista</h2>
                          <input
                            type="text"
                            required
                            placeholder="Nome completo (ex.: Dr. Rafael Costa)"
                            value={newDentist.name}
                            onChange={(e) => setNewDentist({ ...newDentist, name: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                          <input
                            type="text"
                            placeholder="CRO (ex.: CRO-SP 112233)"
                            value={newDentist.cro}
                            onChange={(e) => setNewDentist({ ...newDentist, cro: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Especialidade"
                            value={newDentist.specialty}
                            onChange={(e) => setNewDentist({ ...newDentist, specialty: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                          <input
                            type="text"
                            placeholder="Horários separados por vírgula (09:00, 10:00, 14:00)"
                            value={newDentist.timesText}
                            onChange={(e) => setNewDentist({ ...newDentist, timesText: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                          <textarea
                            rows={2}
                            placeholder="Breve biografia profissional"
                            value={newDentist.bio}
                            onChange={(e) => setNewDentist({ ...newDentist, bio: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                          <button
                            type="submit"
                            className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-[#0A2540] text-sm font-bold"
                          >
                            Cadastrar Dentista
                          </button>
                        </form>
                      </div>

                      <div className="lg:col-span-7 space-y-4">
                        {dentists.map((d) => (
                          <div key={d.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <h3 className="text-lg font-bold text-[#0A2540]">{d.name}</h3>
                                <p className="text-xs text-sky-700 font-semibold">
                                  {d.specialty} • {d.cro}
                                </p>
                              </div>
                              <button
                                onClick={() => handleDeleteDentist(d.id)}
                                className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                                title="Remover dentista"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                              {(d.availableTimes || []).map((t) => (
                                <span
                                  key={t}
                                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-50 text-[#0A2540] text-xs font-semibold border border-sky-200"
                                >
                                  {t}
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveSlotFromDentist(d.id, t)}
                                    className="text-rose-600 hover:text-rose-800"
                                    title="Remover horário"
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB: PLANOS & PREÇOS */}
                  {adminTab === 'plans' && (
                    <div className="space-y-6">
                      {editingPlanId && planDraft ? (
                        <form
                          onSubmit={handleSavePlanEdit}
                          className="bg-white rounded-2xl border border-sky-300 p-6 shadow-sm space-y-4"
                        >
                          <h2 className="text-lg font-bold text-[#0A2540]">Editando: {planDraft.name}</h2>
                          <div className="grid sm:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">Nome do Plano</label>
                              <input
                                type="text"
                                value={planDraft.name}
                                onChange={(e) => setPlanDraft({ ...planDraft, name: e.target.value })}
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">Preço exibido</label>
                              <input
                                type="text"
                                value={planDraft.priceText}
                                onChange={(e) => setPlanDraft({ ...planDraft, priceText: e.target.value })}
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">Beneficiários</label>
                              <input
                                type="text"
                                value={planDraft.beneficiaries}
                                onChange={(e) => setPlanDraft({ ...planDraft, beneficiaries: e.target.value })}
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Carência</label>
                            <input
                              type="text"
                              value={planDraft.gracePeriod}
                              onChange={(e) => setPlanDraft({ ...planDraft, gracePeriod: e.target.value })}
                              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                            />
                          </div>
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Benefícios (1 por linha)
                              </label>
                              <textarea
                                rows={4}
                                value={planDraft.benefitsText}
                                onChange={(e) => setPlanDraft({ ...planDraft, benefitsText: e.target.value })}
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Procedimentos incluídos (1 por linha)
                              </label>
                              <textarea
                                rows={4}
                                value={planDraft.proceduresText}
                                onChange={(e) => setPlanDraft({ ...planDraft, proceduresText: e.target.value })}
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                              />
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <button
                              type="submit"
                              className="px-5 py-2.5 rounded-xl bg-[#0A2540] text-white text-sm font-semibold"
                            >
                              Salvar Plano
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPlanId(null);
                                setPlanDraft(null);
                              }}
                              className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      ) : null}

                      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {plans.map((p) => (
                          <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
                            <div>
                              <h3 className="font-bold text-[#0A2540] text-lg">{p.name}</h3>
                              <p className="text-2xl font-extrabold text-sky-700 mt-1">{p.priceText}</p>
                              <p className="text-xs text-slate-500 mt-1">{p.beneficiaries}</p>
                            </div>
                            <button
                              onClick={() => handleStartEditPlan(p)}
                              className="mt-4 w-full py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0A2540] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Editar Plano / Preço
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB: TRATAMENTOS */}
                  {adminTab === 'treatments' && (
                    <div className="grid lg:grid-cols-12 gap-6">
                      <form
                        onSubmit={handleCreateTreatment}
                        className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3.5"
                      >
                        <h2 className="text-lg font-bold text-[#0A2540]">Adicionar Novo Tratamento</h2>
                        <input
                          type="text"
                          required
                          placeholder="Nome do tratamento"
                          value={newTreatment.name}
                          onChange={(e) => setNewTreatment({ ...newTreatment, name: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Categoria"
                            value={newTreatment.category}
                            onChange={(e) => setNewTreatment({ ...newTreatment, category: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                          <input
                            type="text"
                            placeholder="Duração (ex.: 45 min)"
                            value={newTreatment.duration}
                            onChange={(e) => setNewTreatment({ ...newTreatment, duration: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                        </div>
                        <input
                          type="text"
                          placeholder="Referência de valor"
                          value={newTreatment.priceLabel}
                          onChange={(e) => setNewTreatment({ ...newTreatment, priceLabel: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                        <input
                          type="url"
                          placeholder="URL da imagem"
                          value={newTreatment.image}
                          onChange={(e) => setNewTreatment({ ...newTreatment, image: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                        <textarea
                          rows={3}
                          required
                          placeholder="Descrição do tratamento"
                          value={newTreatment.description}
                          onChange={(e) => setNewTreatment({ ...newTreatment, description: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                        <button
                          type="submit"
                          className="w-full py-2.5 rounded-xl bg-[#0A2540] hover:bg-sky-900 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" />
                          Salvar Tratamento
                        </button>
                      </form>

                      <div className="lg:col-span-7 space-y-3">
                        {treatments.map((t) => (
                          <div
                            key={t.id}
                            className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center justify-between gap-4"
                          >
                            <div>
                              <h3 className="font-bold text-[#0A2540]">{t.name}</h3>
                              <p className="text-xs text-slate-500">
                                {t.category} • {t.duration} • {t.priceLabel}
                              </p>
                            </div>
                            <button
                              onClick={() => handleDeleteTreatment(t.id)}
                              className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                              title="Remover tratamento"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB: SOLICITAÇÕES DE PLANOS */}
                  {adminTab === 'requests' && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                      <h2 className="text-lg font-bold text-[#0A2540]">Solicitações de Contratação e Orçamentos</h2>
                      {planRequests.length === 0 ? (
                        <p className="text-sm text-slate-500">Nenhuma solicitação registrada até o momento.</p>
                      ) : (
                        <div className="space-y-3">
                          {planRequests.map((req) => (
                            <div
                              key={req.id}
                              className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div>
                                <div className="font-bold text-[#0A2540]">
                                  {req.planName} ({req.priceText}) • <span className="text-sky-700">{req.status}</span>
                                </div>
                                <div className="text-xs text-slate-600 mt-1">
                                  {req.fullName} • {req.email} • {req.phone}
                                  {req.companyName ? ` • Empresa: ${req.companyName}` : ''}
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleUpdatePlanRequestStatus(req.id, 'Ativo', req.email, req.planName)}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                                >
                                  Aprovar / Ativar
                                </button>
                                <button
                                  onClick={() => handleUpdatePlanRequestStatus(req.id, 'Contatado', req.email, req.planName)}
                                  className="px-3 py-1.5 rounded-lg bg-sky-100 text-[#0A2540] text-xs font-semibold"
                                >
                                  Marcar Contatado
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB: INFORMAÇÕES DO SITE */}
                  {adminTab === 'settings' && (
                    <form
                      onSubmit={handleSaveClinicInfo}
                      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs max-w-3xl space-y-4"
                    >
                      <h2 className="text-lg font-bold text-[#0A2540]">Gerenciar Informações Institucionais</h2>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Nome da Clínica</label>
                          <input
                            type="text"
                            value={clinicDraft.clinicName}
                            onChange={(e) => setClinicDraft({ ...clinicDraft, clinicName: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Telefone</label>
                          <input
                            type="text"
                            value={clinicDraft.phone}
                            onChange={(e) => setClinicDraft({ ...clinicDraft, phone: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">WhatsApp (com DDI + DDD)</label>
                          <input
                            type="text"
                            value={clinicDraft.whatsappNumber}
                            onChange={(e) => setClinicDraft({ ...clinicDraft, whatsappNumber: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">E-mail de contato</label>
                          <input
                            type="email"
                            value={clinicDraft.email}
                            onChange={(e) => setClinicDraft({ ...clinicDraft, email: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Endereço completo</label>
                        <input
                          type="text"
                          value={clinicDraft.address}
                          onChange={(e) => setClinicDraft({ ...clinicDraft, address: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Horários de funcionamento</label>
                        <input
                          type="text"
                          value={clinicDraft.hours}
                          onChange={(e) => setClinicDraft({ ...clinicDraft, hours: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl bg-[#0A2540] hover:bg-sky-900 text-white text-sm font-semibold"
                      >
                        Salvar Informações do Site
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ==================== 7. CONTATO ==================== */}
        {activePage === 'contact' && (
          <section className="py-12 lg:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-10">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                  Atendimento & Localização
                </span>
                <h1 className="text-3xl sm:text-4xl font-bold text-[#0A2540] mt-1">
                  Fale com a {clinicInfo.clinicName}
                </h1>
                <p className="text-slate-600 mt-2">
                  Tire dúvidas sobre tratamentos, planos odontológicos ou fale diretamente com nossa equipe.
                </p>
              </div>

              <div className="grid lg:grid-cols-12 gap-8">
                <div className="lg:col-span-5 space-y-5">
                  <div className="bg-sky-50/80 rounded-2xl p-6 border border-sky-200/70 space-y-4">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                      <div>
                        <h2 className="text-sm font-bold text-[#0A2540]">Endereço</h2>
                        <p className="text-sm text-slate-600 mt-0.5">{clinicInfo.address}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                      <div>
                        <h2 className="text-sm font-bold text-[#0A2540]">Telefone & WhatsApp</h2>
                        <p className="text-sm text-slate-600 mt-0.5">{clinicInfo.phone}</p>
                        <a
                          href={buildWhatsAppUrl(
                            clinicInfo.whatsappNumber,
                            `Olá! Vim pelo site da ${clinicInfo.clinicName} e gostaria de atendimento.`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Abrir conversa no WhatsApp
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Mail className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                      <div>
                        <h2 className="text-sm font-bold text-[#0A2540]">E-mail</h2>
                        <p className="text-sm text-slate-600 mt-0.5">{clinicInfo.email}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                      <div>
                        <h2 className="text-sm font-bold text-[#0A2540]">Horários de funcionamento</h2>
                        <p className="text-sm text-slate-600 mt-0.5">{clinicInfo.hours}</p>
                      </div>
                    </div>
                  </div>

                  {/* Mapa Incorporado */}
                  <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-xs h-64">
                    <iframe
                      title="Mapa de localização da clínica"
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(clinicInfo.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                      className="w-full h-full border-0"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <form
                    onSubmit={handleSendContact}
                    className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4"
                  >
                    <h2 className="text-xl font-bold text-[#0A2540]">Enviar mensagem</h2>

                    {contactSent && (
                      <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
                        Mensagem enviada com sucesso! Nossa equipe retornará em breve.
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Nome completo *</label>
                        <input
                          type="text"
                          required
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">E-mail *</label>
                        <input
                          type="email"
                          required
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Telefone</label>
                        <input
                          type="tel"
                          value={contactForm.phone}
                          onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Assunto</label>
                        <select
                          value={contactForm.subject}
                          onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                        >
                          <option value="Agendamento & Informações">Agendamento & Informações</option>
                          <option value="Planos Odontológicos">Planos Odontológicos</option>
                          <option value="Orçamento & Tratamentos">Orçamento & Tratamentos</option>
                          <option value="Retorno / Pós-operatório">Retorno / Pós-operatório</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Mensagem *</label>
                      <textarea
                        rows={4}
                        required
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        placeholder="Como podemos ajudar você?"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-3 rounded-xl bg-[#0A2540] hover:bg-sky-900 text-white font-bold text-sm transition"
                    >
                      Enviar mensagem
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* --- RODAPÉ --- */}
      <footer className="bg-[#0A2540] text-sky-100 border-t border-sky-900 pt-12 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-4 gap-8 pb-10 border-b border-sky-900/70 text-sm">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-3">
              <img src={BRAND_LOGO_DATA_URI} alt={clinicInfo.clinicName} className="w-10 h-10 rounded-xl" />
              <span className="text-lg font-bold text-white">{clinicInfo.clinicName}</span>
            </div>
            <p className="text-sky-200/80 max-w-md leading-relaxed">{clinicInfo.tagline}</p>
            <p className="text-xs text-sky-300/80">{clinicInfo.croResponsavel}</p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">Navegação</h3>
            <ul className="space-y-1.5 text-sky-100/90">
              <li><button onClick={() => navigateTo('treatments')} className="hover:text-white">Tratamentos</button></li>
              <li><button onClick={() => navigateTo('plans')} className="hover:text-white">Planos Odontológicos</button></li>
              <li><button onClick={() => navigateTo('booking')} className="hover:text-white">Agendar Consulta</button></li>
              <li><button onClick={() => navigateTo('patient')} className="hover:text-white">Área do Paciente</button></li>
              <li><button onClick={() => navigateTo('admin')} className="hover:text-white">Painel Administrativo</button></li>
            </ul>
          </div>

          <div className="space-y-2 text-sky-100/90">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">Contato</h3>
            <p>{clinicInfo.address}</p>
            <p>{clinicInfo.phone}</p>
            <p>{clinicInfo.email}</p>
            <p className="text-xs text-sky-300/80">{clinicInfo.hours}</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-sky-300/75">
          <span>© {new Date().getFullYear()} {clinicInfo.clinicName}. Todos os direitos reservados.</span>
          <span>LGPD • Proteção de Dados e Segurança Clínica</span>
        </div>
      </footer>

      {/* --- BOTÃO FLUTUANTE DO WHATSAPP --- */}
      <a
        href={floatingWhatsAppHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Falar pelo WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-xl flex items-center justify-center transition-transform hover:scale-105"
      >
        <MessageCircle className="w-7 h-7" />
      </a>

      {/* --- MODAL DE LOGIN / CADASTRO --- */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#0A2540]">
                {authMode === 'login' ? 'Entrar na Plataforma' : 'Criar Conta de Paciente'}
              </h2>
              <button
                onClick={() => setAuthModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Nome completo</label>
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Telefone</label>
                    <input
                      type="tel"
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Senha</label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-[#0A2540] hover:bg-sky-900 text-white font-bold text-sm transition"
              >
                {authLoading ? 'Aguarde...' : authMode === 'login' ? 'Entrar' : 'Cadastrar'}
              </button>
            </form>

            <div className="pt-2 border-t border-slate-100 text-center text-xs text-slate-600">
              {authMode === 'login' ? (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError('');
                  }}
                  className="font-semibold text-sky-700 hover:underline"
                >
                  Ainda não tem conta? Cadastre-se como paciente
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                  }}
                  className="font-semibold text-sky-700 hover:underline"
                >
                  Já possui conta? Fazer login
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL DE CONTRATAÇÃO / ORÇAMENTO DE PLANO --- */}
      {selectedPlanForCheckout && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase text-sky-600">
                  {selectedPlanForCheckout.isCustomQuote ? 'Orçamento Corporativo' : 'Contratação de Plano'}
                </span>
                <h2 className="text-xl font-bold text-[#0A2540]">
                  {selectedPlanForCheckout.name} — {selectedPlanForCheckout.priceText}
                </h2>
              </div>
              <button
                onClick={() => setSelectedPlanForCheckout(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {checkoutSuccess ? (
              <div className="space-y-4 py-2">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
                  <p className="font-bold">Solicitação registrada com sucesso!</p>
                  <p className="mt-1 text-xs">
                    Protocolo: <strong>{checkoutSuccess.id}</strong> • Status: {checkoutSuccess.status}
                  </p>
                </div>
                <a
                  href={buildWhatsAppUrl(
                    clinicInfo.whatsappNumber,
                    `Olá! Acabei de registrar uma solicitação para o ${checkoutSuccess.planName} (${checkoutSuccess.priceText}) em nome de ${checkoutSuccess.fullName}.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  Continuar atendimento no WhatsApp
                </a>
              </div>
            ) : (
              <form onSubmit={handleConfirmPlanRequest} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Nome completo *</label>
                  <input
                    type="text"
                    required
                    value={checkoutData.fullName}
                    onChange={(e) => setCheckoutData({ ...checkoutData, fullName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">E-mail *</label>
                    <input
                      type="email"
                      required
                      value={checkoutData.email}
                      onChange={(e) => setCheckoutData({ ...checkoutData, email: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Telefone / WhatsApp *</label>
                    <input
                      type="tel"
                      required
                      value={checkoutData.phone}
                      onChange={(e) => setCheckoutData({ ...checkoutData, phone: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                {selectedPlanForCheckout.isCustomQuote && (
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Nome da empresa *</label>
                      <input
                        type="text"
                        required
                        value={checkoutData.companyName}
                        onChange={(e) => setCheckoutData({ ...checkoutData, companyName: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Nº aproximado de vidas</label>
                      <input
                        type="number"
                        min="5"
                        value={checkoutData.beneficiariesCount}
                        onChange={(e) => setCheckoutData({ ...checkoutData, beneficiariesCount: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  </div>
                )}

                {!selectedPlanForCheckout.isCustomQuote && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Forma de pagamento</label>
                    <select
                      value={checkoutData.paymentMethod}
                      onChange={(e) => setCheckoutData({ ...checkoutData, paymentMethod: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value="pix">PIX Recorrente / Mensal</option>
                      <option value="card">Cartão de Crédito</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Observações</label>
                  <textarea
                    rows={2}
                    value={checkoutData.notes}
                    onChange={(e) => setCheckoutData({ ...checkoutData, notes: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#0A2540] hover:bg-sky-900 text-white font-bold text-sm transition"
                >
                  {selectedPlanForCheckout.isCustomQuote ? 'Enviar Solicitação de Orçamento' : 'Confirmar Solicitação de Plano'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* --- MODAL DE ALTERAÇÃO DE CONSULTA (PACIENTE) --- */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveReschedule}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0A2540]">Solicitar Alteração de Horário</h2>
              <button type="button" onClick={() => setRescheduleTarget(null)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              {rescheduleTarget.treatmentName} com <strong>{rescheduleTarget.dentistName}</strong>
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nova data</label>
              <input
                type="date"
                required
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Novo horário</label>
              <input
                type="time"
                required
                value={rescheduleTime}
                onChange={(e) => setRescheduleTime(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0A2540] text-white text-xs font-semibold"
              >
                Salvar alteração
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
