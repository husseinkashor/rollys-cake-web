const DEFAULT_DEV_ORIGIN = `http://${window.location.hostname}:5000`;
const BACKEND_ORIGIN = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/$/, "")
  : import.meta.env.PROD
  ? ""
  : DEFAULT_DEV_ORIGIN;
const API_BASE = `${BACKEND_ORIGIN}/api`;

export function resolveAssetUrl(url) {
  if (!url) return "";
  if (url.startsWith("/uploads/")) return `${BACKEND_ORIGIN}${url}`;
  return url;
}

// Helper to get headers with authorization
function getHeaders(secured = false) {
  const headers = {
    "Content-Type": "application/json",
  };
  if (secured) {
    const token = sessionStorage.getItem("rollys_admin_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }
  return headers;
}

function getCustomerHeaders() {
  const headers = {
    "Content-Type": "application/json",
  };
  const token = localStorage.getItem("rollys_customer_token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

// Helper to handle response
async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "حدث خطأ غير متوقع أثناء الاتصال بالخادم.");
  }
  return data;
}

export const api = {
  // ==========================================
  // PUBLIC SITE APIS
  // ==========================================
  
  async fetchCategories() {
    const res = await fetch(`${API_BASE}/categories`);
    return handleResponse(res);
  },

  async fetchMenu() {
    const res = await fetch(`${API_BASE}/menu`);
    return handleResponse(res);
  },

  async fetchProducts() {
    const res = await fetch(`${API_BASE}/products`);
    return handleResponse(res);
  },

  async fetchAddons() {
    const res = await fetch(`${API_BASE}/addons`);
    return handleResponse(res);
  },

  async uploadReferenceImage(filename, dataUrl) {
    const res = await fetch(`${API_BASE}/upload`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ filename, dataUrl }),
    });
    return handleResponse(res);
  },

  async trackOrder(orderCode) {
    const res = await fetch(`${API_BASE}/orders/track/${encodeURIComponent(orderCode.trim())}`);
    return handleResponse(res);
  },

  async fetchGallery() {
    const res = await fetch(`${API_BASE}/gallery`);
    const data = await handleResponse(res);
    if (data.success && data.gallery) {
      const slugToProductType = {
        "cakes": "cake",
        "two-tier-cakes": "two-tier-cake",
        "cake-cupcake-offers": "cake-cupcake",
        "cupcakes": "cupcakes",
        "cake-pops": "cake-pops"
      };
      try {
        const catsRes = await fetch(`${API_BASE}/categories`);
        const catsData = await catsRes.json();
        const catMap = {};
        if (catsData.success && catsData.categories) {
          catsData.categories.forEach(c => {
            catMap[c.category_id] = c.slug;
          });
        }
        data.gallery = data.gallery.map(item => ({
          ...item,
          theme: item.title,
          productType: slugToProductType[catMap[item.category_id]] || "cake"
        }));
      } catch (err) {
        console.error("Failed to map gallery categories:", err);
        data.gallery = data.gallery.map(item => ({
          ...item,
          theme: item.title,
          productType: "cake"
        }));
      }
    }
    return data;
  },

  async submitOrder(orderData) {
    const res = await fetch(`${API_BASE}/orders`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(orderData),
    });
    return handleResponse(res);
  },

  async submitContact(contactData) {
    const res = await fetch(`${API_BASE}/contact`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(contactData),
    });
    return handleResponse(res);
  },

  // ==========================================
  // ADMIN APIS & AUTHENTICATION
  // ==========================================

  async adminLogin(email, password) {
    const res = await fetch(`${API_BASE}/admin/login`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ email, password }),
    });
    const data = await handleResponse(res);
    if (data.success && data.token) {
      sessionStorage.setItem("rollys_admin_token", data.token);
      sessionStorage.setItem("rollys_admin_auth", "true");
      sessionStorage.setItem("rollys_admin_user", JSON.stringify(data.admin));
    }
    return data;
  },

  adminLogout() {
    sessionStorage.removeItem("rollys_admin_token");
    sessionStorage.removeItem("rollys_admin_auth");
    sessionStorage.removeItem("rollys_admin_user");
  },

  async fetchDashboardStats() {
    const res = await fetch(`${API_BASE}/admin/dashboard-stats`, {
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  // Orders
  async fetchAdminOrders() {
    const res = await fetch(`${API_BASE}/admin/orders`, {
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async fetchAdminOrderById(id) {
    const res = await fetch(`${API_BASE}/admin/orders/${id}`, {
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async updateOrderStatus(id, status, note = "") {
    const res = await fetch(`${API_BASE}/admin/orders/${id}/status`, {
      method: "PATCH",
      headers: getHeaders(true),
      body: JSON.stringify({ status, note }),
    });
    return handleResponse(res);
  },

  async updateOrderDetails(id, details) {
    const res = await fetch(`${API_BASE}/admin/orders/${id}`, {
      method: "PUT",
      headers: getHeaders(true),
      body: JSON.stringify(details),
    });
    return handleResponse(res);
  },

  async bulkUpdateOrderStatus(orderIds, status, note = "") {
    const res = await fetch(`${API_BASE}/admin/orders/bulk-status`, {
      method: "PATCH",
      headers: getHeaders(true),
      body: JSON.stringify({ orderIds, status, note }),
    });
    return handleResponse(res);
  },

  async deleteOrder(id) {
    const res = await fetch(`${API_BASE}/admin/orders/${id}`, {
      method: "DELETE",
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  // Categories CRUD
  async fetchAdminCategories() {
    const res = await fetch(`${API_BASE}/admin/categories`, {
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async createCategory(categoryData) {
    const res = await fetch(`${API_BASE}/admin/categories`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify(categoryData),
    });
    return handleResponse(res);
  },

  async updateCategory(id, categoryData) {
    const res = await fetch(`${API_BASE}/admin/categories/${id}`, {
      method: "PUT",
      headers: getHeaders(true),
      body: JSON.stringify(categoryData),
    });
    return handleResponse(res);
  },

  async deleteCategory(id) {
    const res = await fetch(`${API_BASE}/admin/categories/${id}`, {
      method: "DELETE",
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  // Products CRUD
  async fetchAdminProducts() {
    const res = await fetch(`${API_BASE}/admin/products`, {
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async createProduct(productData) {
    const res = await fetch(`${API_BASE}/admin/products`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify(productData),
    });
    return handleResponse(res);
  },

  async updateProduct(id, productData) {
    const res = await fetch(`${API_BASE}/admin/products/${id}`, {
      method: "PUT",
      headers: getHeaders(true),
      body: JSON.stringify(productData),
    });
    return handleResponse(res);
  },

  async deleteProduct(id) {
    const res = await fetch(`${API_BASE}/admin/products/${id}`, {
      method: "DELETE",
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  // Price Options CRUD
  async fetchAdminPriceOptions() {
    const res = await fetch(`${API_BASE}/admin/price-options`, {
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async createPriceOption(priceOptionData) {
    const res = await fetch(`${API_BASE}/admin/price-options`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify(priceOptionData),
    });
    return handleResponse(res);
  },

  async updatePriceOption(id, priceOptionData) {
    const res = await fetch(`${API_BASE}/admin/price-options/${id}`, {
      method: "PUT",
      headers: getHeaders(true),
      body: JSON.stringify(priceOptionData),
    });
    return handleResponse(res);
  },

  async deletePriceOption(id) {
    const res = await fetch(`${API_BASE}/admin/price-options/${id}`, {
      method: "DELETE",
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  // Gallery CRUD
  async fetchAdminGallery() {
    const res = await fetch(`${API_BASE}/admin/gallery`, {
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async createGalleryImage(galleryData) {
    const res = await fetch(`${API_BASE}/admin/gallery`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify(galleryData),
    });
    return handleResponse(res);
  },

  async updateGalleryImage(id, galleryData) {
    const res = await fetch(`${API_BASE}/admin/gallery/${id}`, {
      method: "PUT",
      headers: getHeaders(true),
      body: JSON.stringify(galleryData),
    });
    return handleResponse(res);
  },

  async deleteGalleryImage(id) {
    const res = await fetch(`${API_BASE}/admin/gallery/${id}`, {
      method: "DELETE",
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  // Add-ons CRUD
  async fetchAdminAddons() {
    const res = await fetch(`${API_BASE}/admin/addons`, {
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async createAddon(addonData) {
    const res = await fetch(`${API_BASE}/admin/addons`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify(addonData),
    });
    return handleResponse(res);
  },

  async updateAddon(id, addonData) {
    const res = await fetch(`${API_BASE}/admin/addons/${id}`, {
      method: "PUT",
      headers: getHeaders(true),
      body: JSON.stringify(addonData),
    });
    return handleResponse(res);
  },

  async deleteAddon(id) {
    const res = await fetch(`${API_BASE}/admin/addons/${id}`, {
      method: "DELETE",
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  // Customers
  async fetchAdminCustomers() {
    const res = await fetch(`${API_BASE}/admin/customers`, {
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  // Messages
  async fetchAdminMessages() {
    const res = await fetch(`${API_BASE}/admin/messages`, {
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async markMessageAsRead(id) {
    const res = await fetch(`${API_BASE}/admin/messages/${id}/read`, {
      method: "PATCH",
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async deleteMessage(id) {
    const res = await fetch(`${API_BASE}/admin/messages/${id}`, {
      method: "DELETE",
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  // Admin Users & Password
  async fetchAdminUsers() {
    const res = await fetch(`${API_BASE}/admin/admins`, {
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async createAdminUser(adminData) {
    const res = await fetch(`${API_BASE}/admin/admins`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify(adminData),
    });
    return handleResponse(res);
  },

  async deleteAdminUser(id) {
    const res = await fetch(`${API_BASE}/admin/admins/${id}`, {
      method: "DELETE",
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async changeAdminPassword(currentPassword, newPassword) {
    const res = await fetch(`${API_BASE}/admin/change-password`, {
      method: "PATCH",
      headers: getHeaders(true),
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    return handleResponse(res);
  },

  // ==========================================
  // CUSTOMER ACCOUNT APIS
  // ==========================================

  getCustomerUser() {
    try {
      const raw = localStorage.getItem("rollys_customer_user");
      const token = localStorage.getItem("rollys_customer_token");
      if (!raw || !token) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  async customerRegister(payload) {
    const res = await fetch(`${API_BASE}/customer/register`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await handleResponse(res);
    if (data.success && data.token) {
      localStorage.setItem("rollys_customer_token", data.token);
      localStorage.setItem("rollys_customer_user", JSON.stringify(data.customer));
    }
    return data;
  },

  async customerLogin(identifier, password) {
    const res = await fetch(`${API_BASE}/customer/login`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ identifier, password }),
    });
    const data = await handleResponse(res);
    if (data.success && data.token) {
      localStorage.setItem("rollys_customer_token", data.token);
      localStorage.setItem("rollys_customer_user", JSON.stringify(data.customer));
    }
    return data;
  },

  customerLogout() {
    localStorage.removeItem("rollys_customer_token");
    localStorage.removeItem("rollys_customer_user");
  },

  async fetchCustomerProfile() {
    const res = await fetch(`${API_BASE}/customer/me`, {
      headers: getCustomerHeaders(),
    });
    const data = await handleResponse(res);
    if (data.success && data.customer) {
      localStorage.setItem("rollys_customer_user", JSON.stringify(data.customer));
    }
    return data;
  },

  async updateCustomerProfile(payload) {
    const res = await fetch(`${API_BASE}/customer/me`, {
      method: "PUT",
      headers: getCustomerHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await handleResponse(res);
    if (data.success && data.customer) {
      localStorage.setItem("rollys_customer_user", JSON.stringify(data.customer));
    }
    return data;
  },

  async fetchCustomerOrders() {
    const res = await fetch(`${API_BASE}/customer/orders`, {
      headers: getCustomerHeaders(),
    });
    return handleResponse(res);
  }
};
