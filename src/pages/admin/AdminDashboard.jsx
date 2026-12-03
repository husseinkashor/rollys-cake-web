import { useState, useEffect, useMemo } from "react";
import { 
  ShoppingBag, Clock, Activity, CheckCircle2, DollarSign, Search, Lock, 
  LogOut, RefreshCw, Trash2, Phone, Calendar, User, CakeSlice, MapPin, 
  AlertCircle, FileText, Check, X, HelpCircle, Plus, Edit,
  Mail, Users, Image as ImageIcon, Sparkles, Layers, Tag, MailOpen, Download, BarChart3
} from "lucide-react";
import { api, resolveAssetUrl } from "../../utils/api.js";
import { formatCurrency } from "../../utils/whatsapp.js";

function exportToCsv(filename, headers, rows) {
  const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const csvContent = [
    headers.map(escapeCell).join(","),
    ...rows.map((r) => r.map(escapeCell).join(","))
  ].join("\r\n");
  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Format date into a gorgeous Arabic format
function formatDate(isoString) {
  if (!isoString) return "";
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat("ar-EG", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(date);
  } catch (e) {
    return isoString;
  }
}

// Database status definitions mapped to UI
const DB_STATUSES = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  IN_PROGRESS: "In Progress",
  READY: "Ready",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled"
};

const statusLabels = {
  [DB_STATUSES.PENDING]: "قيد الانتظار",
  [DB_STATUSES.CONFIRMED]: "تم التأكيد",
  [DB_STATUSES.IN_PROGRESS]: "تحت التحضير",
  [DB_STATUSES.READY]: "جاهز للاستلام",
  [DB_STATUSES.DELIVERED]: "تم التوصيل",
  [DB_STATUSES.CANCELLED]: "ملغي"
};

const statusStyles = {
  [DB_STATUSES.PENDING]: {
    badge: "bg-amber-50 text-amber-700 border-amber-100",
    select: "border-amber-200 focus:ring-amber-500 text-amber-700 bg-amber-50/50",
    dot: "bg-amber-400"
  },
  [DB_STATUSES.CONFIRMED]: {
    badge: "bg-sky-50 text-sky-700 border-sky-100",
    select: "border-sky-200 focus:ring-sky-500 text-sky-700 bg-sky-50/50",
    dot: "bg-sky-400"
  },
  [DB_STATUSES.IN_PROGRESS]: {
    badge: "bg-purple-50 text-purple-700 border-purple-100",
    select: "border-purple-200 focus:ring-purple-500 text-purple-700 bg-purple-50/50",
    dot: "bg-purple-400"
  },
  [DB_STATUSES.READY]: {
    badge: "bg-blue-50 text-blue-700 border-blue-100",
    select: "border-blue-200 focus:ring-blue-500 text-blue-700 bg-blue-50/50",
    dot: "bg-blue-400"
  },
  [DB_STATUSES.DELIVERED]: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-100",
    select: "border-emerald-200 focus:ring-emerald-500 text-emerald-700 bg-emerald-50/50",
    dot: "bg-emerald-500"
  },
  [DB_STATUSES.CANCELLED]: {
    badge: "bg-rose-50 text-rose-700 border-rose-100",
    select: "border-rose-200 focus:ring-rose-500 text-rose-700 bg-rose-50/50",
    dot: "bg-rose-400"
  }
};

