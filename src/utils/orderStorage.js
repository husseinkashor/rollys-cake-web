export const ORDER_STATUSES = {
  PENDING: "قيد الانتظار",
  ACCEPTED: "تم القبول",
  PREPARING: "قيد التحضير",
  COMPLETED: "مكتمل",
  CANCELLED: "ملغي",
};

const STORAGE_KEY = "rollys_cake_orders";

const mockOrders = [
  {
    id: "RC-1001",
    name: "فاطمة أحمد",
    phone: "01098765432",
    occasion: "عيد ميلاد بنات",
    productType: "cake",
    productLabel: "تورتة",
    quantity: "10",
    quantityLabel: "10 فرد",
    deliveryType: "توصيل",
    address: "الدقي، شارع التحرير، عمارة 15، شقة 4، الجيزة",
    preferredDate: "2026-05-24",
    flavor: "شوكولاتة",
    filling: "كراميل",
    theme: "ثيم أميرات ديزني ألوان باستيل وردي وذهبي",
    notes: "يرجى كتابة الاسم 'سارة' وتصميم رقم 5 مجسم فوق التورتة.",
    price: 850,
    status: ORDER_STATUSES.PENDING,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
  },
  {
    id: "RC-1002",
    name: "أحمد علي",
    phone: "01122334455",
    occasion: "حفل خطوبة",
    productType: "two-tier-cake",
    productLabel: "تورتة دورين",
    quantity: "25",
    quantityLabel: "25 فرد",
    deliveryType: "استلام",
    address: "",
    preferredDate: "2026-05-26",
    flavor: "فانيليا",
    filling: "لوتس",
    theme: "دورين بتزيين ورد طبيعي هادئ مع لمسات أوراق الذهب",
    notes: "الاستلام في تمام الساعة 5:00 مساءً. يرجى الاهتمام بمتانة الحامل الداخلي للتورتة.",
    price: 1900,
    status: ORDER_STATUSES.PREPARING,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
  },
  {
    id: "RC-1003",
    name: "منى محمد",
    phone: "01234567890",
    occasion: "سبوع بيبي شاور",
    productType: "cupcakes",
    productLabel: "كب كيك",
    quantity: "24",
    quantityLabel: "24 قطعة",
    deliveryType: "توصيل",
    address: "المهندسين، شارع جامعة الدول العربية، أمام مسجد مصطفى محمود",
    preferredDate: "2026-05-22",
    flavor: "ماربل",
    filling: "كريمة شانتي",
    theme: "كب كيك ثيم بيبي باستيل أزرق وأبيض ورسومات أطفال",
    notes: "تغليف البوكس بشريط ستان باللون الأزرق الفاتح هدية للمولود.",
    price: 900,
    status: ORDER_STATUSES.COMPLETED,
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(), // 2 days ago
  },
];

export function getOrders() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      // First run: pre-populate mock orders so dashboard isn't empty
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mockOrders));
      return mockOrders;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading orders from localStorage:", error);
    return [];
  }
}

export function saveOrder(orderData) {
  try {
    const orders = getOrders();
    
    // Generate simple incremental order ID starting from 1004
    const nextNum = orders.length > 0 
      ? Math.max(...orders.map(o => parseInt(o.id.replace("RC-", ""), 10))) + 1
      : 1001;
    
    const newOrder = {
      ...orderData,
      id: `RC-${nextNum}`,
      status: ORDER_STATUSES.PENDING,
      createdAt: new Date().toISOString(),
    };

    orders.unshift(newOrder); // Newest order on top
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    return newOrder;
  } catch (error) {
    console.error("Error saving order to localStorage:", error);
    throw new Error("حدث خطأ أثناء حفظ الطلب في قاعدة البيانات المحلية.");
  }
}

export function saveServerOrder(serverOrder) {
  try {
    const orders = getOrders();
    const newOrder = {
      ...serverOrder,
      createdAt: new Date().toISOString(),
    };
    orders.unshift(newOrder);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    return newOrder;
  } catch (error) {
    console.error("Error saving server order to localStorage:", error);
    return serverOrder;
  }
}

export function updateOrderStatus(orderId, newStatus) {
  try {
    const orders = getOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index === -1) return false;
    
    orders[index].status = newStatus;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    return true;
  } catch (error) {
    console.error("Error updating order status in localStorage:", error);
    return false;
  }
}

export function deleteOrder(orderId) {
  try {
    const orders = getOrders();
    const filtered = orders.filter(o => o.id !== orderId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error("Error deleting order from localStorage:", error);
    return false;
  }
}
