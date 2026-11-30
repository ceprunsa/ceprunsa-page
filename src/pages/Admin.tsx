import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Lock,
  User,
  Save,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Settings,
  LogOut,
  Eye,
  EyeOff,
  Search,
  Building,
  Phone,
  Mail,
  HelpCircle,
  RefreshCw,
  Folder,
  Grid,
  List,
  Plus,
  X,
  Copy,
  Check,
  FileImage,
  ArrowRight,
  Newspaper,
  Link as LinkIcon,
  Sparkles,
  Trash2,
  Edit3,
  ExternalLink,
  Calendar,
  Loader2,
  Upload,
  GraduationCap,
  AlertTriangle,
} from "lucide-react";
import { useConfig, type PublicImageItem, type ReplacementPreviewData } from "../context/ConfigContext";
import { AdminProcesosTab, type AdminProcesosTabHandle } from "../components/AdminProcesosTab";
import { unsaCarreras } from "../data/unsa_carreras";
import {
  fetchNoticias,
  saveNoticia,
  deleteNoticia,
  uploadNoticiaImage,
  extractMetadataFromUrl,
} from "../lib/noticiasService";
import { supabase } from "../lib/supabase";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { Noticia } from "../types";

// Target image definitions categorized by Page for Admin Quick Reference
export type PageCategory = "home" | "nosotros" | "carreras" | "procesos" | "guias" | "global";

interface ImageItem {
  id: string;
  name: string;
  page: PageCategory;
  pageName: string;
  section: string;
  path: string;
  description: string;
  aspectRatio: string;
  dimensions: string;
}

const SITE_IMAGES: ImageItem[] = [
  // 🌐 GLOBAL / LOGOS
  {
    id: "logo-white",
    name: "Logo CEPRUNSA Blanco",
    page: "global",
    pageName: "Global / Marca",
    section: "Logos Institucionales",
    path: "/images/global/logo-ceprunsa-white.png",
    description: "Logo del encabezado y pie de página en fondo oscuro",
    aspectRatio: "~4.5:1 (Horizontal)",
    dimensions: "450 × 100 px",
  },
  {
    id: "logo-color",
    name: "Logo CEPRUNSA Color",
    page: "global",
    pageName: "Global / Marca",
    section: "Logos Institucionales",
    path: "/images/global/logo-ceprunsa.png",
    description: "Logo institucional a color para fondos claros",
    aspectRatio: "~4.5:1 (Horizontal)",
    dimensions: "450 × 100 px",
  },
  {
    id: "app-conocet",
    name: "Logo App ConóceT",
    page: "global",
    pageName: "Global / Marca",
    section: "Aplicación Móvil ConóceT",
    path: "/images/global/conocet-app-logo.png",
    description: "Icono oficial de la aplicación móvil ConóceT UNSA",
    aspectRatio: "1:1 (Cuadrada)",
    dimensions: "512 × 512 px",
  },

  // 🏠 INICIO (HOME)
  {
    id: "home-flyer-modal",
    name: "Flyer Emergente",
    page: "home",
    pageName: "Inicio",
    section: "Ventana Emergente (Pop-up Flyer)",
    path: "/images/procesos/flyer/ceprunsa-segunda-fase-flyer2.jpg",
    description: "Afiche publicitario emergente que se abre automáticamente al entrar al sitio",
    aspectRatio: "3:4 o 4:5 (Vertical)",
    dimensions: "900 × 1200 px (o 1080 × 1350 px)",
  },
  {
    id: "home-hero",
    name: "Carrusel Slide 1",
    page: "home",
    pageName: "Inicio",
    section: "Carrusel Principal (Hero)",
    path: "/images/home/ceprunsa-estudiantes-demo.jpg",
    description: "Imagen del carrusel principal (Slide 1) en la página de Inicio",
    aspectRatio: "16:9 (Panorámica)",
    dimensions: "1920 × 1080 px",
  },
  {
    id: "home-slide-2",
    name: "Carrusel Slide 2",
    page: "home",
    pageName: "Inicio",
    section: "Carrusel Principal (Hero)",
    path: "/images/home/home_image.jpeg",
    description: "Imagen del carrusel principal (Slide 2) en la página de Inicio",
    aspectRatio: "16:9 (Panorámica)",
    dimensions: "1920 × 1080 px",
  },
  {
    id: "home-slide-3",
    name: "Carrusel Slide 3",
    page: "home",
    pageName: "Inicio",
    section: "Carrusel Principal (Hero)",
    path: "/images/home/ceprunsa_local.jpeg",
    description: "Imagen del carrusel principal (Slide 3) en la página de Inicio",
    aspectRatio: "16:9 (Panorámica)",
    dimensions: "1920 × 1080 px",
  },
  {
    id: "home-slide-4",
    name: "Carrusel Slide 4",
    page: "home",
    pageName: "Inicio",
    section: "Carrusel Principal (Hero)",
    path: "/images/procesos/ceprunsa_ciclo_quintos.png",
    description: "Imagen del carrusel principal (Slide 4) en la página de Inicio",
    aspectRatio: "16:9 (Panorámica)",
    dimensions: "1920 × 1080 px",
  },
  {
    id: "home-ingresa-quintos",
    name: "Tarjeta: ¿Estás en quinto de secundaria?",
    page: "home",
    pageName: "Inicio",
    section: "Ingresa a la UNSA por CEPRUNSA",
    path: "/images/procesos/ceprunsa_ciclo_quintos.png",
    description: "Imagen de la tarjeta '¿Estás en quinto de secundaria?' en la página de Inicio",
    aspectRatio: "4:3 (o 1:1)",
    dimensions: "900 × 700 px",
  },
  {
    id: "home-ingresa-estudiantes",
    name: "Tarjeta: ¿Terminaste el colegio?",
    page: "home",
    pageName: "Inicio",
    section: "Ingresa a la UNSA por CEPRUNSA",
    path: "/images/home/ceprunsa-estudiantes-demo.jpg",
    description: "Imagen de la tarjeta '¿Terminaste el colegio?' en la página de Inicio",
    aspectRatio: "4:3 (o 1:1)",
    dimensions: "900 × 700 px",
  },
  {
    id: "home-testimonio-ana",
    name: "Testimonio 1",
    page: "home",
    pageName: "Inicio",
    section: "Conoce los Testimonios",
    path: "/images/home/student_ana.jpg",
    description: "Fotografía del testimonio 1 en la página de Inicio",
    aspectRatio: "1:1 (Cuadrada)",
    dimensions: "600 × 600 px",
  },
  {
    id: "home-testimonio-carlos",
    name: "Testimonio 2",
    page: "home",
    pageName: "Inicio",
    section: "Conoce los Testimonios",
    path: "/images/home/student_carlos.jpg",
    description: "Fotografía del testimonio 2 en la página de Inicio",
    aspectRatio: "1:1 (Cuadrada)",
    dimensions: "600 × 600 px",
  },
  {
    id: "home-testimonio-maria",
    name: "Testimonio 3",
    page: "home",
    pageName: "Inicio",
    section: "Conoce los Testimonios",
    path: "/images/home/student_maria.jpg",
    description: "Fotografía del testimonio 3 en la página de Inicio",
    aspectRatio: "1:1 (Cuadrada)",
    dimensions: "600 × 600 px",
  },

  // 👥 NOSOTROS
  {
    id: "nosotros-local",
    name: "Portada Principal",
    page: "nosotros",
    pageName: "Nosotros",
    section: "Portada Principal",
    path: "/images/nosotros/ceprunsa-local.jpg",
    description: "Imagen de la portada principal en la página Nosotros",
    aspectRatio: "16:9 (o 21:9)",
    dimensions: "1920 × 800 px",
  },
  {
    id: "nosotros-mision",
    name: "Misión y Visión",
    page: "nosotros",
    pageName: "Nosotros",
    section: "Misión y Visión",
    path: "/images/nosotros/mision-vision.jpg",
    description: "Ilustración de la sección Misión y Visión institucional",
    aspectRatio: "4:3 (o 3:4)",
    dimensions: "800 × 600 px",
  },
  {
    id: "nosotros-iso",
    name: "Certificación ISO 9001",
    page: "nosotros",
    pageName: "Nosotros",
    section: "Calidad ISO 9001",
    path: "/images/nosotros/iso-9001.jpg",
    description: "Sello y distintivo de Sistema de Gestión de Calidad ISO 9001:2015",
    aspectRatio: "4:3 (o 3:4)",
    dimensions: "800 × 600 px",
  },
  {
    id: "nosotros-metodologia",
    name: "Nuestra Metodología",
    page: "nosotros",
    pageName: "Nosotros",
    section: "Nuestra Metodología",
    path: "/images/nosotros/metodologia.jpg",
    description: "Imagen ilustrativa de la metodología de enseñanza y aprendizaje",
    aspectRatio: "4:3 (o 3:4)",
    dimensions: "800 × 600 px",
  },
  {
    id: "auth-maria",
    name: "Autoridad 1",
    page: "nosotros",
    pageName: "Nosotros",
    section: "Directorio y Autoridades",
    path: "/images/nosotros/DRA-MARIA-ELENA-2.jpg",
    description: "Fotografía de la autoridad 1 en la página Nosotros",
    aspectRatio: "1:1 (Cuadrada)",
    dimensions: "600 × 600 px",
  },
  {
    id: "auth-arnaldo",
    name: "Autoridad 2",
    page: "nosotros",
    pageName: "Nosotros",
    section: "Directorio y Autoridades",
    path: "/images/nosotros/DR-ARNALDO.jpg",
    description: "Fotografía de la autoridad 2 en la página Nosotros",
    aspectRatio: "1:1 (Cuadrada)",
    dimensions: "600 × 600 px",
  },
  {
    id: "auth-jose",
    name: "Autoridad 3",
    page: "nosotros",
    pageName: "Nosotros",
    section: "Directorio y Autoridades",
    path: "/images/nosotros/DR-JOSE.jpg",
    description: "Fotografía de la autoridad 3 en la página Nosotros",
    aspectRatio: "1:1 (Cuadrada)",
    dimensions: "600 × 600 px",
  },

  // 🎓 CARRERAS PROFESIONALES
  {
    id: "carreras-conocet-logo",
    name: "Logo App ConóceT (Vocacional)",
    page: "carreras",
    pageName: "Carreras",
    section: "Tarjeta ConóceT (Vocacional)",
    path: "/images/global/conocet-app-logo.png",
    description: "Icono oficial de la app de orientación vocacional en la página de Carreras",
    aspectRatio: "1:1 (Cuadrada)",
    dimensions: "512 × 512 px",
  },

  // 📚 PROCESOS DE ADMISIÓN
  {
    id: "proceso-quintos",
    name: "Afiche: Ciclo Quintos",
    page: "procesos",
    pageName: "Procesos",
    section: "Portadas de Procesos de Admisión",
    path: "/images/procesos/ceprunsa_ciclo_quintos.png",
    description: "Afiche y portada del proceso de admisión Ciclo Quintos",
    aspectRatio: "16:9 (o 2:1)",
    dimensions: "1200 × 600 px",
  },
  {
    id: "proceso-fase1",
    name: "Afiche: CEPRUNSA I Fase",
    page: "procesos",
    pageName: "Procesos",
    section: "Portadas de Procesos de Admisión",
    path: "/images/procesos/ceprunsa_i_fase.jpg",
    description: "Afiche y portada del proceso de admisión CEPRUNSA I Fase",
    aspectRatio: "16:9 (o 2:1)",
    dimensions: "1200 × 600 px",
  },
  {
    id: "proceso-fase2",
    name: "Afiche: CEPRUNSA II Fase",
    page: "procesos",
    pageName: "Procesos",
    section: "Portadas de Procesos de Admisión",
    path: "/images/procesos/ceprunsa_ii_fase.jpg",
    description: "Afiche y portada del proceso de admisión CEPRUNSA II Fase",
    aspectRatio: "16:9 (o 2:1)",
    dimensions: "1200 × 600 px",
  },
  {
    id: "proceso-extraordinario",
    name: "Afiche: Ciclo Extraordinario",
    page: "procesos",
    pageName: "Procesos",
    section: "Portadas de Procesos de Admisión",
    path: "/images/procesos/proceso_extraordinario.jpg",
    description: "Afiche y portada del proceso de admisión Ciclo Extraordinario",
    aspectRatio: "16:9 (o 2:1)",
    dimensions: "1200 × 600 px",
  },
  {
    id: "proceso-estudiantes",
    name: "Tarjeta Lateral Informativa",
    page: "procesos",
    pageName: "Procesos",
    section: "Ilustración Informativa",
    path: "/images/home/ceprunsa-estudiantes-demo.jpg",
    description: "Imagen de la columna lateral informativa en la página de Procesos",
    aspectRatio: "1:1 (Circular)",
    dimensions: "300 × 300 px",
  },

  // 📖 GUÍAS DEL ESTUDIANTE
  {
    id: "header-clases",
    name: "Banner: Acceso a Clases",
    page: "guias",
    pageName: "Guías",
    section: "Encabezados de Sección",
    path: "/images/guias/acceso-clases-header.png",
    description: "Imagen de cabecera de la guía de acceso a clases virtuales",
    aspectRatio: "~2.5:1 (Panorámica)",
    dimensions: "1920 × 750 px",
  },
  {
    id: "header-pago",
    name: "Banner: Pago de Cuotas",
    page: "guias",
    pageName: "Guías",
    section: "Encabezados de Sección",
    path: "/images/guias/pago-cuotas-header.png",
    description: "Imagen de cabecera de la guía de pagos en banco y plataforma virtual",
    aspectRatio: "~2.5:1 (Panorámica)",
    dimensions: "1920 × 750 px",
  },
  {
    id: "header-documentos",
    name: "Banner: Documentos Oficiales",
    page: "guias",
    pageName: "Guías",
    section: "Encabezados de Sección",
    path: "/images/guias/documentos-oficiales-header.png",
    description: "Imagen de cabecera de la guía con reglamentos, vacantes y estatutos",
    aspectRatio: "~2.5:1 (Panorámica)",
    dimensions: "1920 × 750 px",
  },
  {
    id: "header-psicologia",
    name: "Banner: Consultorio Psicológico",
    page: "guias",
    pageName: "Guías",
    section: "Encabezados de Sección",
    path: "/images/guias/consultorio-psicologico-header.png",
    description: "Imagen de cabecera de la guía de orientación y soporte psicológico",
    aspectRatio: "~2.5:1 (Panorámica)",
    dimensions: "1920 × 750 px",
  },
];