export default function AdminDashboard() {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState("admin@rollyscake.com");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);
  const [adminUser, setAdminUser] = useState(null);

  // Entities states
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [priceOptions, setPriceOptions] = useState([]);
  const [addons, setAddons] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [messages, setMessages] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [newAdminForm, setNewAdminForm] = useState({ full_name: "", email: "", password: "", role: "admin" });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "" });
  const [adminActionMsg, setAdminActionMsg] = useState("");
  const [stats, setStats] = useState({ total: 0, pending: 0, preparing: 0, completed: 0, revenue: 0 });

  // Navigation and filtering
  const [activeMenu, setActiveMenu] = useState("dashboard"); // dashboard, orders, categories, products, priceOptions, addons, gallery, messages, customers
  const [activeOrderTab, setActiveOrderTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingData, setLoadingData] = useState(false);

  // Modals & CRUD UI states
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedOrderIds, setSelectedOrderIds] = useState([]);
  const [bulkStatus, setBulkStatus] = useState("Confirmed");
  const [editingOrder, setEditingOrder] = useState(false);
  const [orderEditForm, setOrderEditForm] = useState({ final_price: "", notes: "", delivery_address: "", event_date: "" });
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [showModal, setShowModal] = useState(null); // add-category, edit-category, add-product...
  const [modalData, setModalData] = useState({});
  const [modalError, setModalError] = useState("");
  const [modalSubmitting, setModalSubmitting] = useState(false);

  // Check auth state on mount
  useEffect(() => {
    const authState = sessionStorage.getItem("rollys_admin_auth");
    if (authState === "true") {
      setIsAuthenticated(true);
      const user = sessionStorage.getItem("rollys_admin_user");
      if (user) setAdminUser(JSON.parse(user));
      loadAllData();
    }
  }, []);

  // Fetch all database records
  const loadAllData = async () => {
    setLoadingData(true);
    try {
      // 1. Dashboard Stats
      const statsRes = await api.fetchDashboardStats();
      if (statsRes.success && statsRes.stats) {
        setStats(statsRes.stats);
      }

      // 2. Orders
      const ordersRes = await api.fetchAdminOrders();
      if (ordersRes.success && ordersRes.orders) {
        setOrders(ordersRes.orders);
      }

      // 3. Categories
      const catRes = await api.fetchAdminCategories();
      if (catRes.success && catRes.categories) {
        setCategories(catRes.categories);
      }

      // 4. Products
      const prodRes = await api.fetchAdminProducts();
      if (prodRes.success && prodRes.products) {
        setProducts(prodRes.products);
      }

      // 5. Price Options
      const priceRes = await api.fetchAdminPriceOptions();
      if (priceRes.success && priceRes.priceOptions) {
        setPriceOptions(priceRes.priceOptions);
      }

      // 6. Add-ons
      const addonsRes = await api.fetchAdminAddons();
      if (addonsRes.success && addonsRes.addons) {
        setAddons(addonsRes.addons);
      }

      // 7. Gallery Images
      const galRes = await api.fetchAdminGallery();
      if (galRes.success && galRes.galleryImages) {
        setGallery(galRes.galleryImages);
      }

      // 8. Messages
      const msgRes = await api.fetchAdminMessages();
      if (msgRes.success && msgRes.messages) {
        setMessages(msgRes.messages);
      }

      // 9. Customers
      const custRes = await api.fetchAdminCustomers();
      if (custRes.success && custRes.customers) {
        setCustomers(custRes.customers);
      }

      // 10. Admin Users
      const adminsRes = await api.fetchAdminUsers();
      if (adminsRes.success && adminsRes.admins) {
        setAdminUsers(adminsRes.admins);
      }

    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoading(true);
    try {
      const res = await api.adminLogin(email, password);
      if (res.success) {
        setIsAuthenticated(true);
        setAdminUser(res.admin);
        loadAllData();
      }
    } catch (err) {
      setLoginError(err.message || "البريد الإلكتروني أو كلمة المرور غير صحيحة!");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    api.adminLogout();
    setIsAuthenticated(false);
    setAdminUser(null);
  };

  // Order status update handler
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await api.updateOrderStatus(orderId, newStatus, "تم التحديث عبر لوحة التحكم");
      if (res.success) {
        loadAllData();
        if (selectedOrder && selectedOrder.order_id === orderId) {
          // Refresh open order details view
          const detailsRes = await api.fetchAdminOrderById(orderId);
          if (detailsRes.success && detailsRes.order) {
            setSelectedOrder(detailsRes.order);
          }
        }
      }
    } catch (err) {
      alert("حدث خطأ أثناء تحديث حالة الطلب: " + err.message);
    }
  };

  // Delete Order Handler
  const handleDeleteOrder = async (orderId) => {
    try {
      const res = await api.deleteOrder(orderId);
      if (res.success) {
        setDeleteConfirmId(null);
        setSelectedOrder(null);
        loadAllData();
      }
    } catch (err) {
      alert("حدث خطأ أثناء حذف الطلب: " + err.message);
    }
  };

  // Click on order to show details
  const viewOrderDetails = async (orderId) => {
    try {
      const res = await api.fetchAdminOrderById(orderId);
      if (res.success && res.order) {
        setSelectedOrder(res.order);
        setEditingOrder(false);
        setOrderEditForm({
          final_price: res.order.final_price ?? res.order.estimated_price ?? "",
          notes: res.order.order_notes || "",
          delivery_address: res.order.delivery_address || "",
          event_date: res.order.event_date ? new Date(res.order.event_date).toISOString().split("T")[0] : ""
        });
      }
    } catch (err) {
      alert("فشل تحميل تفاصيل الطلب: " + err.message);
    }
  };

  const handleSaveOrderDetails = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      const res = await api.updateOrderDetails(selectedOrder.order_id, orderEditForm);
      if (res.success) {
        setEditingOrder(false);
        await loadAllData();
        const refreshed = await api.fetchAdminOrderById(selectedOrder.order_id);
        if (refreshed.success && refreshed.order) setSelectedOrder(refreshed.order);
      }
    } catch (err) {
      alert("حدث خطأ أثناء حفظ تعديلات الطلب: " + err.message);
    }
  };

  const handleBulkStatusUpdate = async () => {
    if (selectedOrderIds.length === 0) return;
    try {
      const res = await api.bulkUpdateOrderStatus(selectedOrderIds, bulkStatus, "تحديث جماعي عبر لوحة التحكم");
      if (res.success) {
        setSelectedOrderIds([]);
        loadAllData();
      }
    } catch (err) {
      alert("حدث خطأ أثناء التحديث الجماعي: " + err.message);
    }
  };

  const handleExportOrdersCsv = () => {
    exportToCsv(
      `rollys-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      ["كود الطلب", "العميل", "الهاتف", "المناسبة", "موعد التسليم", "الاستلام", "السعر", "الحالة"],
      filteredOrders.map((o) => [
        o.order_code,
        o.customer_name,
        o.customer_phone,
        o.occasion_type,
        o.event_date ? new Date(o.event_date).toLocaleDateString("ar-EG") : "",
        o.delivery_type === "delivery" ? "توصيل" : "استلام",
        o.final_price || o.estimated_price || 0,
        statusLabels[o.status] || o.status
      ])
    );
  };

  // Generic Save Entity Form Handler
  const handleSaveEntity = async (e) => {
    e.preventDefault();
    setModalError("");
    setModalSubmitting(true);
    try {
      let res;
      if (showModal === "add-category") {
        res = await api.createCategory(modalData);
      } else if (showModal === "edit-category") {
        res = await api.updateCategory(modalData.category_id, modalData);
      } else if (showModal === "add-product") {
        res = await api.createProduct(modalData);
      } else if (showModal === "edit-product") {
        res = await api.updateProduct(modalData.product_id, modalData);
      } else if (showModal === "add-priceOption") {
        res = await api.createPriceOption(modalData);
      } else if (showModal === "edit-priceOption") {
        res = await api.updatePriceOption(modalData.price_option_id, modalData);
      } else if (showModal === "add-addon") {
        res = await api.createAddon(modalData);
      } else if (showModal === "edit-addon") {
        res = await api.updateAddon(modalData.addon_id, modalData);
      } else if (showModal === "add-gallery") {
        res = await api.createGalleryImage(modalData);
      } else if (showModal === "edit-gallery") {
        res = await api.updateGalleryImage(modalData.image_id, modalData);
      }

      if (res && res.success) {
        setShowModal(null);
        setModalData({});
        loadAllData();
      }
    } catch (err) {
      setModalError(err.message || "حدث خطأ غير متوقع أثناء الحفظ.");
    } finally {
      setModalSubmitting(false);
    }
  };

  // Delete Entity Handler
  const handleDeleteEntity = async (type, id) => {
    if (!window.confirm("هل أنت متأكد من رغبتك في حذف هذا العنصر نهائياً؟")) return;
    try {
      let res;
      if (type === "category") res = await api.deleteCategory(id);
      else if (type === "product") res = await api.deleteProduct(id);
      else if (type === "priceOption") res = await api.deletePriceOption(id);
      else if (type === "addon") res = await api.deleteAddon(id);
      else if (type === "gallery") res = await api.deleteGalleryImage(id);
      else if (type === "message") res = await api.deleteMessage(id);

      if (res && res.success) {
        loadAllData();
      }
    } catch (err) {
      alert("فشل حذف العنصر: " + err.message);
    }
  };

  // Mark Message Read Handler
  const handleMarkMessageRead = async (id) => {
    try {
      const res = await api.markMessageAsRead(id);
      if (res.success) {
        loadAllData();
      }
    } catch (err) {
      alert("فشل تحديث حالة الرسالة: " + err.message);
    }
  };

  // Memoized Search/Filter on Orders
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = 
        (order.order_code || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (order.customer_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (order.customer_phone || "").includes(searchQuery);

      const matchesTab = activeOrderTab === "All" || order.status === activeOrderTab;
      return matchesSearch && matchesTab;
    });
  }, [orders, searchQuery, activeOrderTab]);

  // UI menu items
  const menuItems = [
    { id: "dashboard", label: "لوحة التحكم", icon: Activity },
    { id: "orders", label: "الطلبات", icon: ShoppingBag, badge: stats.pending > 0 ? stats.pending : null },
    { id: "categories", label: "التصنيفات", icon: Layers },
    { id: "products", label: "المنتجات", icon: CakeSlice },
    { id: "priceOptions", label: "أسعار المنيو", icon: Tag },
    { id: "addons", label: "الإضافات", icon: Sparkles },
    { id: "gallery", label: "معرض الصور", icon: ImageIcon },
    { id: "messages", label: "الرسائل الاستفسارية", icon: Mail, badge: messages.filter(m => !m.is_read).length > 0 ? messages.filter(m => !m.is_read).length : null },
    { id: "customers", label: "قائمة العملاء", icon: Users },
    { id: "admins", label: "حسابات الإدارة", icon: Lock },
  ];

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-cream/70 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full rounded-2xl border border-white bg-white/90 p-8 shadow-soft text-center backdrop-blur-md">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blush-100 text-blush-500 shadow-inner">
            <Lock size={28} />
          </div>

          <h2 className="text-3xl font-extrabold text-cocoa mb-2 font-display">لوحة تحكم Rolly’s</h2>
          <p className="text-sm font-bold text-cocoa/55 mb-6">يرجى تسجيل الدخول للوصول لقاعدة البيانات والإدارة</p>

          <form onSubmit={handleLogin} className="space-y-4 text-right">
            <div>
              <label className="block text-xs font-black text-cocoa/75 mb-2 mr-1">البريد الإلكتروني</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@rollyscake.com"
                className="w-full rounded-xl border border-blush-200 bg-white px-4 py-3 text-base font-bold text-cocoa shadow-sm focus:border-blush-500 focus:outline-none transition"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-black text-cocoa/75 mb-2 mr-1">كلمة المرور</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-blush-200 bg-white px-4 py-3 text-base font-bold tracking-widest text-cocoa shadow-sm focus:border-blush-500 focus:outline-none transition"
                required
              />
            </div>

            {loginError && (
              <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-100 p-3 text-xs font-bold text-rose-600 animate-shake">
                <AlertCircle size={15} className="shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-cocoa py-4 text-base font-extrabold text-white shadow-soft transition hover:bg-blush-600 focus:ring-4 focus:ring-blush-200 focus:outline-none disabled:bg-cocoa/50"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                "تسجيل الدخول"
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream/30 flex flex-col lg:flex-row-reverse" dir="rtl">
      
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-72 shrink-0 bg-white border-l border-blush-100 p-5 flex flex-col justify-between shadow-soft">
        <div>
          {/* Logo */}
          <div className="flex items-center gap-3 border-b border-blush-100 pb-4 mb-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blush-100 text-blush-500 shadow-sm">
              <ShoppingBag size={22} />
            </span>
            <div className="text-right">
              <h1 className="text-xl font-extrabold text-cocoa font-display">روليز كيك</h1>
              <p className="text-[10px] font-extrabold text-cocoa/50 mt-0.5">مركز التحكم والإدارة • متصل</p>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="flex flex-col gap-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveMenu(item.id);
                    setSearchQuery("");
                  }}
                  className={`w-full flex items-center justify-between rounded-xl px-4 py-3 text-sm font-extrabold transition-all ${
                    isActive
                      ? "bg-blush-500 text-white shadow-soft"
                      : "text-cocoa/75 hover:bg-cream/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`px-2 py-0.5 text-[10px] font-black rounded-full ${
                      isActive ? "bg-white text-blush-500" : "bg-rose-500 text-white"
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Profile and Logout */}
        <div className="mt-8 border-t border-blush-50 pt-4 flex items-center justify-between">
          <div className="text-right">
            <p className="text-xs font-black text-cocoa/70">{adminUser?.full_name || "مشرف النظام"}</p>
            <p className="text-[10px] font-bold text-cocoa/40 capitalize">{adminUser?.role || "Admin"}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-500 hover:text-rose-700 rounded-full transition shadow-sm"
            title="تسجيل خروج"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-h-screen">
        
        {/* Top Header Row */}
        <div className="flex items-center justify-between border-b border-blush-100 pb-4 mb-6">
          <div className="text-right">
            <h2 className="text-2xl font-black text-cocoa">
              {activeMenu === "dashboard" && "لوحة تحكم النشاط"}
              {activeMenu === "orders" && "قائمة الطلبات"}
              {activeMenu === "categories" && "إدارة أقسام المنيو"}
              {activeMenu === "products" && "إدارة قائمة المنتجات"}
              {activeMenu === "priceOptions" && "تعديل أسعار وتفاصيل الأحجام"}
              {activeMenu === "addons" && "إدارة الإضافات الإضافية"}
              {activeMenu === "gallery" && "معرض صور التصميمات"}
              {activeMenu === "messages" && "الرسائل الواردة والاستفسارات"}
              {activeMenu === "customers" && "سجل العملاء النشطين"}
              {activeMenu === "admins" && "إدارة حسابات المشرفين وكلمة المرور"}
            </h2>
            <p className="text-xs font-bold text-cocoa/50 mt-1">تحديث وتعديل فوري متصل مباشرة بقاعدة البيانات</p>
          </div>

          <button
            onClick={loadAllData}
            disabled={loadingData}
            className="flex items-center gap-2 border border-blush-100 bg-white hover:bg-blush-50 rounded-xl px-4 py-2.5 text-xs font-extrabold text-cocoa shadow-sm transition disabled:opacity-50"
          >
            <RefreshCw size={14} className={loadingData ? "animate-spin" : ""} />
            <span>تحديث البيانات</span>
          </button>
        </div>

        {/* LOADING INDICATOR */}
        {loadingData && (
          <div className="mb-6 flex items-center justify-center p-6 border border-blush-100 rounded-xl bg-white/40">
            <div className="w-6 h-6 border-2 border-blush-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-xs font-extrabold text-cocoa/70 mr-3">جاري جلب أحدث السجلات والمقاييس من الخادم...</span>
          </div>
        )}

        {/* 1. DASHBOARD OVERVIEW TAB */}
        {activeMenu === "dashboard" && (
          <div className="space-y-6 animate-fade-in">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="rounded-2xl border border-white bg-white/80 p-4 shadow-sm text-right flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cocoa/10 text-cocoa shrink-0 shadow-inner">
                  <ShoppingBag size={20} />
                </span>
                <div>
                  <p className="text-[10px] font-black text-cocoa/50">إجمالي الطلبات</p>
                  <p className="text-xl font-black text-cocoa mt-0.5">{stats.total}</p>
                </div>
              </div>
              <div className="rounded-2xl border border-white bg-white/80 p-4 shadow-sm text-right flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-amber-700 shrink-0">
                  <Clock size={20} className="animate-pulse" />
                </span>
                <div>
                  <p className="text-[10px] font-black text-cocoa/50">في الانتظار</p>
                  <p className="text-xl font-black text-amber-700 mt-0.5">{stats.pending}</p>
                </div>
              </div>
              <div className="rounded-2xl border border-white bg-white/80 p-4 shadow-sm text-right flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 text-purple-700 shrink-0">
                  <Activity size={20} />
                </span>
                <div>
                  <p className="text-[10px] font-black text-cocoa/50">قيد التحضير</p>
                  <p className="text-xl font-black text-purple-700 mt-0.5">{stats.preparing}</p>
                </div>
              </div>
              <div className="rounded-2xl border border-white bg-white/80 p-4 shadow-sm text-right flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 shrink-0">
                  <CheckCircle2 size={20} />
                </span>
                <div>
                  <p className="text-[10px] font-black text-cocoa/50">طلبات منتهية</p>
                  <p className="text-xl font-black text-emerald-700 mt-0.5">{stats.completed}</p>
                </div>
              </div>
              <div className="rounded-2xl border border-white bg-white/80 p-4 shadow-sm text-right flex items-center gap-3 col-span-2 md:col-span-1">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-yellow-100 text-yellow-700 shrink-0">
                  <DollarSign size={20} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-black text-cocoa/50">المبيعات الإجمالية</p>
                  <p className="text-base font-black text-emerald-800 mt-0.5 truncate" title={formatCurrency(stats.revenue)}>
                    {formatCurrency(stats.revenue)}
                  </p>
                </div>
              </div>
            </div>

            {/* Analytics & Status Breakdown */}
            <div className="rounded-2xl border border-white bg-white/80 p-5 shadow-soft text-right">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-blush-50 pb-3">
                <h3 className="font-extrabold text-cocoa text-lg flex items-center gap-2">
                  <BarChart3 size={18} className="text-blush-500" /> تحليل حالات الطلبات والمبيعات
                </h3>
                {stats.expectedRevenue !== undefined && (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
                    إجمالي المبيعات المتوقعة (غير الملغية): {formatCurrency(stats.expectedRevenue)}
                  </span>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(stats.statusBreakdown || Object.values(DB_STATUSES).map((s) => ({
                  key: s,
                  label: statusLabels[s],
                  count: orders.filter((o) => o.status === s).length,
                  color: "#cf5f89"
                }))).map((item) => {
                  const pct = stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
                  return (
                    <div key={item.key} className="rounded-xl bg-cream/40 p-3 border border-blush-50">
                      <div className="flex items-center justify-between text-xs font-extrabold text-cocoa mb-1.5">
                        <span>{item.label}</span>
                        <span>{item.count} ({pct}%)</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-white overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: item.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Split layout for recent items */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Recent Orders */}
              <div className="rounded-2xl border border-white bg-white/80 p-5 shadow-soft text-right">
                <div className="flex items-center justify-between mb-4 border-b border-blush-50 pb-3">
                  <button onClick={() => setActiveMenu("orders")} className="text-xs font-black text-blush-500 hover:underline">عرض الكل</button>
                  <h3 className="font-extrabold text-cocoa text-lg flex items-center gap-2">
                    <ShoppingBag size={18} className="text-blush-500" /> أحدث الطلبات المستلمة
                  </h3>
                </div>
                <div className="space-y-3">
                  {orders.slice(0, 5).map(o => (
                    <div key={o.order_id} onClick={() => viewOrderDetails(o.order_id)} className="p-3 bg-cream/30 hover:bg-cream/60 border border-blush-50 rounded-xl transition cursor-pointer flex justify-between items-center">
                      <span className={`text-[10px] font-black border px-2 py-1 rounded-full ${statusStyles[o.status]?.badge}`}>
                        {statusLabels[o.status]}
                      </span>
                      <div className="text-right">
                        <strong className="text-sm font-extrabold text-cocoa">{o.customer_name}</strong>
                        <p className="text-[11px] font-bold text-cocoa/50 mt-0.5">{o.order_code} • {formatDate(o.order_created_at)}</p>
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && <p className="text-center text-cocoa/40 py-8 font-bold">لا توجد طلبات جديدة حالياً.</p>}
                </div>
              </div>

              {/* Recent Messages */}
              <div className="rounded-2xl border border-white bg-white/80 p-5 shadow-soft text-right">
                <div className="flex items-center justify-between mb-4 border-b border-blush-50 pb-3">
                  <button onClick={() => setActiveMenu("messages")} className="text-xs font-black text-blush-500 hover:underline">عرض الكل</button>
                  <h3 className="font-extrabold text-cocoa text-lg flex items-center gap-2">
                    <Mail size={18} className="text-blush-500" /> آخر رسائل العملاء
                  </h3>
                </div>
                <div className="space-y-3">
                  {messages.slice(0, 5).map(m => (
                    <div key={m.message_id} onClick={() => setActiveMenu("messages")} className={`p-3 border border-blush-50 rounded-xl transition cursor-pointer flex justify-between items-center ${
                      m.is_read ? "bg-cream/20" : "bg-white shadow-sm font-extrabold"
                    }`}>
                      {!m.is_read && <span className="h-2 w-2 bg-rose-500 rounded-full shrink-0"></span>}
                      <div className="text-right flex-1 pr-3">
                        <strong className="text-sm text-cocoa">{m.full_name}</strong>
                        <p className="text-[11px] text-cocoa/50 mt-0.5 truncate max-w-[250px]">{m.message}</p>
                      </div>
                    </div>
                  ))}
                  {messages.length === 0 && <p className="text-center text-cocoa/40 py-8 font-bold">لا توجد رسائل جديدة.</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. ORDERS MANAGEMENT TAB */}
        {activeMenu === "orders" && (
          <div className="space-y-4 animate-fade-in">
            {/* Search and Filters */}
            <div className="rounded-2xl border border-white bg-white/80 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحثي: كود الطلب، اسم العميل، الهاتف..."
                  className="w-full rounded-full border border-blush-100 bg-white/60 pr-10 pl-4 py-2.5 text-sm text-cocoa focus:border-blush-500 focus:outline-none transition"
                />
                <Search size={16} className="absolute right-3.5 top-3.5 text-cocoa/40" />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                <button
                  onClick={() => setActiveOrderTab("All")}
                  className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                    activeOrderTab === "All" ? "bg-blush-500 text-white" : "bg-white/50 border border-blush-100 text-cocoa/75"
                  }`}
                >
                  الكل ({orders.length})
                </button>
                {Object.values(DB_STATUSES).map((status) => (
                  <button
                    key={status}
                    onClick={() => setActiveOrderTab(status)}
                    className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                      activeOrderTab === status ? "bg-blush-500 text-white" : "bg-white/50 border border-blush-100 text-cocoa/75"
                    }`}
                  >
                    {statusLabels[status]} ({orders.filter(o => o.status === status).length})
                  </button>
                ))}
                <button
                  onClick={handleExportOrdersCsv}
                  className="inline-flex items-center gap-1.5 rounded-full bg-cocoa px-4 py-2 text-xs font-extrabold text-white transition hover:bg-blush-500"
                  title="تصدير الطلبات إلى ملف Excel CSV"
                >
                  <Download size={14} /> تصدير CSV
                </button>
              </div>
            </div>

            {selectedOrderIds.length > 0 && (
              <div className="rounded-2xl border border-blush-200 bg-blush-50 p-4 flex flex-wrap items-center justify-between gap-3 animate-fade-in">
                <span className="text-xs font-black text-cocoa">
                  تم تحديد {selectedOrderIds.length} طلبات
                </span>
                <div className="flex items-center gap-2">
                  <select
                    value={bulkStatus}
                    onChange={(e) => setBulkStatus(e.target.value)}
                    className="rounded-full border border-blush-200 bg-white px-3 py-1.5 text-xs font-extrabold text-cocoa"
                  >
                    {Object.values(DB_STATUSES).map((status) => (
                      <option key={status} value={status}>{statusLabels[status]}</option>
                    ))}
                  </select>
                  <button
                    onClick={handleBulkStatusUpdate}
                    className="rounded-full bg-blush-500 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-cocoa transition"
                  >
                    تطبيق على المحدد
                  </button>
                  <button
                    onClick={() => setSelectedOrderIds([])}
                    className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-cocoa/70 hover:text-cocoa"
                  >
                    إلغاء التحديد
                  </button>
                </div>
              </div>
            )}

            {/* Desktop Table View */}
            <div className="rounded-2xl border border-white bg-white/80 shadow-soft overflow-hidden">
              {filteredOrders.length === 0 ? (
                <div className="p-16 text-center text-cocoa/40 flex flex-col items-center">
                  <HelpCircle size={48} className="mb-4 text-blush-200" />
                  <p className="text-lg font-black text-cocoa/60">لا توجد طلبات مطابقة للبحث</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse">
                    <thead>
                      <tr className="bg-blush-50/50 border-b border-blush-100 text-xs font-black text-cocoa/60">
                        <th className="px-4 py-4">
                          <input
                            type="checkbox"
                            checked={filteredOrders.length > 0 && selectedOrderIds.length === filteredOrders.length}
                            onChange={(e) =>
                              setSelectedOrderIds(e.target.checked ? filteredOrders.map((o) => o.order_id) : [])
                            }
                            aria-label="تحديد جميع الطلبات"
                          />
                        </th>
                        <th className="px-6 py-4">رقم الطلب</th>
                        <th className="px-6 py-4">العميل</th>
                        <th className="px-6 py-4">المناسبة</th>
                        <th className="px-6 py-4">تاريخ الاستلام</th>
                        <th className="px-6 py-4">طريقة الاستلام</th>
                        <th className="px-6 py-4">تاريخ الطلب</th>
                        <th className="px-6 py-4">السعر المقدر</th>
                        <th className="px-6 py-4">حالة الطلب</th>
                        <th className="px-6 py-4 text-center">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-blush-100 text-sm font-medium text-cocoa/80">
                      {filteredOrders.map((o) => {
                        const style = statusStyles[o.status] || { badge: "", select: "" };
                        return (
                          <tr key={o.order_id} className="hover:bg-blush-50/20 transition-colors">
                            <td className="px-4 py-4">
                              <input
                                type="checkbox"
                                checked={selectedOrderIds.includes(o.order_id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedOrderIds((prev) => [...prev, o.order_id]);
                                  } else {
                                    setSelectedOrderIds((prev) => prev.filter((id) => id !== o.order_id));
                                  }
                                }}
                                aria-label={`تحديد الطلب ${o.order_code}`}
                              />
                            </td>
                            <td className="px-6 py-4">
                              <button onClick={() => viewOrderDetails(o.order_id)} className="font-black text-blush-600 hover:underline">
                                {o.order_code}
                              </button>
                            </td>
                            <td className="px-6 py-4">
                              <div className="font-extrabold text-cocoa">{o.customer_name}</div>
                              <a href={`tel:${o.customer_phone}`} className="text-[11px] font-bold text-cocoa/50 hover:underline flex items-center gap-1 mt-0.5">
                                <Phone size={10} /> {o.customer_phone}
                              </a>
                            </td>
                            <td className="px-6 py-4 font-extrabold">{o.occasion_type}</td>
                            <td className="px-6 py-4 text-xs font-bold text-cocoa/70">{o.event_date ? new Date(o.event_date).toLocaleDateString("ar-EG") : "غير محدد"}</td>
                            <td className="px-6 py-4 text-xs font-extrabold">{o.delivery_type === "delivery" ? "توصيل" : "استلام"}</td>
                            <td className="px-6 py-4 text-xs font-bold text-cocoa/50">{formatDate(o.order_created_at)}</td>
                            <td className="px-6 py-4 font-black text-emerald-800">{formatCurrency(o.final_price || o.estimated_price)}</td>
                            <td className="px-6 py-4">
                              <select
                                value={o.status}
                                onChange={(e) => handleStatusChange(o.order_id, e.target.value)}
                                className={`rounded-full border px-3 py-1.5 text-xs font-extrabold focus:outline-none focus:ring-2 cursor-pointer transition ${style.select}`}
                              >
                                {Object.values(DB_STATUSES).map((status) => (
                                  <option key={status} value={status}>
                                    {statusLabels[status]}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <button onClick={() => viewOrderDetails(o.order_id)} className="p-1.5 rounded-full hover:bg-blush-100 text-blush-500 transition">
                                  <FileText size={16} />
                                </button>
                                {deleteConfirmId === o.order_id ? (
                                  <div className="flex items-center gap-1 bg-rose-50 border border-rose-100 rounded-full px-2 py-0.5 animate-fade-in">
                                    <button onClick={() => handleDeleteOrder(o.order_id)} className="text-[11px] font-black text-rose-600">تأكيد</button>
                                    <button onClick={() => setDeleteConfirmId(null)} className="text-cocoa/40"><X size={14} /></button>
                                  </div>
                                ) : (
                                  <button onClick={() => setDeleteConfirmId(o.order_id)} className="p-1.5 rounded-full hover:bg-rose-50 text-rose-400 hover:text-rose-600 transition">
                                    <Trash2 size={16} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. CATEGORIES CRUD TAB */}
        {activeMenu === "categories" && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex justify-end mb-2">
              <button
                onClick={() => {
                  setShowModal("add-category");
                  setModalData({ name_ar: "", name_en: "", slug: "", description: "", image_url: "", sort_order: 0, is_active: true });
                }}
                className="flex items-center gap-2 rounded-xl bg-cocoa text-white px-5 py-3 text-xs font-extrabold hover:bg-cocoa/90 transition shadow-soft"
              >
                <Plus size={16} />
                <span>إضافة قسم جديد</span>
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {categories.map((c) => (
                <div key={c.category_id} className="rounded-2xl border border-white bg-white/80 overflow-hidden shadow-soft flex flex-col justify-between text-right">
                  <div className="p-5">
                    <div className="flex items-start justify-between border-b border-blush-50 pb-3 mb-3">
                      <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-full border ${
                        c.is_active ? "bg-green-50 text-green-700 border-green-100" : "bg-red-50 text-red-700 border-red-100"
                      }`}>
                        {c.is_active ? "نشط" : "معطل"}
                      </span>
                      <div>
                        <h4 className="font-extrabold text-cocoa text-lg">{c.name_ar}</h4>
                        <p className="text-[11px] font-bold text-cocoa/40 mt-0.5">{c.name_en} • Slug: {c.slug}</p>
                      </div>
                    </div>
                    {c.image_url && (
                      <img src={c.image_url} alt={c.name_ar} className="w-full h-32 object-cover rounded-lg mb-3 border border-blush-50" />
                    )}
                    <p className="text-xs font-bold text-cocoa/62 leading-5">{c.description || "لا يوجد وصف لهذا القسم."}</p>
                    <div className="text-[11px] font-black text-cocoa/40 mt-3">ترتيب العرض: {c.sort_order}</div>
                  </div>

                  <div className="bg-blush-50/40 p-4 border-t border-blush-50 flex items-center justify-end gap-2">
                    <button
                      onClick={() => {
                        setShowModal("edit-category");
                        setModalData(c);
                      }}
                      className="p-2 bg-white border border-blush-100 rounded-lg text-blush-500 hover:bg-blush-50 transition shadow-sm"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteEntity("category", c.category_id)}
                      className="p-2 bg-white border border-rose-100 rounded-lg text-rose-500 hover:bg-rose-50 transition shadow-sm"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. PRODUCTS CRUD TAB */}
        {activeMenu === "products" && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex justify-end mb-2">
              <button
                onClick={() => {
                  setShowModal("add-product");
                  setModalData({ category_id: categories[0]?.category_id || "", name_ar: "", name_en: "", slug: "", description: "", base_type: "cake", image_url: "", is_active: true });
                }}
                className="flex items-center gap-2 rounded-xl bg-cocoa text-white px-5 py-3 text-xs font-extrabold hover:bg-cocoa/90 transition shadow-soft"
              >
                <Plus size={16} />
                <span>إضافة منتج جديد</span>
              </button>
            </div>

            <div className="rounded-2xl border border-white bg-white/80 shadow-soft overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-blush-50/50 border-b border-blush-100 text-xs font-black text-cocoa/60">
                      <th className="px-6 py-4">المنتج</th>
                      <th className="px-6 py-4">القسم</th>
                      <th className="px-6 py-4">النوع الأساسي</th>
                      <th className="px-6 py-4">الوصف</th>
                      <th className="px-6 py-4">الحالة</th>
                      <th className="px-6 py-4 text-center">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blush-100 text-sm font-medium text-cocoa/80">
                    {products.map((p) => (
                      <tr key={p.product_id} className="hover:bg-blush-50/20 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-extrabold text-cocoa">{p.name_ar}</div>
                          <div className="text-[11px] font-bold text-cocoa/40 mt-0.5">{p.name_en} • Slug: {p.slug}</div>
                        </td>
                        <td className="px-6 py-4 font-extrabold text-blush-600">{p.category_name}</td>
                        <td className="px-6 py-4 text-xs font-bold font-mono">{p.base_type}</td>
                        <td className="px-6 py-4 max-w-xs text-xs font-bold text-cocoa/60 truncate">{p.description}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-full border ${
                            p.is_active ? "bg-green-50 text-green-700 border-green-100" : "bg-red-50 text-red-700 border-red-100"
                          }`}>
                            {p.is_active ? "نشط" : "معطل"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => {
                                setShowModal("edit-product");
                                setModalData(p);
                              }}
                              className="p-1.5 rounded-full hover:bg-blush-100 text-blush-500 transition"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteEntity("product", p.product_id)}
                              className="p-1.5 rounded-full hover:bg-rose-50 text-rose-400 hover:text-rose-600 transition"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 5. PRICE OPTIONS TAB */}
        {activeMenu === "priceOptions" && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex justify-end mb-2">
              <button
                onClick={() => {
                  setShowModal("add-priceOption");
                  setModalData({ product_id: products[0]?.product_id || "", persons_count: "", pieces_count: "", cupcake_count: "", cakepop_count: "", price: "", includes: "", notes: "", is_active: true });
                }}
                className="flex items-center gap-2 rounded-xl bg-cocoa text-white px-5 py-3 text-xs font-extrabold hover:bg-cocoa/90 transition shadow-soft"
              >
                <Plus size={16} />
                <span>إضافة سعر وحجم</span>
              </button>
            </div>

            <div className="rounded-2xl border border-white bg-white/80 shadow-soft overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-blush-50/50 border-b border-blush-100 text-xs font-black text-cocoa/60">
                      <th className="px-6 py-4">المنتج</th>
                      <th className="px-6 py-4">عدد الأفراد</th>
                      <th className="px-6 py-4">عدد القطع</th>
                      <th className="px-6 py-4">كب كيك / كيك بوبس</th>
                      <th className="px-6 py-4">السعر</th>
                      <th className="px-6 py-4">المشتملات والملاحظات</th>
                      <th className="px-6 py-4">الحالة</th>
                      <th className="px-6 py-4 text-center">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blush-100 text-sm font-medium text-cocoa/80">
                    {priceOptions.map((po) => (
                      <tr key={po.price_option_id} className="hover:bg-blush-50/20 transition-colors">
                        <td className="px-6 py-4 font-extrabold text-cocoa">{po.product_name}</td>
                        <td className="px-6 py-4 font-bold">{po.persons_count ? `${po.persons_count} فرد` : "—"}</td>
                        <td className="px-6 py-4 font-bold">{po.pieces_count ? `${po.pieces_count} قطعة` : "—"}</td>
                        <td className="px-6 py-4 font-bold">
                          {(po.cupcake_count || po.cakepop_count) 
                            ? `${po.cupcake_count || 0} كب كيك + ${po.cakepop_count || 0} بوبس` 
                            : "—"
                          }
                        </td>
                        <td className="px-6 py-4 font-black text-emerald-800">{formatCurrency(po.price)}</td>
                        <td className="px-6 py-4 text-xs font-bold text-cocoa/60 max-w-xs truncate">
                          {po.includes ? `يشمل: ${po.includes}` : ""} {po.notes ? `(${po.notes})` : ""}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-full border ${
                            po.is_active ? "bg-green-50 text-green-700 border-green-100" : "bg-red-50 text-red-700 border-red-100"
                          }`}>
                            {po.is_active ? "نشط" : "معطل"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => {
                                setShowModal("edit-priceOption");
                                setModalData(po);
                              }}
                              className="p-1.5 rounded-full hover:bg-blush-100 text-blush-500 transition"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteEntity("priceOption", po.price_option_id)}
                              className="p-1.5 rounded-full hover:bg-rose-50 text-rose-400 hover:text-rose-600 transition"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 6. ADDONS CRUD TAB */}
        {activeMenu === "addons" && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex justify-end mb-2">
              <button
                onClick={() => {
                  setShowModal("add-addon");
                  setModalData({ name_ar: "", name_en: "", slug: "", price: 0, description: "", image_url: "", is_active: true });
                }}
                className="flex items-center gap-2 rounded-xl bg-cocoa text-white px-5 py-3 text-xs font-extrabold hover:bg-cocoa/90 transition shadow-soft"
              >
                <Plus size={16} />
                <span>إضافة خيار إضافي</span>
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {addons.map((a) => (
                <div key={a.addon_id} className="rounded-2xl border border-white bg-white/80 overflow-hidden shadow-soft flex flex-col justify-between text-right">
                  <div className="p-5">
                    <div className="flex items-start justify-between border-b border-blush-50 pb-3 mb-3">
                      <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-full border ${
                        a.is_active ? "bg-green-50 text-green-700 border-green-100" : "bg-red-50 text-red-700 border-red-100"
                      }`}>
                        {a.is_active ? "نشط" : "معطل"}
                      </span>
                      <div>
                        <h4 className="font-extrabold text-cocoa text-lg">{a.name_ar}</h4>
                        <p className="text-[11px] font-bold text-cocoa/40 mt-0.5">{a.name_en} • Price: {formatCurrency(a.price)}</p>
                      </div>
                    </div>
                    {a.image_url && (
                      <img src={a.image_url} alt={a.name_ar} className="w-full h-32 object-cover rounded-lg mb-3 border border-blush-50" />
                    )}
                    <p className="text-xs font-bold text-cocoa/62 leading-5">{a.description || "لا يوجد وصف لهذا الخيار."}</p>
                  </div>

                  <div className="bg-blush-50/40 p-4 border-t border-blush-50 flex items-center justify-end gap-2">
                    <button
                      onClick={() => {
                        setShowModal("edit-addon");
                        setModalData(a);
                      }}
                      className="p-2 bg-white border border-blush-100 rounded-lg text-blush-500 hover:bg-blush-50 transition shadow-sm"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteEntity("addon", a.addon_id)}
                      className="p-2 bg-white border border-rose-100 rounded-lg text-rose-500 hover:bg-rose-50 transition shadow-sm"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. GALLERY TAB */}
        {activeMenu === "gallery" && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex justify-end mb-2">
              <button
                onClick={() => {
                  setShowModal("add-gallery");
                  setModalData({ category_id: categories[0]?.category_id || "", title_ar: "", title_en: "", image_url: "", occasion_type: "girls", description: "", is_featured: false, is_active: true });
                }}
                className="flex items-center gap-2 rounded-xl bg-cocoa text-white px-5 py-3 text-xs font-extrabold hover:bg-cocoa/90 transition shadow-soft"
              >
                <Plus size={16} />
                <span>إضافة تصميم للمعرض</span>
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {gallery.map((g) => (
                <div key={g.image_id} className="rounded-2xl border border-white bg-white/80 overflow-hidden shadow-soft flex flex-col justify-between text-right">
                  <div className="p-5">
                    <div className="flex items-start justify-between border-b border-blush-50 pb-3 mb-3">
                      <div className="flex items-center gap-1">
                        {g.is_featured && (
                          <span className="px-2 py-0.5 bg-yellow-50 text-yellow-700 border border-yellow-100 text-[9px] font-black rounded-full">مميز</span>
                        )}
                        <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-full border ${
                          g.is_active ? "bg-green-50 text-green-700 border-green-100" : "bg-red-50 text-red-700 border-red-100"
                        }`}>
                          {g.is_active ? "نشط" : "معطل"}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-extrabold text-cocoa text-base">{g.title_ar}</h4>
                        <p className="text-[10px] font-bold text-cocoa/40 mt-0.5">قسم: {g.category_name} • ثيم: {g.occasion_type}</p>
                      </div>
                    </div>
                    {g.image_url && (
                      <img src={g.image_url} alt={g.title_ar} className="w-full h-40 object-cover rounded-lg mb-3 border border-blush-50" />
                    )}
                    <p className="text-xs font-bold text-cocoa/62 leading-5">{g.description || "لا توجد تفاصيل إضافية لهذا التصميم."}</p>
                  </div>

                  <div className="bg-blush-50/40 p-4 border-t border-blush-50 flex items-center justify-end gap-2">
                    <button
                      onClick={() => {
                        setShowModal("edit-gallery");
                        setModalData(g);
                      }}
                      className="p-2 bg-white border border-blush-100 rounded-lg text-blush-500 hover:bg-blush-50 transition shadow-sm"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteEntity("gallery", g.image_id)}
                      className="p-2 bg-white border border-rose-100 rounded-lg text-rose-500 hover:bg-rose-50 transition shadow-sm"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. MESSAGES TAB */}
        {activeMenu === "messages" && (
          <div className="space-y-4 animate-fade-in">
            {messages.length === 0 ? (
              <div className="p-16 text-center text-cocoa/40 flex flex-col items-center bg-white rounded-2xl border border-white shadow-soft">
                <MailOpen size={48} className="mb-4 text-blush-200" />
                <p className="text-lg font-black text-cocoa/60">علبة الرسائل فارغة تماماً</p>
                <p className="text-sm font-bold text-cocoa/40 mt-1">لا توجد أي رسائل واردة من العملاء عبر نموذج التواصل.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {messages.map((m) => (
                  <div key={m.message_id} className={`rounded-2xl border p-5 shadow-soft text-right flex flex-col sm:flex-row justify-between gap-4 transition ${
                    m.is_read ? "bg-white/60 border-blush-50" : "bg-white border-blush-200 shadow-lift"
                  }`}>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {!m.is_read && (
                          <span className="px-2 py-0.5 bg-rose-500 text-white text-[9px] font-black rounded-full">جديد</span>
                        )}
                        <strong className="text-base text-cocoa font-extrabold">{m.full_name}</strong>
                        <span className="text-xs font-bold text-cocoa/45 mr-auto">{formatDate(m.created_at)}</span>
                      </div>
                      
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-cocoa/58 mb-3">
                        {m.phone && <a href={`tel:${m.phone}`} className="hover:text-blush-500 flex items-center gap-1"><Phone size={12} /> {m.phone}</a>}
                        {m.email && <span className="flex items-center gap-1"><Mail size={12} /> {m.email}</span>}
                      </div>

                      <p className="bg-cream/30 border border-cream/50 rounded-xl p-4 text-sm font-bold text-cocoa/80 leading-7 whitespace-pre-wrap">{m.message}</p>
                    </div>

                    <div className="shrink-0 flex sm:flex-col items-end justify-center gap-2">
                      {!m.is_read && (
                        <button
                          onClick={() => handleMarkMessageRead(m.message_id)}
                          className="flex items-center gap-1.5 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 px-3.5 py-2 text-xs font-extrabold border border-green-200 transition"
                        >
                          <Check size={14} />
                          <span>تحديد كمقروء</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteEntity("message", m.message_id)}
                        className="flex items-center gap-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 px-3.5 py-2 text-xs font-extrabold border border-rose-200 transition"
                      >
                        <Trash2 size={14} />
                        <span>حذف الرسالة</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 9. CUSTOMERS TAB */}
        {activeMenu === "customers" && (
          <div className="space-y-4 animate-fade-in">
            <div className="rounded-2xl border border-white bg-white/80 shadow-soft overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-blush-50/50 border-b border-blush-100 text-xs font-black text-cocoa/60">
                      <th className="px-6 py-4">العميل الكريم</th>
                      <th className="px-6 py-4">رقم الموبايل</th>
                      <th className="px-6 py-4">البريد الإلكتروني</th>
                      <th className="px-6 py-4">عدد الطلبات الإجمالية</th>
                      <th className="px-6 py-4">طلبات مكتملة (تم التوصيل)</th>
                      <th className="px-6 py-4">إجمالي المدفوعات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blush-100 text-sm font-medium text-cocoa/80">
                    {customers.map((c) => (
                      <tr key={c.customer_id} className="hover:bg-blush-50/20 transition-colors">
                        <td className="px-6 py-4 font-extrabold text-cocoa">{c.full_name}</td>
                        <td className="px-6 py-4 font-black">
                          <a href={`tel:${c.phone}`} className="hover:text-blush-500 hover:underline">{c.phone}</a>
                        </td>
                        <td className="px-6 py-4 font-bold text-cocoa/50">{c.email || "—"}</td>
                        <td className="px-6 py-4 font-bold">{c.total_orders} طلبات</td>
                        <td className="px-6 py-4 font-bold text-emerald-700">{c.completed_orders} مكتمل</td>
                        <td className="px-6 py-4 font-black text-emerald-800">{formatCurrency(c.total_spent)}</td>
                      </tr>
                    ))}
                    {customers.length === 0 && (
                      <tr>
                        <td colSpan="6" className="text-center py-8 text-cocoa/40">لا يوجد عملاء مسجلين في النظام.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 10. ADMINS & PASSWORD MANAGEMENT TAB */}
        {activeMenu === "admins" && (
          <div className="space-y-6 animate-fade-in">
            {adminActionMsg && (
              <div className="rounded-xl border border-blush-200 bg-blush-50 p-4 text-sm font-bold text-cocoa">
                {adminActionMsg}
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Change Own Password */}
              <div className="rounded-2xl border border-white bg-white/85 p-6 shadow-soft text-right">
                <h3 className="mb-4 text-lg font-extrabold text-cocoa flex items-center gap-2">
                  <Lock size={18} className="text-blush-500" /> تغيير كلمة المرور الخاصة بك
                </h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setAdminActionMsg("");
                    try {
                      const res = await api.changeAdminPassword(passwordForm.currentPassword, passwordForm.newPassword);
                      setAdminActionMsg(res.message || "تم تغيير كلمة المرور بنجاح!");
                      setPasswordForm({ currentPassword: "", newPassword: "" });
                    } catch (err) {
                      setAdminActionMsg(err.message);
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-black text-cocoa/75 mb-1">كلمة المرور الحالية</label>
                    <input
                      type="password"
                      required
                      className="w-full rounded-xl border border-blush-100 bg-cream/40 px-4 py-2.5 text-sm font-bold"
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/75 mb-1">كلمة المرور الجديدة (6 أحرف على الأقل)</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      className="w-full rounded-xl border border-blush-100 bg-cream/40 px-4 py-2.5 text-sm font-bold"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-cocoa px-6 py-2.5 text-xs font-extrabold text-white transition hover:bg-blush-500"
                  >
                    تحديث كلمة المرور
                  </button>
                </form>
              </div>

              {/* Add New Admin (super_admin only) */}
              {adminUser?.role === "super_admin" && (
                <div className="rounded-2xl border border-white bg-white/85 p-6 shadow-soft text-right">
                  <h3 className="mb-4 text-lg font-extrabold text-cocoa flex items-center gap-2">
                    <Plus size={18} className="text-blush-500" /> إضافة حساب مشرف جديد
                  </h3>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setAdminActionMsg("");
                      try {
                        const res = await api.createAdminUser(newAdminForm);
                        setAdminActionMsg(res.message || "تم إضافة المشرف بنجاح!");
                        setNewAdminForm({ full_name: "", email: "", password: "", role: "admin" });
                        loadAllData();
                      } catch (err) {
                        setAdminActionMsg(err.message);
                      }
                    }}
                    className="space-y-3"
                  >
                    <div>
                      <label className="block text-xs font-black text-cocoa/75 mb-1">الاسم</label>
                      <input
                        type="text"
                        required
                        className="w-full rounded-xl border border-blush-100 bg-cream/40 px-4 py-2 text-sm font-bold"
                        value={newAdminForm.full_name}
                        onChange={(e) => setNewAdminForm({ ...newAdminForm, full_name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-cocoa/75 mb-1">البريد الإلكتروني</label>
                      <input
                        type="email"
                        required
                        className="w-full rounded-xl border border-blush-100 bg-cream/40 px-4 py-2 text-sm font-bold text-left font-mono"
                        value={newAdminForm.email}
                        onChange={(e) => setNewAdminForm({ ...newAdminForm, email: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-black text-cocoa/75 mb-1">كلمة المرور</label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          className="w-full rounded-xl border border-blush-100 bg-cream/40 px-4 py-2 text-sm font-bold"
                          value={newAdminForm.password}
                          onChange={(e) => setNewAdminForm({ ...newAdminForm, password: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-black text-cocoa/75 mb-1">الصلاحية</label>
                        <select
                          className="w-full rounded-xl border border-blush-100 bg-cream/40 px-3 py-2 text-sm font-bold"
                          value={newAdminForm.role}
                          onChange={(e) => setNewAdminForm({ ...newAdminForm, role: e.target.value })}
                        >
                          <option value="admin">مشرف (Admin)</option>
                          <option value="super_admin">مشرف عام (Super Admin)</option>
                        </select>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="rounded-full bg-blush-500 px-6 py-2.5 text-xs font-extrabold text-white transition hover:bg-cocoa"
                    >
                      إنشاء حساب المشرف
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Admins List Table */}
            <div className="rounded-2xl border border-white bg-white/80 shadow-soft overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-blush-50/50 border-b border-blush-100 text-xs font-black text-cocoa/60">
                      <th className="px-6 py-4">الاسم</th>
                      <th className="px-6 py-4">البريد الإلكتروني</th>
                      <th className="px-6 py-4">الصلاحية</th>
                      <th className="px-6 py-4">تاريخ الإنشاء</th>
                      <th className="px-6 py-4 text-center">إجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blush-100 text-sm font-medium text-cocoa/80">
                    {adminUsers.map((a) => (
                      <tr key={a.admin_id} className="hover:bg-blush-50/20">
                        <td className="px-6 py-4 font-extrabold text-cocoa">{a.full_name}</td>
                        <td className="px-6 py-4 font-mono text-xs">{a.email}</td>
                        <td className="px-6 py-4">
                          <span className="rounded-full bg-blush-100 px-3 py-1 text-xs font-extrabold text-blush-600">
                            {a.role === "super_admin" ? "مشرف عام" : "مشرف"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-cocoa/50">{formatDate(a.created_at)}</td>
                        <td className="px-6 py-4 text-center">
                          {adminUser?.role === "super_admin" && a.admin_id !== adminUser?.admin_id ? (
                            <button
                              onClick={async () => {
                                try {
                                  const res = await api.deleteAdminUser(a.admin_id);
                                  setAdminActionMsg(res.message);
                                  loadAllData();
                                } catch (err) {
                                  setAdminActionMsg(err.message);
                                }
                              }}
                              className="p-1.5 rounded-full hover:bg-rose-50 text-rose-500"
                              title="حذف المشرف"
                            >
                              <Trash2 size={16} />
                            </button>
                          ) : (
                            <span className="text-xs text-cocoa/40">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ========================================================
          1. SYSTEM MODAL: DETAILED ORDER DRAWER 
          ======================================================== */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-cocoa/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="max-w-2xl w-full rounded-2xl border border-white bg-white shadow-soft overflow-hidden animate-scale-up">
            <div className="bg-blush-50 p-5 border-b border-blush-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush-500/10 text-blush-500">
                  <FileText size={18} />
                </span>
                <div className="text-right">
                  <h3 className="text-lg font-extrabold text-cocoa">تفاصيل الطلب: {selectedOrder.order_code}</h3>
                  <p className="text-[10px] font-bold text-cocoa/50 mt-0.5">حالة الطلب الحالية: {statusLabels[selectedOrder.status]}</p>
                </div>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-1.5 rounded-full hover:bg-blush-100 text-cocoa/50 hover:text-cocoa transition">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh] text-right space-y-6">
              {/* Customer Profiler */}
              <div className="rounded-xl border border-blush-100 bg-cream/30 p-4">
                <h4 className="text-xs font-black text-blush-500 mb-3 flex items-center gap-1.5"><User size={13} /> بيانات العميل والتواصل</h4>
                <div className="grid gap-3 sm:grid-cols-2 text-sm leading-6">
                  <div>
                    <span className="text-cocoa/50 block text-[10px]">الاسم الكريم:</span>
                    <strong className="text-cocoa font-extrabold">{selectedOrder.customer_name}</strong>
                  </div>
                  <div>
                    <span className="text-cocoa/50 block text-[10px]">الهاتف للتواصل:</span>
                    <a href={`tel:${selectedOrder.customer_phone}`} className="text-blush-600 hover:underline font-black">{selectedOrder.customer_phone}</a>
                  </div>
                  {selectedOrder.customer_email && (
                    <div>
                      <span className="text-cocoa/50 block text-[10px]">البريد الإلكتروني:</span>
                      <strong className="text-cocoa font-extrabold">{selectedOrder.customer_email}</strong>
                    </div>
                  )}
                  <div>
                    <span className="text-cocoa/50 block text-[10px]">عنوان الشحن/التسليم:</span>
                    <strong className="text-cocoa font-extrabold">{selectedOrder.delivery_address || "استلام من الفرع"}</strong>
                  </div>
                </div>
              </div>

              {/* Product Specifications */}
              <div className="rounded-xl border border-blush-100 bg-cream/30 p-4">
                <h4 className="text-xs font-black text-blush-500 mb-3 flex items-center gap-1.5"><CakeSlice size={13} /> المواصفات والتصميم المطلوب</h4>
                <div className="grid gap-3 sm:grid-cols-2 text-sm leading-6">
                  <div>
                    <span className="text-cocoa/50 block text-[10px]">المناسبة العامة:</span>
                    <strong className="text-cocoa font-extrabold">{selectedOrder.occasion_type}</strong>
                  </div>
                  <div>
                    <span className="text-cocoa/50 block text-[10px]">تاريخ التسليم:</span>
                    <strong className="text-cocoa font-extrabold flex items-center gap-1 mt-0.5">
                      <Calendar size={13} className="text-blush-500" /> {selectedOrder.event_date ? new Date(selectedOrder.event_date).toLocaleDateString("ar-EG") : "غير محدد"}
                    </strong>
                  </div>
                  <div>
                    <span className="text-cocoa/50 block text-[10px]">طعم ونكهة الكيكة:</span>
                    <strong className="text-cocoa font-extrabold">{selectedOrder.cake_flavor || "غير محدد"}</strong>
                  </div>
                  <div>
                    <span className="text-cocoa/50 block text-[10px]">الحشوة الداخلية:</span>
                    <strong className="text-cocoa font-extrabold">{selectedOrder.filling || "غير محدد"}</strong>
                  </div>
                  {selectedOrder.theme && (
                    <div className="sm:col-span-2">
                      <span className="text-cocoa/50 block text-[10px]">ثيم وتفاصيل الكيك المطلوبة:</span>
                      <div className="mt-1 bg-white border border-blush-50 rounded-lg p-3 text-xs text-cocoa font-bold leading-6 whitespace-pre-wrap">{selectedOrder.theme}</div>
                    </div>
                  )}
                  {selectedOrder.reference_image_url && (
                    <div className="sm:col-span-2">
                      <span className="text-cocoa/50 block text-[10px] mb-1">الصورة المرجعية المرفقة:</span>
                      {selectedOrder.reference_image_url.startsWith("/uploads/") || selectedOrder.reference_image_url.startsWith("http") ? (
                        <a href={resolveAssetUrl(selectedOrder.reference_image_url)} target="_blank" rel="noreferrer" className="inline-block">
                          <img
                            src={resolveAssetUrl(selectedOrder.reference_image_url)}
                            alt="الصورة المرجعية"
                            className="h-28 w-28 rounded-xl object-cover border border-blush-100 shadow-sm hover:opacity-90 transition"
                          />
                        </a>
                      ) : (
                        <span className="text-xs font-black text-blush-500">{selectedOrder.reference_image_url}</span>
                      )}
                    </div>
                  )}
                  {selectedOrder.order_notes && (
                    <div className="sm:col-span-2">
                      <span className="text-cocoa/50 block text-[10px]">ملاحظات الطلب:</span>
                      <div className="mt-1 bg-amber-50/50 border border-amber-100 text-amber-900 rounded-lg p-3 text-xs font-bold leading-6">{selectedOrder.order_notes}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Items Table inside Modal */}
              <div className="rounded-xl border border-blush-100 bg-cream/30 p-4">
                <h4 className="text-xs font-black text-blush-500 mb-3 flex items-center gap-1.5"><ShoppingBag size={13} /> تفاصيل الفاتورة والعناصر</h4>
                <div className="bg-white rounded-lg border border-blush-50 overflow-hidden text-xs">
                  <table className="w-full text-right border-collapse">
                    <thead>
                      <tr className="bg-cream/40 border-b border-blush-50 font-black text-cocoa/60">
                        <th className="p-3">العنصر</th>
                        <th className="p-3 text-center">الكمية</th>
                        <th className="p-3 text-left">السعر الإجمالي</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-blush-50 font-bold">
                      {selectedOrder.items?.map((item) => (
                        <tr key={item.order_item_id}>
                          <td className="p-3">{item.product_name || "منتج مخصص"}</td>
                          <td className="p-3 text-center">{item.quantity}</td>
                          <td className="p-3 text-left">{formatCurrency(item.total_price)}</td>
                        </tr>
                      ))}
                      {selectedOrder.addons?.map((addon) => (
                        <tr key={addon.order_addon_id} className="bg-blush-50/20">
                          <td className="p-3">إضافة: {addon.addon_name}</td>
                          <td className="p-3 text-center">{addon.quantity}</td>
                          <td className="p-3 text-left">{formatCurrency(addon.total_price)}</td>
                        </tr>
                      ))}
                      <tr className="bg-cream/10 font-extrabold text-sm border-t border-blush-100 text-cocoa">
                        <td colSpan="2" className="p-3 text-right">المجموع النهائي:</td>
                        <td className="p-3 text-left text-emerald-800 font-black">{formatCurrency(selectedOrder.final_price || selectedOrder.estimated_price)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Inline Order Edit Form */}
              <div className="rounded-xl border border-blush-100 bg-cream/30 p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-black text-blush-500 flex items-center gap-1.5">
                    <Edit size={13} /> تعديل السعر النهائي أو الملاحظات
                  </h4>
                  <button
                    type="button"
                    onClick={() => setEditingOrder((v) => !v)}
                    className="text-xs font-extrabold text-cocoa hover:text-blush-500 underline"
                  >
                    {editingOrder ? "إلغاء" : "تعديل البيانات"}
                  </button>
                </div>
                {editingOrder && (
                  <form onSubmit={handleSaveOrderDetails} className="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
                    <div>
                      <label className="block font-black text-cocoa/70 mb-1">السعر النهائي (EGP)</label>
                      <input
                        type="number"
                        step="0.01"
                        className="w-full rounded-lg border border-blush-100 bg-white px-3 py-2 font-bold"
                        value={orderEditForm.final_price}
                        onChange={(e) => setOrderEditForm({ ...orderEditForm, final_price: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block font-black text-cocoa/70 mb-1">تاريخ التسليم</label>
                      <input
                        type="date"
                        className="w-full rounded-lg border border-blush-100 bg-white px-3 py-2 font-bold"
                        value={orderEditForm.event_date}
                        onChange={(e) => setOrderEditForm({ ...orderEditForm, event_date: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-black text-cocoa/70 mb-1">عنوان التوصيل</label>
                      <input
                        type="text"
                        className="w-full rounded-lg border border-blush-100 bg-white px-3 py-2 font-bold"
                        value={orderEditForm.delivery_address}
                        onChange={(e) => setOrderEditForm({ ...orderEditForm, delivery_address: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-black text-cocoa/70 mb-1">ملاحظات الإدارة</label>
                      <textarea
                        rows={2}
                        className="w-full rounded-lg border border-blush-100 bg-white px-3 py-2 font-bold"
                        value={orderEditForm.notes}
                        onChange={(e) => setOrderEditForm({ ...orderEditForm, notes: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2 flex justify-end">
                      <button
                        type="submit"
                        className="rounded-full bg-blush-500 px-5 py-2 font-extrabold text-white hover:bg-cocoa transition"
                      >
                        حفظ التعديلات
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Order State History Tracing logs */}
              {selectedOrder.history && selectedOrder.history.length > 0 && (
                <div className="rounded-xl border border-blush-100 bg-cream/30 p-4">
                  <h4 className="text-xs font-black text-blush-500 mb-3 flex items-center gap-1.5"><Clock size={13} /> سجل تغيرات الحالات وتتبع العمليات</h4>
                  <div className="space-y-3">
                    {selectedOrder.history.map((h) => (
                      <div key={h.history_id} className="text-xs leading-5 border-b border-blush-50/50 pb-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-cocoa/50">{formatDate(h.changed_at)}</span>
                          <strong className="text-blush-600 font-black">
                            {statusLabels[h.old_status]} ← {statusLabels[h.new_status]}
                          </strong>
                        </div>
                        <p className="text-cocoa/70 mt-1 font-semibold">{h.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-blush-50/50 p-4 border-t border-blush-100 flex justify-end">
              <button onClick={() => setSelectedOrder(null)} className="rounded-full bg-cocoa text-white px-6 py-2.5 text-xs font-extrabold hover:bg-cocoa/90 transition shadow-sm">
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          2. GENERIC MODAL: ADD/EDIT ENTITY 
          ======================================================== */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-cocoa/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="max-w-lg w-full rounded-2xl border border-white bg-white shadow-soft overflow-hidden animate-scale-up text-right">
            <div className="bg-blush-50 p-5 border-b border-blush-100 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-cocoa">
                {showModal.startsWith("add") ? "إضافة عنصر جديد" : "تعديل بيانات العنصر"}
              </h3>
              <button onClick={() => setShowModal(null)} className="p-1.5 rounded-full hover:bg-blush-100 text-cocoa/50 hover:text-cocoa transition">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEntity} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {modalError && (
                <div className="rounded-lg bg-rose-50 border border-rose-100 p-3 text-xs font-bold text-rose-600 flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              {/* A. CATEGORIES FORM FIELDS */}
              {showModal.endsWith("category") && (
                <>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">الاسم بالعربية *</label>
                    <input
                      type="text"
                      required
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                      value={modalData.name_ar || ""}
                      onChange={(e) => setModalData({ ...modalData, name_ar: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">الاسم بالإنجليزية *</label>
                    <input
                      type="text"
                      required
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold text-left font-mono"
                      value={modalData.name_en || ""}
                      onChange={(e) => setModalData({ ...modalData, name_en: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">معرف الرابط (Slug) *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. cakes, cupcakes"
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold text-left font-mono"
                      value={modalData.slug || ""}
                      onChange={(e) => setModalData({ ...modalData, slug: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">رابط الصورة المميزة</label>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold text-left font-mono"
                      value={modalData.image_url || ""}
                      onChange={(e) => setModalData({ ...modalData, image_url: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">الوصف المختصر للقسم</label>
                    <textarea
                      rows={3}
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                      value={modalData.description || ""}
                      onChange={(e) => setModalData({ ...modalData, description: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black text-cocoa/80 mb-1">ترتيب العرض</label>
                      <input
                        type="number"
                        className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                        value={modalData.sort_order || 0}
                        onChange={(e) => setModalData({ ...modalData, sort_order: parseInt(e.target.value) })}
                      />
                    </div>
                    <div className="flex items-center gap-2 mt-6">
                      <input
                        type="checkbox"
                        id="is_active"
                        checked={modalData.is_active !== false}
                        onChange={(e) => setModalData({ ...modalData, is_active: e.target.checked })}
                        className="rounded border-cream text-blush-500 focus:ring-blush-200"
                      />
                      <label htmlFor="is_active" className="text-xs font-black text-cocoa/80">تفعيل القسم</label>
                    </div>
                  </div>
                </>
              )}

              {/* B. PRODUCTS FORM FIELDS */}
              {showModal.endsWith("product") && (
                <>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">القسم الأب *</label>
                    <select
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-extrabold"
                      value={modalData.category_id || ""}
                      onChange={(e) => setModalData({ ...modalData, category_id: e.target.value })}
                    >
                      {categories.map(c => (
                        <option key={c.category_id} value={c.category_id}>{c.name_ar}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">اسم المنتج بالعربية *</label>
                    <input
                      type="text"
                      required
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                      value={modalData.name_ar || ""}
                      onChange={(e) => setModalData({ ...modalData, name_ar: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">معرف الرابط (Slug) *</label>
                    <input
                      type="text"
                      required
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold text-left font-mono"
                      value={modalData.slug || ""}
                      onChange={(e) => setModalData({ ...modalData, slug: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">النوع الأساسي *</label>
                    <select
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-extrabold"
                      value={modalData.base_type || "cake"}
                      onChange={(e) => setModalData({ ...modalData, base_type: e.target.value })}
                    >
                      <option value="cake">تورتة عادية</option>
                      <option value="two_tier_cake">تورتة دورين</option>
                      <option value="cake_cupcake_offer">عرض كيك وكب كيك</option>
                      <option value="cupcake">كب كيك فقط</option>
                      <option value="cake_pop">كيك بوبس فقط</option>
                      <option value="addon">إضافات أخرى</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">رابط الصورة</label>
                    <input
                      type="url"
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold text-left font-mono"
                      value={modalData.image_url || ""}
                      onChange={(e) => setModalData({ ...modalData, image_url: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">وصف المنتج</label>
                    <textarea
                      rows={3}
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                      value={modalData.description || ""}
                      onChange={(e) => setModalData({ ...modalData, description: e.target.value })}
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    <input
                      type="checkbox"
                      id="is_active_prod"
                      checked={modalData.is_active !== false}
                      onChange={(e) => setModalData({ ...modalData, is_active: e.target.checked })}
                      className="rounded border-cream text-blush-500 focus:ring-blush-200"
                    />
                    <label htmlFor="is_active_prod" className="text-xs font-black text-cocoa/80">تفعيل المنتج في القائمة</label>
                  </div>
                </>
              )}

              {/* C. PRICE OPTIONS FORM FIELDS */}
              {showModal.endsWith("priceOption") && (
                <>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">المنتج المرتبط *</label>
                    <select
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-extrabold"
                      value={modalData.product_id || ""}
                      onChange={(e) => setModalData({ ...modalData, product_id: e.target.value })}
                    >
                      {products.map(p => (
                        <option key={p.product_id} value={p.product_id}>{p.name_ar}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black text-cocoa/80 mb-1">عدد الأفراد (سعة التورتة)</label>
                      <input
                        type="number"
                        placeholder="مثال: 15"
                        className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                        value={modalData.persons_count || ""}
                        onChange={(e) => setModalData({ ...modalData, persons_count: e.target.value ? parseInt(e.target.value) : null })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-cocoa/80 mb-1">عدد القطع</label>
                      <input
                        type="number"
                        placeholder="مثال: 6"
                        className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                        value={modalData.pieces_count || ""}
                        onChange={(e) => setModalData({ ...modalData, pieces_count: e.target.value ? parseInt(e.target.value) : null })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-cocoa/80 mb-1">عدد الكب كيك (في العروض)</label>
                      <input
                        type="number"
                        placeholder="مثال: 12"
                        className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                        value={modalData.cupcake_count || ""}
                        onChange={(e) => setModalData({ ...modalData, cupcake_count: e.target.value ? parseInt(e.target.value) : null })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-cocoa/80 mb-1">عدد الكيك بوبس</label>
                      <input
                        type="number"
                        placeholder="مثال: 12"
                        className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                        value={modalData.cakepop_count || ""}
                        onChange={(e) => setModalData({ ...modalData, cakepop_count: e.target.value ? parseInt(e.target.value) : null })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">السعر (جنيه مصري) *</label>
                    <input
                      type="number"
                      required
                      placeholder="850"
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold text-left font-mono"
                      value={modalData.price || ""}
                      onChange={(e) => setModalData({ ...modalData, price: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">المشتملات (e.g. طباعة مجانية، تغليف مميز)</label>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                      value={modalData.includes || ""}
                      onChange={(e) => setModalData({ ...modalData, includes: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">ملاحظات السعر</label>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                      value={modalData.notes || ""}
                      onChange={(e) => setModalData({ ...modalData, notes: e.target.value })}
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    <input
                      type="checkbox"
                      id="is_active_po"
                      checked={modalData.is_active !== false}
                      onChange={(e) => setModalData({ ...modalData, is_active: e.target.checked })}
                      className="rounded border-cream text-blush-500 focus:ring-blush-200"
                    />
                    <label htmlFor="is_active_po" className="text-xs font-black text-cocoa/80">تفعيل خيار السعر هذا</label>
                  </div>
                </>
              )}

              {/* D. ADDONS FORM FIELDS */}
              {showModal.endsWith("addon") && (
                <>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">الاسم بالعربية *</label>
                    <input
                      type="text"
                      required
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                      value={modalData.name_ar || ""}
                      onChange={(e) => setModalData({ ...modalData, name_ar: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">الاسم بالإنجليزية *</label>
                    <input
                      type="text"
                      required
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold text-left font-mono"
                      value={modalData.name_en || ""}
                      onChange={(e) => setModalData({ ...modalData, name_en: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">معرف الرابط (Slug) *</label>
                    <input
                      type="text"
                      required
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold text-left font-mono"
                      value={modalData.slug || ""}
                      onChange={(e) => setModalData({ ...modalData, slug: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">السعر الإضافي *</label>
                    <input
                      type="number"
                      required
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold text-left font-mono"
                      value={modalData.price || 0}
                      onChange={(e) => setModalData({ ...modalData, price: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">رابط الصورة</label>
                    <input
                      type="url"
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold text-left font-mono"
                      value={modalData.image_url || ""}
                      onChange={(e) => setModalData({ ...modalData, image_url: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">الوصف</label>
                    <textarea
                      rows={3}
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                      value={modalData.description || ""}
                      onChange={(e) => setModalData({ ...modalData, description: e.target.value })}
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    <input
                      type="checkbox"
                      id="is_active_ad"
                      checked={modalData.is_active !== false}
                      onChange={(e) => setModalData({ ...modalData, is_active: e.target.checked })}
                      className="rounded border-cream text-blush-500 focus:ring-blush-200"
                    />
                    <label htmlFor="is_active_ad" className="text-xs font-black text-cocoa/80">تفعيل الإضافة في الموقع</label>
                  </div>
                </>
              )}

              {/* E. GALLERY IMAGES FORM FIELDS */}
              {showModal.endsWith("gallery") && (
                <>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">تصنيف المنتج المرتبط *</label>
                    <select
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-extrabold"
                      value={modalData.category_id || ""}
                      onChange={(e) => setModalData({ ...modalData, category_id: e.target.value })}
                    >
                      {categories.map(c => (
                        <option key={c.category_id} value={c.category_id}>{c.name_ar}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">عنوان التصميم / الثيم بالعربية *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. تورتة يونيكورن ملونة"
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                      value={modalData.title_ar || ""}
                      onChange={(e) => setModalData({ ...modalData, title_ar: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">رابط الصورة المباشر (URL) *</label>
                    <input
                      type="url"
                      required
                      placeholder="https://..."
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold text-left font-mono"
                      value={modalData.image_url || ""}
                      onChange={(e) => setModalData({ ...modalData, image_url: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">نوع المناسبة / فلتر البحث *</label>
                    <select
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-extrabold"
                      value={modalData.occasion_type || "girls"}
                      onChange={(e) => setModalData({ ...modalData, occasion_type: e.target.value })}
                    >
                      <option value="girls">عيد ميلاد بنات (girls)</option>
                      <option value="boys">عيد ميلاد أولاد (boys)</option>
                      <option value="spiderman">ثيم سبايدرمان (spiderman)</option>
                      <option value="princesses">أميرات (princesses)</option>
                      <option value="engagement">خطوبة/أفراح (engagement)</option>
                      <option value="baby">بيبي/سبوع (baby)</option>
                      <option value="graduation">حفل تخرج (graduation)</option>
                      <option value="two-tier">كيك دورين (two-tier)</option>
                      <option value="cupcakes">كب كيك (cupcakes)</option>
                      <option value="cake-pops">كيك بوبس (cake-pops)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-cocoa/80 mb-1">وصف التصميم وتفاصيله</label>
                    <textarea
                      rows={3}
                      className="w-full rounded-lg border border-cream bg-cream/40 px-3 py-2 text-sm font-bold"
                      value={modalData.description || ""}
                      onChange={(e) => setModalData({ ...modalData, description: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="is_featured_gal"
                        checked={modalData.is_featured === true}
                        onChange={(e) => setModalData({ ...modalData, is_featured: e.target.checked })}
                        className="rounded border-cream text-blush-500 focus:ring-blush-200"
                      />
                      <label htmlFor="is_featured_gal" className="text-xs font-black text-cocoa/80">تمييز التصميم (Featured)</label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="is_active_gal"
                        checked={modalData.is_active !== false}
                        onChange={(e) => setModalData({ ...modalData, is_active: e.target.checked })}
                        className="rounded border-cream text-blush-500 focus:ring-blush-200"
                      />
                      <label htmlFor="is_active_gal" className="text-xs font-black text-cocoa/80">تفعيل وتنشيط الصورة</label>
                    </div>
                  </div>
                </>
              )}

              <div className="bg-blush-50/50 -mx-6 -mb-6 p-4 border-t border-blush-100 flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(null)}
                  className="rounded-full bg-cream text-cocoa/75 px-5 py-2.5 text-xs font-extrabold hover:bg-cream/80 transition shadow-sm"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={modalSubmitting}
                  className="rounded-full bg-cocoa text-white px-6 py-2.5 text-xs font-extrabold hover:bg-cocoa/90 transition shadow-sm disabled:opacity-50"
                >
                  {modalSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    "حفظ التغييرات"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
