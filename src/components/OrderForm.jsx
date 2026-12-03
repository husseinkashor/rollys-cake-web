import { ImagePlus, Send, Sparkles, CheckCircle2, Calendar, Phone, MapPin, User, CakeSlice, ShoppingBag, ArrowLeft, Plus, Minus, PackageCheck, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { fillings, flavors } from "../data/siteConfig.js";
import { findPriceOption, getQuantityOptions, productTypes } from "../data/menuSections.js";
import { formatCurrency, getProductLabel } from "../utils/whatsapp.js";
import { saveServerOrder } from "../utils/orderStorage.js";
import { api, resolveAssetUrl } from "../utils/api.js";

const inputClass =
  "focus-ring w-full rounded-lg border border-blush-100 bg-white px-4 py-3 text-cocoa shadow-sm transition placeholder:text-cocoa/35";

const initialForm = {
  name: "",
  phone: "",
  occasion: "",
  productType: "cake",
  quantity: "4",
  deliveryType: "استلام",
  address: "",
  preferredDate: "",
  flavor: "فانيليا",
  filling: "شوكولاتة",
  theme: "",
  notes: "",
};

export default function OrderForm() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(() => {
    const loggedCustomer = api.getCustomerUser();
    return {
      ...initialForm,
      name: loggedCustomer?.full_name || "",
      phone: loggedCustomer?.phone || "",
      address: loggedCustomer?.address || "",
      productType: searchParams.get("type") || initialForm.productType,
      quantity: searchParams.get("quantity") || initialForm.quantity,
      theme: searchParams.get("theme") || "",
    };
  });
  const [referenceFileName, setReferenceFileName] = useState("");
  const [referenceImageUrl, setReferenceImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [successOrder, setSuccessOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [dbMenuSections, setDbMenuSections] = useState([]);
  const [availableAddons, setAvailableAddons] = useState([]);
  const [selectedAddons, setSelectedAddons] = useState({});

  useEffect(() => {
    async function fetchInitialData() {
      try {
        const [menuRes, addonsRes] = await Promise.all([
          api.fetchMenu(),
          api.fetchAddons().catch(() => ({ success: false, addons: [] }))
        ]);
        if (menuRes.success && menuRes.menuSections) {
          setDbMenuSections(menuRes.menuSections);
        }
        if (addonsRes.success && addonsRes.addons) {
          setAvailableAddons(addonsRes.addons);
        }
      } catch (error) {
        console.error("Failed to fetch menu/addons for order form:", error);
      }
    }
    fetchInitialData();
  }, []);

  const quantityOptions = useMemo(() => {
    if (dbMenuSections && dbMenuSections.length > 0) {
      const section = dbMenuSections.find((item) => item.productType === form.productType);
      if (section) {
        return section.items.map((item) => ({
          label: `${item.persons_count || item.pieces_count} ${section.unit}`,
          value: String(item.persons_count || item.pieces_count),
          price: item.price,
        }));
      }
    }
    return getQuantityOptions(form.productType);
  }, [dbMenuSections, form.productType]);

  const priceOption = useMemo(() => {
    if (dbMenuSections && dbMenuSections.length > 0) {
      const numericQuantity = Number(form.quantity);
      const section = dbMenuSections.find((item) => item.productType === form.productType);
      if (section && !Number.isNaN(numericQuantity)) {
        const match = section.items.find((item) => (item.persons_count || item.pieces_count) === numericQuantity);
        if (match) {
          return { ...match, sectionTitle: section.title, unit: section.unit };
        }
      }
    }
    return findPriceOption(form.productType, form.quantity);
  }, [dbMenuSections, form.productType, form.quantity]);

  const selectedProductType = productTypes.find((item) => item.value === form.productType);

  useEffect(() => {
    if (form.productType === "custom-package") return;
    if (!quantityOptions.length) return;
    if (quantityOptions.some((option) => option.value === form.quantity)) return;
    setForm((current) => ({ ...current, quantity: quantityOptions[0].value }));
  }, [form.productType, form.quantity, quantityOptions]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function toggleAddon(addonId) {
    setSelectedAddons((prev) => {
      const next = { ...prev };
      if (next[addonId]) {
        delete next[addonId];
      } else {
        next[addonId] = 1;
      }
      return next;
    });
  }

  function updateAddonQty(addonId, delta) {
    setSelectedAddons((prev) => {
      const nextQty = (prev[addonId] || 1) + delta;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[addonId];
        return next;
      }
      return { ...prev, [addonId]: nextQty };
    });
  }

  const addonsTotal = useMemo(() => {
    return Object.entries(selectedAddons).reduce((sum, [id, qty]) => {
      const addon = availableAddons.find((a) => String(a.addon_id) === String(id));
      return sum + (addon ? parseFloat(addon.price || 0) * qty : 0);
    }, 0);
  }, [selectedAddons, availableAddons]);

  const basePrice = priceOption ? parseFloat(priceOption.price || 0) : 0;
  const totalEstimatedPrice = basePrice + addonsTotal;

  async function handleImageSelect(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("حجم الصورة المرجعية يجب أن لا يتجاوز 5 ميجابايت.");
      return;
    }
    setReferenceFileName(file.name);
    setUploadingImage(true);
    setErrorMessage("");
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("تعذر قراءة الصورة."));
        reader.readAsDataURL(file);
      });
      const res = await api.uploadReferenceImage(file.name, dataUrl);
      if (res.success && res.url) {
        setReferenceImageUrl(res.url);
      }
    } catch (err) {
      setErrorMessage(err.message || "تعذر رفع الصورة المرجعية.");
      setReferenceImageUrl("");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage("");

    const productLabel = getProductLabel(productTypes, form.productType);
    const quantityLabel = form.productType === "custom-package" 
      ? form.quantity 
      : (priceOption ? priceOption.label : `${form.quantity} فرد`);

    const addonsPayload = Object.entries(selectedAddons).map(([addon_id, quantity]) => ({
      addon_id: Number(addon_id),
      quantity
    }));

    const orderData = {
      name: form.name,
      phone: form.phone,
      occasion: form.occasion,
      productType: form.productType,
      productLabel: productLabel,
      quantity: form.quantity,
      quantityLabel: quantityLabel,
      deliveryType: form.deliveryType,
      address: form.deliveryType === "توصيل" ? form.address : "",
      preferredDate: form.preferredDate,
      flavor: form.flavor,
      filling: form.filling,
      theme: form.theme,
      notes: form.notes,
      price: basePrice,
      addons: addonsPayload,
      referenceImage: referenceImageUrl || referenceFileName || ""
    };

    try {
      const res = await api.submitOrder(orderData);
      if (res.success && res.order) {
        const saved = saveServerOrder(res.order);
        setSuccessOrder(saved);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        throw new Error(res.message || "فشل تسجيل الطلب.");
      }
    } catch (error) {
      setErrorMessage(error.message || "حدث خطأ أثناء حفظ الطلب.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setForm({ ...initialForm });
    setReferenceFileName("");
    setReferenceImageUrl("");
    setSelectedAddons({});
    setSuccessOrder(null);
  }

  if (successOrder) {
    return (
      <div className="rounded-2xl border border-white bg-white/92 p-6 text-center shadow-soft md:p-10 animate-fade-in">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 shadow-sm">
          <CheckCircle2 size={48} className="animate-bounce" />
        </div>
        
        <h2 className="text-3xl font-extrabold text-cocoa mb-3">تم استلام طلبكِ بنجاح! 🎂</h2>
        <p className="text-cocoa/70 max-w-lg mx-auto mb-8 font-medium leading-7">
          يسعدنا جداً أن نكون جزءاً من مناسبتك السعيدة. سيقوم فريقنا بمراجعة التفاصيل والتواصل معكِ هاتفياً لتأكيد الطلب وبدء التحضير.
        </p>

        {/* Premium Order Details Card */}
        <div className="mx-auto max-w-xl rounded-xl border border-blush-100 bg-cream/50 p-6 text-right mb-8">
          <div className="flex items-center justify-between border-b border-blush-100 pb-4 mb-4">
            <span className="rounded-full bg-blush-500/10 px-4 py-1 text-sm font-extrabold text-blush-600">
              {successOrder.status}
            </span>
            <span className="text-base font-extrabold text-cocoa/60 flex items-center gap-1">
              رقم الطلب: <strong className="text-cocoa text-lg font-black">{successOrder.id}</strong>
            </span>
          </div>

          <div className="grid gap-y-3 gap-x-4 sm:grid-cols-2 text-sm leading-6">
            <div className="flex items-center gap-2 text-cocoa/75">
              <User size={16} className="text-blush-400 shrink-0" />
              <span><strong>الاسم:</strong> {successOrder.name}</span>
            </div>
            
            <div className="flex items-center gap-2 text-cocoa/75">
              <Phone size={16} className="text-blush-400 shrink-0" />
              <span><strong>الموبايل:</strong> {successOrder.phone}</span>
            </div>

            <div className="flex items-center gap-2 text-cocoa/75">
              <CakeSlice size={16} className="text-blush-400 shrink-0" />
              <span><strong>النوع:</strong> {successOrder.productLabel} ({successOrder.quantityLabel})</span>
            </div>

            <div className="flex items-center gap-2 text-cocoa/75">
              <Calendar size={16} className="text-blush-400 shrink-0" />
              <span><strong>التاريخ المفصل:</strong> {successOrder.preferredDate}</span>
            </div>

            <div className="flex items-center gap-2 text-cocoa/75">
              <ShoppingBag size={16} className="text-blush-400 shrink-0" />
              <span><strong>طريقة الاستلام:</strong> {successOrder.deliveryType}</span>
            </div>

            {successOrder.deliveryType === "توصيل" && (
              <div className="flex items-start gap-2 text-cocoa/75 sm:col-span-2">
                <MapPin size={16} className="text-blush-400 shrink-0 mt-1" />
                <span><strong>العنوان:</strong> {successOrder.address}</span>
              </div>
            )}
          </div>

          <div className="mt-5 border-t border-blush-100 pt-4 flex items-center justify-between">
            <span className="font-extrabold text-cocoa/70">السعر المتوقع:</span>
            <span className="text-2xl font-black text-blush-600">
              {successOrder.price > 0 ? formatCurrency(successOrder.price) : "يحدد بعد مراجعة الطلب"}
            </span>
          </div>
        </div>

        {/* Navigation Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 max-w-xl mx-auto">
          <Link
            to={`/track-order?code=${encodeURIComponent(successOrder.id)}`}
            className="focus-ring flex items-center justify-center gap-2 rounded-full bg-blush-500 px-8 py-4 text-base font-extrabold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-cocoa"
          >
            <PackageCheck size={18} />
            تتبع حالة طلبكِ الآن
          </Link>
          <Link
            to="/home"
            className="focus-ring flex items-center justify-center gap-2 rounded-full bg-cocoa px-8 py-4 text-base font-extrabold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-blush-600"
          >
            <ArrowLeft size={18} />
            العودة للرئيسية
          </Link>
          <button
            onClick={handleReset}
            className="focus-ring flex items-center justify-center gap-2 rounded-full border-2 border-blush-200 bg-white px-8 py-4 text-base font-extrabold text-blush-600 shadow-sm transition hover:-translate-y-0.5 hover:bg-blush-50"
          >
            طلب كيكة أخرى
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="rounded-lg border border-white bg-white/88 p-5 shadow-soft md:p-8" onSubmit={handleSubmit}>
      {errorMessage && (
        <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4 text-sm font-bold text-red-600 animate-fade-in">
          ⚠️ {errorMessage}
        </div>
      )}
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush-100 text-blush-500">
          <Sparkles size={22} />
        </span>
        <div>
          <h2 className="text-2xl font-extrabold text-cocoa">تفاصيل الطلب</h2>
          <p className="text-sm font-bold text-cocoa/58">املئي البيانات وسيتم حفظ الطلب فوراً وتأكيده هاتفياً</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-extrabold text-cocoa">
          الاسم
          <input className={inputClass} name="name" value={form.name} onChange={updateField} placeholder="اسم العميل" required />
        </label>

        <label className="grid gap-2 text-sm font-extrabold text-cocoa">
          رقم الموبايل
          <input className={inputClass} name="phone" value={form.phone} onChange={updateField} placeholder="01xxxxxxxxx" inputMode="tel" required />
        </label>

        <label className="grid gap-2 text-sm font-extrabold text-cocoa">
          نوع المناسبة
          <input className={inputClass} name="occasion" value={form.occasion} onChange={updateField} placeholder="عيد ميلاد، خطوبة، تخرج..." required />
        </label>

        <label className="grid gap-2 text-sm font-extrabold text-cocoa">
          نوع المنتج
          <select className={inputClass} name="productType" value={form.productType} onChange={updateField}>
            {productTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-2 text-sm font-extrabold text-cocoa">
          {selectedProductType?.quantityLabel || "عدد الأفراد / القطع"}
          {form.productType === "custom-package" ? (
            <input className={inputClass} name="quantity" value={form.quantity} onChange={updateField} placeholder="مثال: 20 فرد + 12 قطعة" required />
          ) : (
            <select className={inputClass} name="quantity" value={form.quantity} onChange={updateField}>
              {quantityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} — {formatCurrency(option.price)}
                </option>
              ))}
            </select>
          )}
        </label>

        <label className="grid gap-2 text-sm font-extrabold text-cocoa">
          طريقة الاستلام
          <select className={inputClass} name="deliveryType" value={form.deliveryType} onChange={updateField}>
            <option value="استلام">استلام من الفرع</option>
            <option value="توصيل">توصيل للعنوان</option>
          </select>
        </label>

        {form.deliveryType === "توصيل" && (
          <label className="grid gap-2 text-sm font-extrabold text-cocoa md:col-span-2">
            عنوان التوصيل بالتفصيل
            <textarea
              className={`${inputClass} min-h-20 resize-y leading-7`}
              name="address"
              value={form.address}
              onChange={updateField}
              placeholder="اسم المنطقة، الشارع، رقم العمارة، رقم الشقة، أو أي علامة مميزة لتسهيل الوصول"
              required
            />
          </label>
        )}

        <label className="grid gap-2 text-sm font-extrabold text-cocoa">
          تاريخ المناسبة
          <input
            className={inputClass}
            name="preferredDate"
            value={form.preferredDate}
            onChange={updateField}
            type="date"
            min={new Date().toISOString().split("T")[0]}
            required
          />
        </label>

        <label className="grid gap-2 text-sm font-extrabold text-cocoa">
          نكهة الكيك
          <select className={inputClass} name="flavor" value={form.flavor} onChange={updateField}>
            {flavors.map((flavor) => (
              <option key={flavor}>{flavor}</option>
            ))}
          </select>
        </label>

        <label className="grid gap-2 text-sm font-extrabold text-cocoa">
          الحشو
          <select className={inputClass} name="filling" value={form.filling} onChange={updateField}>
            {fillings.map((filling) => (
              <option key={filling}>{filling}</option>
            ))}
          </select>
        </label>

        <label className="grid gap-2 text-sm font-extrabold text-cocoa md:col-span-2">
          الثيم / وصف التصميم
          <textarea
            className={`${inputClass} min-h-28 resize-y leading-7`}
            name="theme"
            value={form.theme}
            onChange={updateField}
            placeholder="اكتبي الألوان، الشخصية، الاسم، العمر، أو أي تفاصيل مهمة للتصميم"
            required
          />
        </label>

        {availableAddons.length > 0 && (
          <div className="grid gap-2 text-sm font-extrabold text-cocoa md:col-span-2">
            <span>إضافات مميزة للحفلة (اختياري)</span>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {availableAddons.map((addon) => {
                const qty = selectedAddons[addon.addon_id] || 0;
                const isSelected = qty > 0;
                return (
                  <div
                    key={addon.addon_id}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                      isSelected ? "border-blush-400 bg-blush-50/70 shadow-sm" : "border-blush-100 bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-extrabold text-cocoa">{addon.name_ar}</p>
                        {addon.description && (
                          <p className="mt-0.5 text-xs font-medium text-cocoa/60 line-clamp-2">{addon.description}</p>
                        )}
                      </div>
                      <span className="shrink-0 rounded-full bg-cream px-2.5 py-1 text-xs font-black text-blush-600">
                        {formatCurrency(addon.price)}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => toggleAddon(addon.addon_id)}
                        className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                          isSelected
                            ? "bg-blush-500 text-white"
                            : "bg-cream text-cocoa hover:bg-blush-100"
                        }`}
                      >
                        {isSelected ? "تمت الإضافة ✓" : "+ إضافة"}
                      </button>
                      {isSelected && (
                        <div className="flex items-center gap-2 rounded-full bg-white px-2 py-1 shadow-sm">
                          <button
                            type="button"
                            onClick={() => updateAddonQty(addon.addon_id, -1)}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-cream text-cocoa hover:bg-blush-100"
                            aria-label="إنقاص الكمية"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="min-w-4 text-center text-xs font-black">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateAddonQty(addon.addon_id, 1)}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-cream text-cocoa hover:bg-blush-100"
                            aria-label="زيادة الكمية"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <label className="grid gap-2 text-sm font-extrabold text-cocoa md:col-span-2">
          صورة مرجعية
          <span className="focus-ring flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-blush-200 bg-blush-50 px-4 py-6 text-center text-cocoa/70 transition hover:bg-blush-100">
            <ImagePlus size={24} className="text-blush-500" />
            {uploadingImage
              ? "جاري رفع الصورة..."
              : referenceFileName || "ارفعي صورة لتصميم تقريبي (اختياري)"}
            <input
              className="sr-only"
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
            />
          </span>
          {referenceImageUrl && (
            <div className="mt-2 flex items-center gap-3 rounded-xl border border-blush-100 bg-cream/60 p-2.5">
              <img
                src={resolveAssetUrl(referenceImageUrl)}
                alt="معاينة التصميم المرجعي"
                className="h-16 w-16 rounded-lg object-cover shadow-sm"
              />
              <div className="flex-1 text-xs font-bold text-emerald-700">
                ✓ تم رفع الصورة المرجعية بنجاح وإرفاقها مع الطلب
              </div>
              <button
                type="button"
                onClick={() => {
                  setReferenceImageUrl("");
                  setReferenceFileName("");
                }}
                className="rounded-full p-1.5 text-cocoa/50 hover:bg-white hover:text-red-500"
                aria-label="حذف الصورة"
              >
                <X size={16} />
              </button>
            </div>
          )}
          <span className="text-xs font-bold text-blush-500/90 mt-1 leading-5">
            * ملحوظة: يمكنكِ أيضاً إرسال الصورة المرجعية للتصميم في رسالة واتساب عادية مع توضيح رقم الطلب عند تواصلنا معكِ لتأكيد الطلب.
          </span>
        </label>

        <label className="grid gap-2 text-sm font-extrabold text-cocoa md:col-span-2">
          ملاحظات إضافية
          <textarea className={`${inputClass} min-h-24 resize-y leading-7`} name="notes" value={form.notes} onChange={updateField} placeholder="أي إضافات، اسم مكتوب، موعد الاستلام المفضل، أو أي تفاصيل توصيل خاصة" />
        </label>
      </div>

      <div className="mt-6 flex flex-col gap-4 rounded-lg bg-cream p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-bold text-cocoa/58">السعر المتوقع</p>
          <p className="mt-1 text-2xl font-extrabold text-cocoa">
            {totalEstimatedPrice > 0 ? formatCurrency(totalEstimatedPrice) : "يحدد بعد مراجعة الطلب"}
          </p>
          {addonsTotal > 0 && (
            <p className="mt-1 text-xs font-bold text-cocoa/60">
              الأساسي: {formatCurrency(basePrice)} + الإضافات: {formatCurrency(addonsTotal)}
            </p>
          )}
        </div>
        <button
          className="focus-ring inline-flex items-center justify-center gap-2 rounded-full bg-blush-500 px-7 py-4 text-base font-extrabold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-cocoa disabled:opacity-50 disabled:cursor-not-allowed"
          type="submit"
          disabled={submitting || uploadingImage}
        >
          {submitting ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Send size={19} />
          )}
          {submitting ? "جاري الإرسال..." : "تأكيد وإرسال الطلب"}
        </button>
      </div>
    </form>
  );
}