const Admin: React.FC = () => {
  // Auth state with Supabase
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<SupabaseUser | null>(null);
  const [checkingSession, setCheckingSession] = useState<boolean>(true);
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Check active Supabase session on mount (Strict Supabase Auth)
  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!isMounted) return;
      if (session?.user) {
        setIsAuthenticated(true);
        setCurrentUser(session.user);
      } else {
        setIsAuthenticated(false);
        setCurrentUser(null);
      }
      setCheckingSession(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      if (session?.user) {
        setIsAuthenticated(true);
        setCurrentUser(session.user);
      } else {
        setIsAuthenticated(false);
        setCurrentUser(null);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Navigation tabs state
  type AdminTab = "presets" | "config" | "noticias" | "procesos";
  const [activeTab, setActiveTab] = useState<AdminTab>("presets");
  const [procesosCount, setProcesosCount] = useState<number>(4);
  const [procesosDirty, setProcesosDirty] = useState<boolean>(false);
  const [pendingAdminTab, setPendingAdminTab] = useState<AdminTab | null>(null);
  const [savingProcesosOnExit, setSavingProcesosOnExit] = useState<boolean>(false);
  const procesosTabRef = useRef<AdminProcesosTabHandle>(null);

  const handleTabChange = (nextTab: AdminTab) => {
    if (nextTab === activeTab) return;
    if (activeTab === "procesos" && procesosDirty) {
      setPendingAdminTab(nextTab);
      return;
    }
    setActiveTab(nextTab);
  };

  // Noticias / Novedades State
  const [noticiasList, setNoticiasList] = useState<Noticia[]>([]);
  const [loadingNoticias, setLoadingNoticias] = useState(false);
  const [noticiaSearch, setNoticiaSearch] = useState("");
  const [noticiaCategoryFilter, setNoticiaCategoryFilter] = useState("Todas");
  const [noticiaModalOpen, setNoticiaModalOpen] = useState(false);
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [editingNoticia, setEditingNoticia] = useState<Partial<Noticia>>({
    title: "",
    subtitle: "",
    date: "",
    imageUrl: "",
    summary: "",
    sourceUrl: "",
    category: "Institucional",
    featured: false,
  });
  const [scrapeUrlInput, setScrapeUrlInput] = useState("");
  const [isScraping, setIsScraping] = useState(false);
  const [isSavingNoticia, setIsSavingNoticia] = useState(false);
  const [isUploadingNoticiaImg, setIsUploadingNoticiaImg] = useState(false);
  const noticiaFileInputRef = useRef<HTMLInputElement>(null);

  // Notifications / Toast
  const [toastMessage, setToastMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Context config & images
  const {
    config,
    updateConfig,
    uploadImage,
    prepareUploadReplacement,
    commitReplacement,
    cancelReplacement,
    setCustomImageOverride,
    getImageUrl,
    imageOverrides,
    fetchPublicImages,
  } = useConfig();

  // Local config form state
  const [formConfig, setFormConfig] = useState(config);
  const [isSaving, setIsSaving] = useState(false);

  // Public images explorer state
  const [publicImages, setPublicImages] = useState<PublicImageItem[]>([]);

  // Modals state

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [newImageFolder, setNewImageFolder] = useState("/");
  const [newImageCustomName, setNewImageCustomName] = useState("");
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [isUploadingNew, setIsUploadingNew] = useState(false);

  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  // Drag hover states for dropzones
  const [dragOverPath, setDragOverPath] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Presets tab filter state & view mode
  const presetImages = SITE_IMAGES;
  const [selectedPresetPage, setSelectedPresetPage] = useState<string>("home");
  const [selectedPresetSection, setSelectedPresetSection] = useState<string>("all");
  const [presetSearch, setPresetSearch] = useState("");
  const [presetViewMode, setPresetViewMode] = useState<"grid" | "list">("grid");

  const handlePresetPageChange = (pageId: string) => {
    setSelectedPresetPage(pageId);
    setSelectedPresetSection("all");
  };

  // Replace Modal state (picker from public/ folder or file upload)
  const [replaceModalItem, setReplaceModalItem] = useState<ImageItem | null>(null);
  const [replaceModalTab, setReplaceModalTab] = useState<"picker" | "upload">("picker");
  const [pickerFolder, setPickerFolder] = useState<string>("all");
  const [pickerSearch, setPickerSearch] = useState<string>("");
  const [selectedPublicImagePath, setSelectedPublicImagePath] = useState<string | null>(null);

  // Replacement Confirmation Preview Modal state
  const [confirmPreview, setConfirmPreview] = useState<ReplacementPreviewData | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const openReplaceModal = (item: ImageItem) => {
    setReplaceModalItem(item);
    setSelectedPublicImagePath(null);
    setReplaceModalTab("picker");
  };

  // Sync formConfig with config
  useEffect(() => {
    setFormConfig(config);
  }, [config]);

  // Load public images on mount
  const loadPublicImages = async () => {
    try {
      const images = await fetchPublicImages();
      setPublicImages(images);
    } catch (err) {
      showToast("Error al cargar imágenes", "error");
    }
  };

  // Load public images on mount
  useEffect(() => {
    loadPublicImages();
  }, []);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Load noticias on mount
  const loadNoticiasData = async () => {
    setLoadingNoticias(true);
    try {
      const data = await fetchNoticias();
      setNoticiasList(data);
    } catch {
      showToast("Error al cargar las noticias", "error");
    } finally {
      setLoadingNoticias(false);
    }
  };

  useEffect(() => {
    loadNoticiasData();
  }, []);

  const handleOpenCreateNoticia = () => {
    setIsEditingExisting(false);
    setEditingNoticia({
      title: "",
      subtitle: "",
      date: new Date().toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" }),
      imageUrl: "",
      summary: "",
      sourceUrl: "",
      category: "Institucional",
      featured: false,
    });
    setScrapeUrlInput("");
    setNoticiaModalOpen(true);
  };

  const handleOpenEditNoticia = (item: Noticia) => {
    setIsEditingExisting(true);
    setEditingNoticia({ ...item });
    setScrapeUrlInput(item.sourceUrl || "");
    setNoticiaModalOpen(true);
  };

  const handleImportFromUrl = async (urlOverride?: string) => {
    const targetUrl = (urlOverride || scrapeUrlInput).trim();
    if (!targetUrl) {
      showToast("Por favor ingresa una URL válida (ej. https://www.unsa.edu.pe/...)", "error");
      return;
    }

    setIsScraping(true);
    try {
      showToast("Extrayendo metadatos y contenido de la web...");
      const data = await extractMetadataFromUrl(targetUrl);
      setEditingNoticia((prev) => ({
        ...prev,
        title: data.title || prev.title,
        subtitle: data.subtitle || prev.subtitle,
        date: data.date || prev.date,
        imageUrl: data.imageUrl || prev.imageUrl,
        summary: data.summary || prev.summary,
        sourceUrl: data.sourceUrl || targetUrl,
        category: data.category || prev.category || "Institucional",
      }));
      setScrapeUrlInput(targetUrl);
      if (!noticiaModalOpen) {
        setIsEditingExisting(false);
        setNoticiaModalOpen(true);
      }
      showToast("¡Datos extraídos y formulario completado!", "success");
    } catch (err: any) {
      showToast(err.message || "Error al autocompletar desde la URL", "error");
    } finally {
      setIsScraping(false);
    }
  };

  const handleSaveNoticiaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNoticia.title?.trim()) {
      showToast("El título de la noticia es obligatorio.", "error");
      return;
    }

    setIsSavingNoticia(true);
    try {
      const res = await saveNoticia(editingNoticia);
      if (res.success) {
        showToast("Noticia guardada exitosamente en Supabase.");
        setNoticiaModalOpen(false);
        await loadNoticiasData();
      } else {
        showToast(res.error || "Error al guardar la noticia.", "error");
      }
    } catch (err: any) {
      showToast(err.message || "Error al guardar la noticia.", "error");
    } finally {
      setIsSavingNoticia(false);
    }
  };

  const handleDeleteNoticiaItem = async (id: string, title: string) => {
    if (!window.confirm(`¿Estás seguro de eliminar la noticia "${title}"?`)) {
      return;
    }

    try {
      await deleteNoticia(id);
      showToast("Noticia eliminada correctamente.");
      await loadNoticiasData();
    } catch (err: any) {
      showToast(err.message || "Error al eliminar la noticia.", "error");
    }
  };

  const handleUploadNoticiaImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Por favor selecciona un archivo de imagen válido", "error");
      return;
    }

    setIsUploadingNoticiaImg(true);
    showToast(`Subiendo ${file.name} a Supabase...`);
    try {
      const res = await uploadNoticiaImage(file);
      if (res.success && res.url) {
        setEditingNoticia((prev) => ({ ...prev, imageUrl: res.url }));
        showToast("Imagen subida correctamente.");
      } else {
        showToast(res.error || "Error al subir la imagen", "error");
      }
    } catch (err: any) {
      showToast(err.message || "Error al subir la imagen", "error");
    } finally {
      setIsUploadingNoticiaImg(false);
    }
  };

  const handleToggleFeaturedNoticia = async (item: Noticia) => {
    try {
      await saveNoticia({ ...item, featured: !item.featured });
      showToast(item.featured ? "Noticia removida de destacados." : "Noticia marcada como destacada.");
      await loadNoticiasData();
    } catch (err: any) {
      showToast(err.message || "Error al actualizar estado destacado.", "error");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);

    const email = emailInput.trim();
    const password = passwordInput.trim();

    try {
      // Autenticación exclusiva mediante Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (!error && data?.session) {
        setIsAuthenticated(true);
        setCurrentUser(data.user);
        setLoginError("");
        showToast(`¡Sesión iniciada como ${data.user.email}!`);
        return;
      }

      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          setLoginError("Correo o contraseña incorrectos.");
        } else if (error.message.includes("Email not confirmed")) {
          setLoginError("El correo no ha sido confirmado en Supabase. Verifica tu bandeja o confirma el usuario en el panel de Supabase.");
        } else {
          setLoginError(error.message);
        }
      } else {
        setLoginError("Credenciales no válidas en Supabase.");
      }
    } catch (err: any) {
      setLoginError(err.message || "Error al conectar con Supabase Auth");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn("Error signing out from Supabase:", err);
    }
    setIsAuthenticated(false);
    setCurrentUser(null);
    showToast("Sesión cerrada correctamente.");
  };

  const handleConfigChange = (field: keyof typeof formConfig, value: any) => {
    setFormConfig((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateConfig(formConfig);
      showToast("Configuración guardada exitosamente.");
    } catch (err) {
      showToast("Ocurrió un error al guardar la configuración.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // Helper to extract clean file name from path or Supabase URL
  const getFileName = (pathOrUrl: string) => {
    if (!pathOrUrl) return "";
    const clean = pathOrUrl.split("?")[0];
    const filename = clean.split("/").pop() || clean;
    try {
      return decodeURIComponent(filename);
    } catch {
      return filename;
    }
  };

  // Replace image handler (prepares upload and displays comparison preview popup)
  const handleReplaceFile = async (targetPath: string, file: File, itemName?: string) => {
    if (!file.type.startsWith("image/")) {
      showToast("Por favor selecciona un archivo de imagen válido (.png, .jpg, .webp, .svg, etc.)", "error");
      return;
    }

    showToast(`Preparando previsualización de ${file.name}...`);
    const res = await prepareUploadReplacement(targetPath, file, itemName);
    if (res.success && res.preview) {
      setConfirmPreview(res.preview);
      setReplaceModalItem(null);
    } else {
      showToast(res.error || "Error al subir la imagen para previsualización.", "error");
    }
  };

  // Confirm replacement action
  const handleConfirmReplacement = async () => {
    if (!confirmPreview) return;
    setIsConfirming(true);
    try {
      if (confirmPreview.isTempUploaded) {
        const res = await commitReplacement(confirmPreview);
        if (res.success) {
          showToast(`Imagen reemplazada correctamente con ${confirmPreview.newFileName}.`);
          setConfirmPreview(null);
          await loadPublicImages();
        } else {
          showToast(res.error || "Error al confirmar el reemplazo.", "error");
        }
      } else {
        // Selected from gallery
        setCustomImageOverride(confirmPreview.targetPath, confirmPreview.newImageUrl);
        showToast(`Imagen actualizada correctamente.`);
        setConfirmPreview(null);
        await loadPublicImages();
      }
    } catch (err: any) {
      showToast(err.message || "Error al confirmar el reemplazo.", "error");
    } finally {
      setIsConfirming(false);
    }
  };

  // Cancel replacement action
  const handleCancelReplacement = async () => {
    if (!confirmPreview) return;
    setIsCancelling(true);
    try {
      if (confirmPreview.isTempUploaded) {
        await cancelReplacement(confirmPreview);
        showToast("Reemplazo cancelado. La nueva imagen fue eliminada y se mantiene la anterior.", "success");
      } else {
        showToast("Reemplazo cancelado. Se mantiene la imagen anterior.");
      }
      setConfirmPreview(null);
      await loadPublicImages();
    } catch (err: any) {
      showToast("Error al cancelar el reemplazo.", "error");
    } finally {
      setIsCancelling(false);
    }
  };



  // Upload new image modal submit
  const handleUploadNewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newImageFile) {
      showToast("Por favor selecciona un archivo de imagen.", "error");
      return;
    }

    setIsUploadingNew(true);
    const fileName = newImageCustomName.trim() || newImageFile.name;
    const folder = newImageFolder.endsWith("/") ? newImageFolder : newImageFolder + "/";
    const targetPath = folder === "/" ? "/" + fileName : folder + fileName;

    const success = await uploadImage(targetPath, newImageFile);
    setIsUploadingNew(false);

    if (success) {
      showToast(`Nueva imagen subida correctamente.`);
      setUploadModalOpen(false);
      setNewImageFile(null);
      setNewImageCustomName("");
      await loadPublicImages();
    } else {
      showToast("Error al subir la nueva imagen.", "error");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPath(text);
    showToast(`Copiado: ${text}`);
    setTimeout(() => setCopiedPath(null), 3000);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const availableFolders = Array.from(new Set(publicImages.map((img) => img.folder))).sort();

  // Helper to format carrera image names nicely as fallback
  const formatCarreraName = (filename: string) => {
    const base = filename.replace(/\.[^/.]+$/, "");
    const cleaned = base
      .replace(/-\d+x\d+$/i, "")
      .replace(/-e\d+$/i, "")
      .replace(/_/g, " ")
      .replace(/-/g, " ");
    const words = cleaned.split(" ").filter(Boolean);
    const capitalized = words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
    return capitalized || filename;
  };

  // Build a map from image path/filename to the official UNSA carrera name
  const carreraByPathMap = useMemo(() => {
    const map: Record<string, string> = {};
    Object.values(unsaCarreras).forEach((facultades) => {
      Object.values(facultades).forEach((carreras) => {
        Object.entries(carreras).forEach(([carreraName, detalles]) => {
          if (detalles && typeof detalles === "object" && "imagen" in detalles && detalles.imagen) {
            const imgPath = detalles.imagen as string;
            const cleanPath = imgPath.trim();
            map[cleanPath] = carreraName;
            const filename = cleanPath.split("/").pop() || cleanPath;
            map[filename] = carreraName;
          }
        });
      });
    });
    return map;
  }, []);

  // Dynamically include all images from public/images/carreras
  const carrerasPublicImages = useMemo(() => {
    return publicImages
      .filter((img) => img.folder === "images/carreras" || img.relativePath.startsWith("/images/carreras/"))
      .map((img) => {
        const carreraName =
          carreraByPathMap[img.relativePath] ||
          carreraByPathMap[img.name] ||
          formatCarreraName(img.name);
        return {
          id: `carrera-dynamic-${img.relativePath}`,
          name: `Portada: ${carreraName}`,
          page: "carreras" as PageCategory,
          pageName: "Carreras",
          section: "Portadas por Escuela Profesional",
          path: img.relativePath,
          description: `Portada: ${carreraName}`,
          aspectRatio: "~3:1 (Panorámica)",
          dimensions: "800 × 260 px",
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [publicImages, carreraByPathMap]);

  // Filtered noticias list for tab
  const filteredNoticiasList = useMemo(() => {
    return noticiasList.filter((item) => {
      const matchesCat =
        noticiaCategoryFilter === "Todas" ||
        item.category?.toLowerCase() === noticiaCategoryFilter.toLowerCase();
      const matchesSearch =
        noticiaSearch.trim() === "" ||
        item.title.toLowerCase().includes(noticiaSearch.toLowerCase()) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(noticiaSearch.toLowerCase())) ||
        item.summary.toLowerCase().includes(noticiaSearch.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [noticiasList, noticiaCategoryFilter, noticiaSearch]);

  // Combine static presets with dynamic public/images/carreras images
  const allPresets = useMemo(() => {
    const existingPaths = new Set(presetImages.map((p) => p.path));
    const extraCarreras = carrerasPublicImages.filter((c) => !existingPaths.has(c.path));
    return [...presetImages, ...extraCarreras];
  }, [presetImages, carrerasPublicImages]);

  // Available sections for the selected page
  const availablePresetSections = useMemo(() => {
    const pageFiltered = selectedPresetPage === "all" ? allPresets : allPresets.filter((item) => item.page === selectedPresetPage);
    const set = new Set(pageFiltered.map((item) => item.section));
    return Array.from(set).sort();
  }, [allPresets, selectedPresetPage]);

  // Filtered preset images for tab 3
  const filteredPresets = useMemo(() => {
    return allPresets.filter((item) => {
      const matchesPage = selectedPresetPage === "all" || item.page === selectedPresetPage;
      const matchesSection = selectedPresetSection === "all" || item.section === selectedPresetSection;
      const matchesSearch =
        presetSearch.trim() === "" ||
        item.name.toLowerCase().includes(presetSearch.toLowerCase()) ||
        item.description.toLowerCase().includes(presetSearch.toLowerCase()) ||
        (item.aspectRatio && item.aspectRatio.toLowerCase().includes(presetSearch.toLowerCase())) ||
        (item.dimensions && item.dimensions.toLowerCase().includes(presetSearch.toLowerCase())) ||
        item.section.toLowerCase().includes(presetSearch.toLowerCase()) ||
        item.path.toLowerCase().includes(presetSearch.toLowerCase());
      return matchesPage && matchesSection && matchesSearch;
    });
  }, [allPresets, selectedPresetPage, selectedPresetSection, presetSearch]);

  // Grouped presets by section for organized display
  const groupedPresets = useMemo(() => {
    const groups: { [sectionName: string]: ImageItem[] } = {};
    filteredPresets.forEach((item) => {
      const sec = item.section || "General";
      if (!groups[sec]) groups[sec] = [];
      groups[sec].push(item);
    });
    return groups;
  }, [filteredPresets]);

  // ----------------------------------------------------
  // LOGIN SCREEN (If not authenticated)
  // ----------------------------------------------------
  if (checkingSession) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={36} className="text-accent-700 animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Verificando sesión ...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-800 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-700 shadow-md text-white mb-2">
              <Lock size={32} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Acceso Administrativo</h1>
            <p className="text-sm text-slate-500">Inicia sesión para administrar CEPRUNSA</p>
          </div>

          {loginError && (
            <div className="flex items-center gap-3 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm animate-fade-in">
              <AlertCircle size={18} className="shrink-0 text-red-600" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Correo Electrónico
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Mail size={18} />
                </span>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="admin@ceprunsa.pe"
                  className="w-full bg-slate-50 border border-slate-300 focus:border-accent-700 focus:ring-2 focus:ring-accent-700/20 text-slate-900 text-sm rounded-xl pl-10 pr-4 py-3 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Contraseña
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock size={18} />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Contraseña"
                  className="w-full bg-slate-50 border border-slate-300 focus:border-accent-700 focus:ring-2 focus:ring-accent-700/20 text-slate-900 text-sm rounded-xl pl-10 pr-10 py-3 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-700 transition"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 px-4 bg-accent-700 hover:bg-accent-800 disabled:opacity-60 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer text-sm flex items-center justify-center gap-2"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Verificando con Supabase...</span>
                </>
              ) : (
                <span>Iniciar Sesión</span>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-slate-400 pt-2 border-t border-slate-200 flex items-center justify-center gap-1.5">
            <Lock size={12} className="text-accent-600" />
            <span>Autenticación segura con Supabase Auth</span>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // ADMIN DASHBOARD (When authenticated)
  // ----------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium animate-bounce ${toastMessage.type === "success"
            ? "bg-emerald-50 border-emerald-300 text-emerald-800"
            : "bg-red-50 border-red-300 text-red-800"
            }`}
        >
          {toastMessage.type === "success" ? <CheckCircle2 size={18} className="text-emerald-600" /> : <AlertCircle size={18} className="text-red-600" />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Admin Top Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/95 border-b border-slate-200 backdrop-blur-md px-6 py-4 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-accent-700 flex items-center justify-center text-white font-bold shadow-sm">
              A
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">Panel de Administración</h1>
              <p className="text-xs text-slate-500">Gestión de CEPRUNSA - Configuración e Imágenes</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-full text-xs text-emerald-700 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Sistema en Línea
            </span>

            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 border border-slate-200 rounded-full text-xs text-slate-700 font-medium">
              <User size={13} className="text-slate-500" />
              <span>{currentUser?.email || "Administrador Activo"}</span>
            </span>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-sm font-medium transition cursor-pointer"
            >
              <LogOut size={16} />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => handleTabChange("presets")}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-xl font-semibold text-sm transition cursor-pointer ${activeTab === "presets"
              ? "bg-accent-700 text-white shadow-md shadow-accent-950/20"
              : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
              }`}
          >
            <ImageIcon size={18} />
            <span>Imágenes Clave del Sitio Web por Página</span>
          </button>

          <button
            onClick={() => handleTabChange("config")}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-xl font-semibold text-sm transition cursor-pointer ${activeTab === "config"
              ? "bg-accent-700 text-white shadow-md shadow-accent-950/20"
              : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
              }`}
          >
            <Settings size={18} />
            <span>Configuración y Variables</span>
          </button>

          <button
            onClick={() => handleTabChange("noticias")}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-xl font-semibold text-sm transition cursor-pointer ${activeTab === "noticias"
              ? "bg-accent-700 text-white shadow-md shadow-accent-950/20"
              : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
              }`}
          >
            <Newspaper size={18} />
            <span>Noticias y Publicaciones</span>
            {noticiasList.length > 0 && (
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-bold ${activeTab === "noticias" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  }`}
              >
                {noticiasList.length}
              </span>
            )}
          </button>

          <button
            onClick={() => handleTabChange("procesos")}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-xl font-semibold text-sm transition cursor-pointer ${activeTab === "procesos"
              ? "bg-accent-700 text-white shadow-md shadow-accent-950/20"
              : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
              }`}
          >
            <GraduationCap size={18} />
            <span>Procesos Académicos</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-bold ${activeTab === "procesos" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                }`}
            >
              {procesosCount}
            </span>
          </button>
        </div>



        {/* ---------------------------------------------------- */}
        {/* TAB 2: CONFIGURATION EDITOR                          */}
        {/* ---------------------------------------------------- */}
        {activeTab === "config" && (
          <form onSubmit={handleSaveConfig} className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Settings className="text-accent-700" size={22} />
                    Configuración y Variables Globales
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Los cambios guardados aquí actualizarán los contactos y estados en todo el sitio web en tiempo real.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex items-center gap-2 px-5 py-2.5 bg-accent-700 hover:bg-accent-800 text-white rounded-xl text-xs font-semibold shadow-md shadow-accent-950/20 transition cursor-pointer disabled:opacity-50"
                  >
                    <Save size={16} />
                    {isSaving ? "Guardando..." : "Guardar Cambios"}
                  </button>
                </div>
              </div>

              {/* Grid Section 1: Process & Psychological Service */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-accent-700 font-bold text-sm">
                    <Building size={18} />
                    <span>Proceso Académico Prioritario (nextProcessToStart)</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Define cuál proceso de admisión se resalta como "Próximo a iniciar" en el banner de Inicio.
                  </p>

                  <select
                    value={formConfig.nextProcessToStart}
                    onChange={(e) => handleConfigChange("nextProcessToStart", Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl px-4 py-3 focus:border-accent-700 focus:ring-1 focus:ring-accent-700 outline-none transition"
                  >
                    <option value={1}>1 - CEPRUNSA I Fase</option>
                    <option value={2}>2 - CEPRUNSA Ciclo Quintos</option>
                    <option value={3}>3 - CEPRUNSA II Fase</option>
                    <option value={4}>4 - Proceso Extraordinario</option>
                  </select>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-accent-700 font-bold text-sm">
                    <HelpCircle size={18} />
                    <span>Estado del Consultorio Psicológico (psychologyServiceActive)</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Habilita o deshabilita la atención y botones de reserva del Consultorio Psicológico.
                  </p>

                  <div className="flex items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleConfigChange("psychologyServiceActive", !formConfig.psychologyServiceActive)
                      }
                      className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${formConfig.psychologyServiceActive ? "bg-emerald-600" : "bg-slate-300"
                        }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${formConfig.psychologyServiceActive ? "translate-x-7" : "translate-x-0"
                          }`}
                      />
                    </button>

                    <span
                      className={`text-sm font-semibold ${formConfig.psychologyServiceActive ? "text-emerald-700" : "text-slate-500"
                        }`}
                    >
                      {formConfig.psychologyServiceActive ? "Servicio Activo" : "Servicio Inactivo"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Grid Section 2: Contact Numbers */}
              <div className="space-y-4 pt-4 border-t border-slate-200">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Phone size={18} className="text-accent-700" />
                  <span>Números de Contacto</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs text-slate-700 font-semibold mb-1.5">
                      WhatsApp Atención Principal
                    </label>
                    <input
                      type="text"
                      value={formConfig.whatsappNumber}
                      onChange={(e) => handleConfigChange("whatsappNumber", e.target.value)}
                      className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl px-3.5 py-2.5 focus:border-accent-700 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-700 font-semibold mb-1.5">
                      WhatsApp Psicología
                    </label>
                    <input
                      type="text"
                      value={formConfig.whatsappPsychologyNumber}
                      onChange={(e) => handleConfigChange("whatsappPsychologyNumber", e.target.value)}
                      className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl px-3.5 py-2.5 focus:border-accent-700 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-700 font-semibold mb-1.5">Teléfono Fijo Oficina</label>
                    <input
                      type="text"
                      value={formConfig.phoneNumber}
                      onChange={(e) => handleConfigChange("phoneNumber", e.target.value)}
                      className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl px-3.5 py-2.5 focus:border-accent-700 outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-700 font-semibold mb-1.5">Anexo Telefónico</label>
                    <input
                      type="text"
                      value={formConfig.phoneAnnex}
                      onChange={(e) => handleConfigChange("phoneAnnex", e.target.value)}
                      className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl px-3.5 py-2.5 focus:border-accent-700 outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Grid Section 3: Email Addresses */}
              <div className="space-y-4 pt-4 border-t border-slate-200">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Mail size={18} className="text-accent-700" />
                  <span>Correos Electrónicos</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-slate-700 font-semibold mb-1.5">Correo Institucional</label>
                    <input
                      type="email"
                      value={formConfig.emailInstitutional}
                      onChange={(e) => handleConfigChange("emailInstitutional", e.target.value)}
                      className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl px-3.5 py-2.5 focus:border-accent-700 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-700 font-semibold mb-1.5">Atención al Cliente</label>
                    <input
                      type="email"
                      value={formConfig.emailClientQuery}
                      onChange={(e) => handleConfigChange("emailClientQuery", e.target.value)}
                      className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl px-3.5 py-2.5 focus:border-accent-700 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-700 font-semibold mb-1.5">Atención al Postulante</label>
                    <input
                      type="email"
                      value={formConfig.emailApplicantQuery}
                      onChange={(e) => handleConfigChange("emailApplicantQuery", e.target.value)}
                      className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl px-3.5 py-2.5 focus:border-accent-700 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* ---------------------------------------------------- */}
        {/* TAB 3: FEATURED PRESET IMAGES BY PAGE               */}
        {/* ---------------------------------------------------- */}
        {activeTab === "presets" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <ImageIcon className="text-accent-700" size={22} />
                    Gestión de Imágenes por Página
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Administra, reemplaza, renombra y elimina las imágenes de cada sección del sitio web.
                  </p>
                </div>
              </div>

              {/* Page Filter Tabs, Search Bar & View Mode Toggle */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex flex-col lg:flex-row gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "home", label: "Inicio", badge: allPresets.filter((i) => i.page === "home").length },
                      { id: "nosotros", label: "Nosotros", badge: allPresets.filter((i) => i.page === "nosotros").length },
                      { id: "carreras", label: "Carreras", badge: allPresets.filter((i) => i.page === "carreras").length },
                      { id: "procesos", label: "Procesos", badge: allPresets.filter((i) => i.page === "procesos").length },
                      { id: "guias", label: "Guías", badge: allPresets.filter((i) => i.page === "guias").length },
                      { id: "global", label: "Global / Logos", badge: allPresets.filter((i) => i.page === "global").length },
                    ].map((pageTab) => (
                      <button
                        key={pageTab.id}
                        onClick={() => handlePresetPageChange(pageTab.id)}
                        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${selectedPresetPage === pageTab.id
                          ? "bg-accent-700 text-white shadow-md shadow-accent-950/20"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200"
                          }`}
                      >
                        <span>{pageTab.label}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] ${selectedPresetPage === pageTab.id ? "bg-accent-900/80 text-white" : "bg-slate-200 text-slate-600"
                            }`}
                        >
                          {pageTab.badge}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="lg:ml-auto flex items-center gap-2.5">
                    {/* View mode switcher */}
                    <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPresetViewMode("grid")}
                        title="Vista de Cuadrícula"
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition text-xs font-semibold cursor-pointer ${presetViewMode === "grid"
                          ? "bg-accent-700 text-white shadow-xs"
                          : "text-slate-500 hover:text-slate-800"
                          }`}
                      >
                        <Grid size={15} />
                        <span className="hidden sm:inline">Cuadrícula</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPresetViewMode("list")}
                        title="Vista de Lista"
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition text-xs font-semibold cursor-pointer ${presetViewMode === "list"
                          ? "bg-accent-700 text-white shadow-xs"
                          : "text-slate-500 hover:text-slate-800"
                          }`}
                      >
                        <List size={15} />
                        <span className="hidden sm:inline">Lista</span>
                      </button>
                    </div>

                    <div className="relative w-full sm:w-60">
                      <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Buscar por nombre, sección o archivo..."
                        value={presetSearch}
                        onChange={(e) => setPresetSearch(e.target.value)}
                        className="w-full bg-white border border-slate-300 text-slate-800 text-xs rounded-xl pl-9 pr-3 py-2 focus:border-accent-700 focus:ring-1 focus:ring-accent-700 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Section Filter Pills */}
                {availablePresetSections.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">Sección de Página:</span>
                    <button
                      type="button"
                      onClick={() => setSelectedPresetSection("all")}
                      className={`px-3 py-1 rounded-xl text-xs font-semibold transition cursor-pointer ${selectedPresetSection === "all"
                        ? "bg-slate-800 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200"
                        }`}
                    >
                      Todas ({allPresets.filter((i) => selectedPresetPage === "all" || i.page === selectedPresetPage).length})
                    </button>
                    {availablePresetSections.map((secName) => {
                      const count = allPresets.filter(
                        (i) => (selectedPresetPage === "all" || i.page === selectedPresetPage) && i.section === secName
                      ).length;
                      return (
                        <button
                          key={secName}
                          type="button"
                          onClick={() => setSelectedPresetSection(secName)}
                          className={`px-3 py-1 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${selectedPresetSection === secName
                            ? "bg-accent-700 text-white shadow-sm shadow-accent-950/20"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200"
                            }`}
                        >
                          <span>{secName}</span>
                          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200/80 text-slate-700">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Content Display: Grouped by Section */}
            {filteredPresets.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 shadow-sm">
                <FileImage size={40} className="mx-auto mb-3 text-slate-400" />
                <p className="text-sm font-semibold text-slate-700">No se encontraron imágenes en esta sección</p>
                <p className="text-xs text-slate-400 mt-1">Prueba seleccionando otra sección, otra página o borrando el filtro de búsqueda.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {Object.entries(groupedPresets).map(([sectionTitle, items]) => (
                  <div key={sectionTitle} className="space-y-4">
                    {/* Section Header Banner */}
                    <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-xs">
                      <div className="flex items-center gap-2.5">
                        <div className="w-2.5 h-5 bg-accent-700 rounded-full"></div>
                        <h3 className="text-sm font-bold text-slate-900 tracking-wide">{sectionTitle}</h3>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold border border-slate-200">
                          {items.length} {items.length === 1 ? "imagen" : "imágenes"}
                        </span>
                      </div>
                    </div>

                    {presetViewMode === "list" ? (
                      /* LIST VIEW FOR SECTION */
                      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-200 shadow-xs">
                        {items.map((item) => {
                          const currentUrl = getImageUrl(item.path);
                          const isOverridden = !!imageOverrides[item.path];

                          return (
                            <div
                              key={item.id}
                              className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/80 transition"
                            >
                              <div className="flex items-center gap-4 min-w-0">
                                {/* Thumbnail preview with replace dropzone */}
                                <div
                                  onClick={() => openReplaceModal(item)}
                                  title="Haz clic para reemplazar la imagen"
                                  className="relative w-20 h-20 shrink-0 bg-slate-100 border border-slate-200 rounded-xl overflow-hidden flex items-center justify-center p-1 group cursor-pointer"
                                >
                                  <img
                                    src={currentUrl}
                                    alt={item.name}
                                    className="max-h-full max-w-full object-contain rounded"
                                    onError={(e) => {
                                      (e.target as HTMLElement).style.display = "none";
                                    }}
                                  />
                                  <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                                    <UploadCloud size={22} className="text-white" />
                                  </div>
                                </div>

                                {/* Text info */}
                                <div className="space-y-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold uppercase tracking-wide">
                                      {item.pageName}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-md bg-accent-50 border border-accent-200 text-accent-800 text-[10px] font-semibold">
                                      {item.section}
                                    </span>
                                    <h3 className="text-[11px] font-semibold text-slate-800 truncate">{item.name}</h3>
                                    {isOverridden ? (
                                      <span className="px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-bold">
                                        Modificada
                                      </span>
                                    ) : (
                                      <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-500 text-[10px]">
                                        Original
                                      </span>
                                    )}
                                  </div>

                                  <p className="text-[11px] text-slate-500 line-clamp-1">{item.description}</p>

                                  {item.aspectRatio && (
                                    <div className="flex items-center gap-1.5 text-[10px]">
                                      <span className="font-bold text-accent-800">Proporción:</span>
                                      <span className="font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                        {item.aspectRatio}
                                      </span>
                                      {item.dimensions && (
                                        <>
                                          <span className="text-slate-300">•</span>
                                          <span className="text-slate-500 font-medium">{item.dimensions}</span>
                                        </>
                                      )}
                                    </div>
                                  )}

                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-slate-400 font-medium">Archivo:</span>
                                    <code className="text-[10px] text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 truncate max-w-xs font-mono font-medium">
                                      {getFileName(currentUrl || item.path)}
                                    </code>
                                    <button
                                      type="button"
                                      onClick={() => copyToClipboard(getFileName(currentUrl || item.path))}
                                      title="Copiar nombre del archivo"
                                      className="text-slate-400 hover:text-slate-700 transition cursor-pointer p-0.5"
                                    >
                                      {copiedPath === getFileName(currentUrl || item.path) ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                                    </button>
                                  </div>
                                </div>
                              </div>

                              {/* Action buttons */}
                              <div className="flex flex-wrap items-center gap-2 shrink-0 md:justify-end">
                                <button
                                  type="button"
                                  onClick={() => openReplaceModal(item)}
                                  title="Reemplazar imagen o subir archivo"
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-700 hover:bg-accent-800 text-white text-[11px] font-semibold rounded-xl shadow-xs transition cursor-pointer"
                                >
                                  <UploadCloud size={13} />
                                  <span>Reemplazar</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      /* GRID VIEW FOR SECTION */
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {items.map((item) => {
                          const currentUrl = getImageUrl(item.path);
                          const isOverridden = !!imageOverrides[item.path];
                          const isHovered = dragOverPath === item.path;

                          return (
                            <div
                              key={item.id}
                              className={`bg-white border rounded-2xl overflow-hidden transition-all duration-200 flex flex-col justify-between shadow-xs ${isHovered
                                ? "border-accent-700 ring-2 ring-accent-700/20 bg-accent-50/10"
                                : isOverridden
                                  ? "border-amber-300 bg-amber-50/10 shadow-sm"
                                  : "border-slate-200 hover:border-slate-300 hover:shadow-md"
                                }`}
                            >
                              {/* Top Info Header */}
                              <div className="p-4 space-y-2 border-b border-slate-100">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold uppercase tracking-wide">
                                      {item.pageName}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-md bg-accent-50 border border-accent-200 text-accent-800 text-[10px] font-semibold">
                                      {item.section}
                                    </span>
                                  </div>
                                  {isOverridden ? (
                                    <span className="px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-bold shrink-0">
                                      Modificada
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-500 text-[10px] shrink-0">
                                      Original
                                    </span>
                                  )}
                                </div>

                                <div>
                                  <h3 className="text-[11px] font-semibold text-slate-800">{item.name}</h3>
                                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{item.description}</p>
                                </div>

                                {item.aspectRatio && (
                                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 border border-slate-200/90 rounded-lg text-[10px]">
                                    <span className="font-bold text-accent-800 shrink-0">Proporción:</span>
                                    <span className="font-bold text-slate-800 bg-white px-1.5 py-0.5 rounded border border-slate-200 shadow-2xs">
                                      {item.aspectRatio}
                                    </span>
                                    {item.dimensions && (
                                      <>
                                        <span className="text-slate-300 shrink-0">•</span>
                                        <span className="text-slate-500 font-medium truncate" title={`Dimensiones recomendadas: ${item.dimensions}`}>
                                          {item.dimensions}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                )}

                                <div className="flex items-center justify-between gap-2 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <FileImage size={13} className="text-accent-700 shrink-0" />
                                    <span className="text-[10px] text-slate-700 font-mono font-medium truncate" title={getFileName(currentUrl || item.path)}>
                                      {getFileName(currentUrl || item.path)}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => copyToClipboard(getFileName(currentUrl || item.path))}
                                    title="Copiar nombre del archivo"
                                    className="text-slate-400 hover:text-slate-700 transition cursor-pointer p-0.5 shrink-0"
                                  >
                                    {copiedPath === getFileName(currentUrl || item.path) ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                                  </button>
                                </div>
                              </div>

                              {/* Image Preview & Dropzone */}
                              <div
                                onClick={() => openReplaceModal(item)}
                                onDragOver={(e) => {
                                  e.preventDefault();
                                  setDragOverPath(item.path);
                                }}
                                onDragLeave={() => setDragOverPath(null)}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  setDragOverPath(null);
                                  const file = e.dataTransfer.files?.[0];
                                  if (file) handleReplaceFile(item.path, file, item.name);
                                }}
                                className="relative h-44 bg-slate-100 flex flex-col items-center justify-center p-3 text-center group cursor-pointer border-b border-slate-200"
                              >
                                <img
                                  src={currentUrl}
                                  alt={item.name}
                                  className="max-h-full max-w-full object-contain rounded-lg shadow-sm"
                                  onError={(e) => {
                                    (e.target as HTMLElement).style.display = "none";
                                  }}
                                />

                                <div
                                  className={`absolute inset-0 bg-slate-900/85 backdrop-blur-xs flex flex-col items-center justify-center p-4 transition-opacity ${isHovered ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                    }`}
                                >
                                  <UploadCloud
                                    size={32}
                                    className={`mb-2 ${isHovered ? "text-emerald-400 animate-bounce" : "text-white"}`}
                                  />
                                  <span className="text-xs font-semibold text-white">
                                    {isHovered ? "¡Suelta la imagen aquí!" : "Haz clic para reemplazar la imagen"}
                                  </span>
                                  <span className="text-[10px] text-slate-300 mt-1">Escoge de la galería o sube un archivo nuevo</span>
                                </div>
                              </div>

                              {/* Bottom Actions */}
                              <div className="p-3 bg-slate-50/80 flex flex-wrap items-center justify-between gap-1.5">
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openReplaceModal(item)}
                                    title="Reemplazar imagen o subir archivo"
                                    className="flex items-center gap-1 px-2.5 py-1.5 bg-accent-700 hover:bg-accent-800 text-white text-[11px] font-semibold rounded-lg shadow-xs transition cursor-pointer"
                                  >
                                    <UploadCloud size={12} />
                                    <span>Cambiar</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TAB 4: NOTICIAS & COMUNICADOS                        */}
        {/* ---------------------------------------------------- */}
        {activeTab === "noticias" && (
          <div className="space-y-6">
            {/* Top Quick Action Banner */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-accent-600 animate-pulse" />
                    <span className="text-xs font-bold text-accent-700 uppercase tracking-wider">
                      Gestión de Contenidos UNSA / CEPRUNSA
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2.5">
                    <Newspaper className="text-accent-700" size={24} />
                    <span>Noticias y Comunicados Oficiales</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
                    Crea publicaciones manualmente o <strong>autocompleta con una URL</strong> de la UNSA o cualquier sitio web mediante scraping inteligente de metadatos (Open Graph y Twitter Cards) y guárdalas en Supabase.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={loadNoticiasData}
                    disabled={loadingNoticias}
                    className="flex items-center gap-2 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold border border-slate-200 transition cursor-pointer"
                    title="Recargar noticias"
                  >
                    <RefreshCw size={14} className={loadingNoticias ? "animate-spin" : ""} />
                    <span>Actualizar</span>
                  </button>

                  <button
                    onClick={handleOpenCreateNoticia}
                    className="flex items-center gap-2 px-5 py-2.5 bg-accent-700 hover:bg-accent-800 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-md shadow-accent-950/20 transition cursor-pointer"
                  >
                    <Plus size={16} />
                    <span>Nueva Noticia</span>
                  </button>
                </div>
              </div>

              {/* URL AUTOCOMPLETE QUICK-BAR */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-accent-50/60 via-primary-50/40 to-slate-50 border border-accent-200/60">
                <div className="flex items-center gap-2 mb-2 text-xs font-bold text-accent-900">
                  <Sparkles size={15} className="text-accent-600 animate-pulse" />
                  <span>Importador Rápido por URL (Autocompletar con Web Scraper)</span>
                </div>
                <p className="text-xs text-slate-600 mb-3">
                  Pega cualquier enlace de noticia (ej: <code className="bg-white/80 px-1 py-0.5 rounded text-accent-800 font-mono text-[11px]">https://www.unsa.edu.pe/...</code>) y el sistema extraerá título, resumen, fecha, foto y fuente automáticamente.
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <LinkIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="url"
                      value={scrapeUrlInput}
                      onChange={(e) => setScrapeUrlInput(e.target.value)}
                      placeholder="https://www.unsa.edu.pe/autoridades-reconocen-a-estudiantes-ganadores..."
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent-600"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleImportFromUrl();
                        }
                      }}
                    />
                  </div>
                  <button
                    onClick={() => handleImportFromUrl()}
                    disabled={isScraping || !scrapeUrlInput.trim()}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accent-700 hover:bg-accent-800 disabled:opacity-60 text-white font-semibold text-xs sm:text-sm shadow-md shadow-accent-950/20 transition cursor-pointer shrink-0"
                  >
                    {isScraping ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Extrayendo datos...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} />
                        <span>Autocompletar / Importar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Filters and Search Bar */}
              <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between pt-2 border-t border-slate-100">
                <div className="relative flex-1 max-w-md">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={noticiaSearch}
                    onChange={(e) => setNoticiaSearch(e.target.value)}
                    placeholder="Buscar noticias por título, resumen o categoría..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-600"
                  />
                  {noticiaSearch && (
                    <button
                      onClick={() => setNoticiaSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {["Todas", "Institucional", "Admisión", "Académico", "Comunicados"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setNoticiaCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${noticiaCategoryFilter === cat
                          ? "bg-accent-700 text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200"
                        }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* NOTICIAS LIST */}
            {loadingNoticias ? (
              <div className="py-20 text-center bg-white rounded-3xl border border-slate-200">
                <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-accent-600 border-t-transparent mb-3" />
                <p className="text-slate-500 text-xs font-medium">Cargando publicaciones...</p>
              </div>
            ) : filteredNoticiasList.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 max-w-2xl mx-auto space-y-4">
                <div className="h-14 w-14 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                  <Newspaper size={28} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">No hay noticias registradas</h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
                  {noticiaSearch
                    ? `No se encontraron noticias con "${noticiaSearch}". Intenta con otros términos.`
                    : "Aún no hay publicaciones en esta categoría. Puedes crear una nueva o importar desde una URL."}
                </p>
                <button
                  onClick={handleOpenCreateNoticia}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-accent-700 hover:bg-accent-800 text-white rounded-xl text-xs font-semibold transition shadow cursor-pointer"
                >
                  <Plus size={15} />
                  <span>Crear Noticia Ahora</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredNoticiasList.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Image Preview */}
                      <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                        <img
                          src={item.imageUrl || "/images/home/home_image.jpeg"}
                          alt={item.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/images/home/home_image.jpeg";
                          }}
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-900/80 text-white text-[11px] font-semibold backdrop-blur-md">
                            {item.category || "Institucional"}
                          </span>
                        </div>
                        {item.featured && (
                          <div className="absolute top-3 right-3">
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-900 text-[11px] font-bold shadow uppercase tracking-wide">
                              Destacado
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Content details */}
                      <div className="p-5 space-y-2.5">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                          <Calendar size={12} className="text-accent-600" />
                          <span>{item.date || "Sin fecha"}</span>
                        </div>

                        <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-2" title={item.title}>
                          {item.title}
                        </h3>

                        {item.subtitle && (
                          <p className="text-xs font-medium text-primary-700 line-clamp-2">
                            {item.subtitle}
                          </p>
                        )}

                        <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </div>

                    {/* Actions footer */}
                    <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleFeaturedNoticia(item)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${item.featured
                              ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                              : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                            }`}
                          title="Alternar destacado"
                        >
                          {item.featured ? "★ Destacado" : "☆ Destacar"}
                        </button>

                        {item.sourceUrl && (
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-accent-700 hover:bg-white transition"
                            title="Abrir fuente original"
                          >
                            <ExternalLink size={14} />
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEditNoticia(item)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold shadow-2xs transition cursor-pointer"
                        >
                          <Edit3 size={13} />
                          <span>Editar</span>
                        </button>

                        <button
                          onClick={() => handleDeleteNoticiaItem(item.id, item.title)}
                          className="p-1.5 rounded-xl text-red-500 hover:text-red-700 hover:bg-red-50 transition cursor-pointer"
                          title="Eliminar noticia"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TAB 5: PROCESOS ACADÉMICOS                           */}
        {/* ---------------------------------------------------- */}
        {activeTab === "procesos" && (
          <AdminProcesosTab
            ref={procesosTabRef}
            onCountChange={setProcesosCount}
            onDirtyChange={setProcesosDirty}
          />
        )}

        {/* Modal de confirmación al salir de Procesos Académicos con cambios sin guardar */}
        {pendingAdminTab && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-100 text-amber-700 shrink-0">
                  <AlertTriangle size={22} />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900">Cambios sin guardar</h4>
                  <p className="text-sm text-slate-600 mt-1">
                    Tienes cambios sin guardar en{" "}
                    <strong>{procesosTabRef.current?.getCurrentTitle() || "Procesos Académicos"}</strong>.
                    ¿Deseas guardar los cambios o descartar todos antes de salir de esta pestaña?
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingAdminTab(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    procesosTabRef.current?.discardChanges();
                    setProcesosDirty(false);
                    const target = pendingAdminTab;
                    setPendingAdminTab(null);
                    setActiveTab(target);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs sm:text-sm font-semibold transition cursor-pointer"
                >
                  Descartar todos
                </button>
                <button
                  type="button"
                  disabled={savingProcesosOnExit}
                  onClick={async () => {
                    setSavingProcesosOnExit(true);
                    const ok = await procesosTabRef.current?.saveCurrent();
                    setSavingProcesosOnExit(false);
                    if (ok) {
                      setProcesosDirty(false);
                      const target = pendingAdminTab;
                      setPendingAdminTab(null);
                      setActiveTab(target);
                    } else {
                      setPendingAdminTab(null);
                    }
                  }}
                  className="px-5 py-2.5 rounded-xl bg-accent-700 hover:bg-accent-800 disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {savingProcesosOnExit && <Loader2 size={14} className="animate-spin" />}
                  <span>Guardar cambios</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* REPLACE IMAGE MODAL (Select from public/ or Upload)   */}
        {/* ---------------------------------------------------- */}
        {replaceModalItem && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-white">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <UploadCloud className="text-accent-700" size={22} />
                    Reemplazar Imagen: <span className="text-accent-700 font-semibold">{replaceModalItem.name}</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Selecciona una imagen existente en la galería o sube un archivo nuevo.
                  </p>
                </div>
                <button
                  onClick={() => setReplaceModalItem(null)}
                  className="text-slate-400 hover:text-slate-800 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Proporción & Dimensiones Recomendadas */}
              {replaceModalItem.aspectRatio && (
                <div className="mx-6 mt-4 p-3 rounded-xl bg-accent-50/80 border border-accent-200/80 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-accent-900">Proporción recomendada:</span>
                    <span className="px-2 py-0.5 rounded-md bg-white border border-accent-300 font-bold text-accent-950 shadow-2xs">
                      {replaceModalItem.aspectRatio}
                    </span>
                  </div>
                  {replaceModalItem.dimensions && (
                    <div className="text-slate-600 font-medium">
                      Dimensión sugerida: <strong className="text-slate-900 font-semibold">{replaceModalItem.dimensions}</strong>
                    </div>
                  )}
                </div>
              )}

              {/* Mode Tabs */}
              <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-3 gap-2">
                <button
                  type="button"
                  onClick={() => setReplaceModalTab("picker")}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-semibold border-b-2 transition cursor-pointer ${replaceModalTab === "picker"
                    ? "border-accent-700 bg-white text-accent-700 shadow-xs"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                  <Folder size={15} />
                  <span>Galería de Imágenes</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReplaceModalTab("upload")}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-semibold border-b-2 transition cursor-pointer ${replaceModalTab === "upload"
                    ? "border-accent-700 bg-white text-accent-700 shadow-xs"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                  <UploadCloud size={15} />
                  <span>Subir Archivo desde tu Equipo</span>
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto flex-1 space-y-4 bg-white">
                {replaceModalTab === "picker" ? (
                  /* TAB 1: PICK FROM SUPABASE */
                  <div className="space-y-4">
                    {/* Filters & Search */}
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {["all", ...availableFolders].map((fld) => (
                          <button
                            key={fld}
                            type="button"
                            onClick={() => setPickerFolder(fld)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${pickerFolder === fld
                              ? "bg-accent-700 text-white font-semibold shadow-xs"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200"
                              }`}
                          >
                            {fld === "all" ? "Todas las Carpetas" : fld}
                          </button>
                        ))}
                      </div>

                      <div className="sm:ml-auto relative w-full sm:w-60">
                        <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Buscar imagen..."
                          value={pickerSearch}
                          onChange={(e) => setPickerSearch(e.target.value)}
                          className="w-full bg-white border border-slate-300 text-slate-800 text-xs rounded-xl pl-9 pr-3 py-2 focus:border-accent-700 focus:ring-1 focus:ring-accent-700/20 outline-none"
                        />
                      </div>
                    </div>

                    {/* Image Grid Selector */}
                    {publicImages.length === 0 ? (
                      <div className="text-center py-12 text-slate-500 text-xs">
                        Cargando imágenes...
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 max-h-80 overflow-y-auto p-1">
                        {publicImages
                          .filter((img) => {
                            const matchFld = pickerFolder === "all" || img.folder === pickerFolder;
                            const cleanFileName = getFileName(img.relativePath).toLowerCase();
                            const query = pickerSearch.trim().toLowerCase();
                            const matchSrc =
                              query === "" ||
                              img.name.toLowerCase().includes(query) ||
                              cleanFileName.includes(query) ||
                              img.folder.toLowerCase().includes(query);
                            return matchFld && matchSrc;
                          })
                          .map((img) => {
                            const isSelected = selectedPublicImagePath === img.relativePath;
                            return (
                              <button
                                key={`${img.relativePath}-${img.name}`}
                                type="button"
                                onClick={() => setSelectedPublicImagePath(img.relativePath)}
                                className={`relative group bg-white border rounded-xl overflow-hidden p-2 text-left transition cursor-pointer flex flex-col justify-between h-36 ${isSelected
                                  ? "border-accent-700 ring-2 ring-accent-700/30 bg-accent-50/50 shadow-md"
                                  : "border-slate-200 hover:border-slate-300 hover:shadow-xs"
                                  }`}
                              >
                                <div className="h-20 w-full flex items-center justify-center bg-slate-100 rounded-lg border border-slate-200 overflow-hidden">
                                  <img
                                    src={img.relativePath}
                                    alt={img.name}
                                    className="max-h-full max-w-full object-contain"
                                    onError={(e) => {
                                      (e.target as HTMLElement).style.display = "none";
                                    }}
                                  />
                                </div>
                                <div className="mt-1.5 space-y-0.5">
                                  <p className="text-[11px] font-semibold text-slate-800 truncate">{img.name}</p>
                                  <p className="text-[9px] text-slate-500 truncate font-mono">{getFileName(img.relativePath)}</p>
                                </div>
                                {isSelected && (
                                  <div className="absolute top-2 right-2 bg-accent-700 text-white rounded-full p-1 shadow-md">
                                    <Check size={12} />
                                  </div>
                                )}
                              </button>
                            );
                          })}
                      </div>
                    )}
                  </div>
                ) : (
                  /* TAB 2: UPLOAD FROM DEVICE */
                  <div className="py-6 space-y-4">
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files?.[0];
                        if (file && replaceModalItem) {
                          handleReplaceFile(replaceModalItem.path, file, replaceModalItem.name);
                        }
                      }}
                      className="border-2 border-dashed border-slate-300 hover:border-accent-700 rounded-2xl p-10 text-center bg-slate-50 hover:bg-slate-100/50 transition cursor-pointer group"
                    >
                      <UploadCloud size={40} className="mx-auto mb-3 text-accent-700 group-hover:scale-110 transition" />
                      <p className="text-sm font-semibold text-slate-900">Haz clic o arrastra un archivo desde tu equipo</p>
                      <p className="text-xs text-slate-500 mt-1">Formatos soportados: PNG, JPG, WEBP, SVG</p>

                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file && replaceModalItem) {
                            handleReplaceFile(replaceModalItem.path, file, replaceModalItem.name);
                            e.target.value = "";
                          }
                        }}
                        className="hidden"
                        id="replace-modal-file-input"
                      />
                      <label
                        htmlFor="replace-modal-file-input"
                        className="mt-4 inline-block px-4 py-2 bg-accent-700 hover:bg-accent-800 text-white text-xs font-semibold rounded-xl transition cursor-pointer shadow-xs"
                      >
                        Examinar Archivos
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  {selectedPublicImagePath ? (
                    <span className="text-emerald-700 font-semibold truncate max-w-md block">
                      Seleccionado: <span className="font-mono">{getFileName(selectedPublicImagePath)}</span>
                    </span>
                  ) : (
                    "Selecciona una imagen para continuar"
                  )}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setReplaceModalItem(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-200/80 hover:bg-slate-200 transition cursor-pointer"
                  >
                    Cancelar
                  </button>

                  {replaceModalTab === "picker" && (
                    <button
                      type="button"
                      disabled={!selectedPublicImagePath}
                      onClick={() => {
                        if (replaceModalItem && selectedPublicImagePath) {
                          const oldUrl = getImageUrl(replaceModalItem.path);
                          const oldName = getFileName(oldUrl) || getFileName(replaceModalItem.path);
                          setConfirmPreview({
                            targetPath: replaceModalItem.path,
                            itemName: replaceModalItem.name,
                            oldImageUrl: oldUrl,
                            oldFileName: oldName,
                            newImageUrl: selectedPublicImagePath,
                            newFileName: getFileName(selectedPublicImagePath),
                            newStoragePath: "",
                            finalStoragePath: "",
                            newRelPath: selectedPublicImagePath,
                            isTempUploaded: false,
                          });
                          setReplaceModalItem(null);
                        }
                      }}
                      className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-accent-700 hover:bg-accent-800 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer shadow-md shadow-accent-950/20"
                    >
                      Continuar a Previsualización
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* MODAL 2: CONFIRMAR REEMPLAZO DE IMAGEN (PREVIEW)   */}
        {/* ---------------------------------------------------- */}
        {confirmPreview && (
          <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full max-h-[95vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              {/* Header */}
              <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/90">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-700 shrink-0">
                    <RefreshCw size={20} className={isConfirming || isCancelling ? "animate-spin" : ""} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Confirmar Reemplazo de Imagen
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center flex-wrap gap-1">
                      {confirmPreview.itemName && (
                        <span className="font-semibold text-slate-800 mr-1">{confirmPreview.itemName}:</span>
                      )}
                      <span className="font-mono text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">{confirmPreview.oldFileName || getFileName(confirmPreview.targetPath)}</span>
                      <ArrowRight size={12} className="text-slate-400" />
                      <span className="font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">{confirmPreview.newFileName}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCancelReplacement}
                  disabled={isConfirming || isCancelling}
                  className="text-slate-400 hover:text-slate-700 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition cursor-pointer disabled:opacity-50"
                  title="Cerrar y descartar nueva imagen"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-5 bg-white">
                <div className="bg-blue-50/80 border border-blue-200/80 rounded-2xl p-3.5 flex items-start gap-3">
                  <AlertCircle size={18} className="text-blue-700 shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-900 leading-relaxed">
                    Compara visualmente la <strong className="font-semibold">imagen anterior</strong> con la <strong className="font-semibold">nueva imagen</strong>. Si decides confirmar, se aplicará el cambio en el sitio web. Si cancelas, la nueva imagen subida será eliminada permanentemente y se conservará la anterior.
                  </p>
                </div>

                {/* Side by side cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Left: Previous Image */}
                  <div className="border border-slate-200 bg-slate-50/70 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                        Imagen Anterior
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">Actual</span>
                    </div>

                    <div className="h-48 w-full bg-white rounded-xl border border-slate-200 flex items-center justify-center p-2 overflow-hidden shadow-inner">
                      {confirmPreview.oldImageUrl ? (
                        <img
                          src={confirmPreview.oldImageUrl}
                          alt="Imagen anterior"
                          className="max-h-full max-w-full object-contain"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="text-center text-slate-400 text-xs">
                          <FileImage size={32} className="mx-auto mb-1 opacity-50" />
                          <span>Sin imagen previa</span>
                        </div>
                      )}
                    </div>

                    <div className="bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                      <span className="text-[10px] text-slate-500 block">Archivo actual:</span>
                      <span className="text-xs font-mono font-medium text-slate-700 truncate block" title={confirmPreview.oldFileName}>
                        {confirmPreview.oldFileName || getFileName(confirmPreview.targetPath)}
                      </span>
                    </div>
                  </div>

                  {/* Right: New Image */}
                  <div className="border border-emerald-200 bg-emerald-50/30 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                        Nueva Imagen
                      </span>
                      <span className="text-[10px] text-emerald-700 font-semibold">Por aplicar</span>
                    </div>

                    <div className="h-48 w-full bg-white rounded-xl border border-emerald-200 flex items-center justify-center p-2 overflow-hidden shadow-inner ring-2 ring-emerald-500/20">
                      <img
                        src={confirmPreview.newImageUrl}
                        alt="Nueva imagen"
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = "none";
                        }}
                      />
                    </div>

                    <div className="bg-white px-2.5 py-1.5 rounded-lg border border-emerald-200">
                      <span className="text-[10px] text-emerald-700 block font-medium">Archivo nuevo:</span>
                      <span className="text-xs font-mono font-semibold text-slate-900 truncate block" title={confirmPreview.newFileName}>
                        {confirmPreview.newFileName}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleCancelReplacement}
                  disabled={isConfirming || isCancelling}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isCancelling ? (
                    <>
                      <RefreshCw size={13} className="animate-spin" />
                      <span>Cancelando y borrando nueva imagen...</span>
                    </>
                  ) : (
                    <>
                      <X size={15} />
                      <span>Cancelar y Mantener Anterior</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleConfirmReplacement}
                  disabled={isConfirming || isCancelling}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 transition cursor-pointer shadow-md shadow-emerald-950/20 flex items-center gap-2 disabled:opacity-50"
                >
                  {isConfirming ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Confirmando reemplazo...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      <span>Confirmar y Reemplazar</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>





      {/* ---------------------------------------------------- */}
      {/* MODAL 3: UPLOAD NEW IMAGE (SUBIR NUEVA IMAGEN)       */}
      {/* ---------------------------------------------------- */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Plus size={18} className="text-accent-700" />
                Subir Nueva Imagen
              </h3>
              <button
                onClick={() => setUploadModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUploadNewSubmit} className="space-y-4">
              {/* Folder Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Categoría / Carpeta de Destino
                </label>
                <select
                  value={newImageFolder}
                  onChange={(e) => setNewImageFolder(e.target.value)}
                  className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl px-4 py-3 outline-none focus:border-accent-700 focus:ring-2 focus:ring-accent-700/20"
                >
                  <option value="/">/ (Directorio Principal)</option>
                  {availableFolders.filter((f) => f !== "/").map((folder) => (
                    <option key={folder} value={folder}>
                      {folder}
                    </option>
                  ))}
                </select>
              </div>

              {/* Custom Filename (Optional) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Nombre Personalizado del Archivo (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="ejemplo: mi-nueva-foto.png (Si se deja vacío usará el nombre original)"
                  value={newImageCustomName}
                  onChange={(e) => setNewImageCustomName(e.target.value)}
                  className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl px-4 py-2.5 outline-none focus:border-accent-700 focus:ring-2 focus:ring-accent-700/20 font-mono text-xs"
                />
              </div>

              {/* File Dropzone */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Seleccionar Archivo de Imagen
                </label>
                <div
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition ${newImageFile
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-slate-300 hover:border-accent-700 bg-slate-50 hover:bg-slate-100/50"
                    }`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setNewImageFile(file);
                    }}
                    className="hidden"
                  />

                  {newImageFile ? (
                    <div className="space-y-2">
                      <CheckCircle2 size={36} className="mx-auto text-emerald-600" />
                      <span className="block text-xs font-bold text-slate-900">{newImageFile.name}</span>
                      <span className="block text-[10px] text-emerald-700 font-semibold">{formatBytes(newImageFile.size)}</span>
                      <span className="inline-block text-[10px] text-slate-500 underline">Haz clic para cambiar de archivo</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <UploadCloud size={36} className="mx-auto text-accent-700" />
                      <span className="block text-xs font-semibold text-slate-900">Haz clic o arrastra una imagen aquí</span>
                      <span className="block text-[10px] text-slate-500">PNG, JPG, WEBP, SVG, GIF (máx. 10MB)</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={isUploadingNew || !newImageFile}
                  className="px-5 py-2.5 bg-accent-700 hover:bg-accent-800 text-white rounded-xl text-xs font-semibold shadow-md shadow-accent-950/20 transition disabled:opacity-50 flex items-center gap-2"
                >
                  {isUploadingNew && <RefreshCw size={14} className="animate-spin" />}
                  <span>{isUploadingNew ? "Subiendo..." : "Subir Imagen"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* NOTICIA CREATE / EDIT MODAL                          */}
      {/* ---------------------------------------------------- */}
      {noticiaModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-accent-50 border border-accent-200 flex items-center justify-center text-accent-700">
                  <Newspaper size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {isEditingExisting ? "Editar Noticia" : "Crear Nueva Noticia"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Completa o edita los campos que se publicarán en el portal de CEPRUNSA.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setNoticiaModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body / Scrollable Form */}
            <form onSubmit={handleSaveNoticiaSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* AUTOCOMPLETE BOX AT TOP */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-accent-50/70 to-primary-50/50 border border-accent-200/70 space-y-2">
                <label className="block text-xs font-bold text-accent-900 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-accent-600" />
                  <span>Autocompletar formulario desde una URL web</span>
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={scrapeUrlInput}
                    onChange={(e) => setScrapeUrlInput(e.target.value)}
                    placeholder="https://www.unsa.edu.pe/..."
                    className="flex-1 bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-600"
                  />
                  <button
                    type="button"
                    onClick={() => handleImportFromUrl(scrapeUrlInput)}
                    disabled={isScraping || !scrapeUrlInput.trim()}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-accent-700 hover:bg-accent-800 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-xs transition cursor-pointer shrink-0"
                  >
                    {isScraping ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    <span>{isScraping ? "Extrayendo..." : "Autocompletar"}</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Al presionar &ldquo;Autocompletar&rdquo; el backend analizará las etiquetas Open Graph y párrafos para llenar los campos a continuación.
                </p>
              </div>

              {/* Form fields */}
              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Título de la Noticia <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingNoticia.title || ""}
                    onChange={(e) => setEditingNoticia({ ...editingNoticia, title: e.target.value })}
                    placeholder="Ej. Reconocen a campeones de concurso nacional de litigación oral"
                    className="w-full bg-white border border-slate-300 text-slate-900 text-sm font-semibold rounded-xl px-3.5 py-2.5 focus:border-accent-700 focus:ring-1 focus:ring-accent-700 outline-none"
                  />
                </div>

                {/* Subtitle */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Subtítulo o Bajada (Opcional)
                  </label>
                  <input
                    type="text"
                    value={editingNoticia.subtitle || ""}
                    onChange={(e) => setEditingNoticia({ ...editingNoticia, subtitle: e.target.value })}
                    placeholder="Ej. Estudiantes agustinos vencieron a más de 30 delegaciones universitarias"
                    className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl px-3.5 py-2.5 focus:border-accent-700 focus:ring-1 focus:ring-accent-700 outline-none"
                  />
                </div>

                {/* Category and Date row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Categoría
                    </label>
                    <select
                      value={editingNoticia.category || "Institucional"}
                      onChange={(e) => setEditingNoticia({ ...editingNoticia, category: e.target.value })}
                      className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl px-3.5 py-2.5 focus:border-accent-700 outline-none"
                    >
                      <option value="Institucional">Institucional</option>
                      <option value="Admisión">Admisión</option>
                      <option value="Académico">Académico</option>
                      <option value="Comunicados">Comunicados</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Fecha de Publicación
                    </label>
                    <input
                      type="text"
                      value={editingNoticia.date || ""}
                      onChange={(e) => setEditingNoticia({ ...editingNoticia, date: e.target.value })}
                      placeholder="Ej. 22 de Octubre de 2026"
                      className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl px-3.5 py-2.5 focus:border-accent-700 outline-none"
                    />
                  </div>
                </div>

                {/* Featured toggle */}
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <input
                    type="checkbox"
                    id="noticia-featured-check"
                    checked={Boolean(editingNoticia.featured)}
                    onChange={(e) => setEditingNoticia({ ...editingNoticia, featured: e.target.checked })}
                    className="h-4 w-4 rounded text-accent-700 focus:ring-accent-600 cursor-pointer"
                  />
                  <label htmlFor="noticia-featured-check" className="text-xs font-semibold text-slate-700 cursor-pointer select-none">
                    Marcar como noticia destacada (Aparecerá en el banner principal superior de Noticias)
                  </label>
                </div>

                {/* Image section with preview & upload */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold text-slate-700">
                    Imagen de Portada
                  </label>

                  {/* Preview box */}
                  {editingNoticia.imageUrl ? (
                    <div className="relative h-44 rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 group">
                      <img
                        src={editingNoticia.imageUrl}
                        alt="Previsualización"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/images/home/home_image.jpeg";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setEditingNoticia({ ...editingNoticia, imageUrl: "" })}
                        className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black text-white rounded-full transition"
                        title="Quitar imagen"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="h-32 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 bg-slate-50">
                      <FileImage size={28} className="mb-1 text-slate-300" />
                      <span className="text-xs font-medium">Sin imagen seleccionada</span>
                    </div>
                  )}

                  {/* Image URL input & upload button */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={editingNoticia.imageUrl || ""}
                      onChange={(e) => setEditingNoticia({ ...editingNoticia, imageUrl: e.target.value })}
                      placeholder="URL de la imagen (ej. https://... o /images/...)"
                      className="flex-1 bg-white border border-slate-300 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 focus:border-accent-700 outline-none"
                    />

                    <input
                      type="file"
                      ref={noticiaFileInputRef}
                      onChange={handleUploadNoticiaImageFile}
                      accept="image/*"
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => noticiaFileInputRef.current?.click()}
                      disabled={isUploadingNoticiaImg}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition cursor-pointer shrink-0"
                    >
                      {isUploadingNoticiaImg ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                      <span>{isUploadingNoticiaImg ? "Subiendo..." : "Subir archivo"}</span>
                    </button>
                  </div>
                </div>

                {/* Summary / Content */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Resumen / Contenido de la Noticia <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={editingNoticia.summary || ""}
                    onChange={(e) => setEditingNoticia({ ...editingNoticia, summary: e.target.value })}
                    placeholder="Escribe el resumen o contenido completo de la noticia..."
                    className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-xl p-3.5 focus:border-accent-700 focus:ring-1 focus:ring-accent-700 outline-none resize-y"
                  />
                </div>

                {/* Source URL */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    URL de la Fuente Original (Enlace a UNSA o portal de origen)
                  </label>
                  <input
                    type="url"
                    value={editingNoticia.sourceUrl || ""}
                    onChange={(e) => setEditingNoticia({ ...editingNoticia, sourceUrl: e.target.value })}
                    placeholder="https://www.unsa.edu.pe/noticia-completa..."
                    className="w-full bg-white border border-slate-300 text-slate-900 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 focus:border-accent-700 outline-none"
                  />
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setNoticiaModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm transition cursor-pointer"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={isSavingNoticia}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-accent-700 hover:bg-accent-800 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm shadow-md shadow-accent-950/20 transition cursor-pointer"
                >
                  {isSavingNoticia ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  <span>{isSavingNoticia ? "Guardando..." : "Guardar en Supabase"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
