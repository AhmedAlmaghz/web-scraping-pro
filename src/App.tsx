import { useState } from "react";
import {
  ScanEye,
  Download,
  Globe,
  FileText,
  Image as ImageIcon,
  FileDown,
  MousePointerClick,
  PanelTop,
  PanelBottom,
  PanelLeft,
  Menu as MenuIcon,
  Settings2,
  Sparkles,
  ArrowDown,
  CheckCircle2,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

function FeatureCard({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/50">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
        {icon}
      </div>
      <h3 className="mb-2 text-base font-bold text-slate-900">{title}</h3>
      <p className="text-sm leading-6 text-slate-500">{desc}</p>
    </div>
  );
}

function Step({
  num,
  title,
  children,
}: {
  num: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white shadow-lg shadow-indigo-200">
        {num}
      </div>
      <div className="pt-1">
        <h4 className="mb-1 font-bold text-slate-900">{title}</h4>
        <div className="text-sm leading-7 text-slate-500">{children}</div>
      </div>
    </div>
  );
}

export default function App() {
  const [copied, setCopied] = useState(false);
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  const handleCopy = async () => {
    await navigator.clipboard.writeText("chrome://extensions");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const faqs = [
    {
      q: "هل الإضافة تعمل على جميع المواقع؟",
      a: "نعم، تعمل على جميع المواقع العادية. لا تعمل فقط على صفحات النظام مثل chrome:// أو صفحات الإضافات الأخرى لأسباب أمنية.",
    },
    {
      q: "لماذا لقطة الشاشة فارغة أو ناقصة في بعض المواقع؟",
      a: "بعض المواقع تستخدم حماية CORS على الصور، مما يمنع html2canvas من رسمها. الحل: فعّل خيار 'تمرير تلقائي' واستخدم 'تحويل إلى Markdown' كبديل.",
    },
    {
      q: "كيف أحدد عنصرًا معينًا فقط لكشطه؟",
      a: "اضغط على 'تفعيل أداة التحديد' في الإضافة، ثم انقر على أي عنصر في الصفحة. سيتم تحديده بإطار أخضر وسيتم كشط محتواه فقط.",
    },
    {
      q: "هل يمكنني استخدامها على الهاتف؟",
      a: "حاليًا تعمل فقط على متصفح Chrome للكمبيوتر. إضافات Chrome غير مدعومة على Chrome Mobile.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900" dir="rtl">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50" />
        <div className="relative mx-auto max-w-4xl px-6 py-20 text-center">
          <div className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
            <ScanEye className="h-10 w-10 text-white" />
          </div>
          <h1 className="mb-4 text-4xl font-black leading-tight text-white md:text-5xl">
            كاشط الويب الاحترافي
          </h1>
          <p className="mx-auto mb-3 max-w-2xl text-lg leading-8 text-indigo-100">
            إضافة Chrome احترافية لتحويل أي صفحة ويب إلى <strong>Markdown</strong> أو{" "}
            <strong>PDF</strong> أو <strong>لقطة شاشة كاملة</strong> بنقرة واحدة
          </p>
          <p className="mb-8 text-sm text-indigo-200">
            مع دعم تجاهل الهيدر والفوتر والسايدبار وتحديد عناصر معينة
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="#install"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
            >
              <Download className="h-4 w-4" /> تثبيت الإضافة
            </a>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <Sparkles className="h-4 w-4" /> تعرف على الميزات
            </a>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-slate-50 to-transparent" />
      </div>

      {/* Features */}
      <section id="features" className="mx-auto max-w-5xl px-6 py-16">
        <div className="mb-12 text-center">
          <span className="mb-3 inline-block rounded-full bg-indigo-100 px-4 py-1 text-xs font-semibold text-indigo-600">
            الميزات
          </span>
          <h2 className="mb-3 text-3xl font-black text-slate-900">كل ما تحتاجه في إضافة واحدة</h2>
          <p className="text-slate-500">أدوات قوية مدمجة بواجهة بسيطة وسهلة الاستخدام</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <FeatureCard
            icon={<FileText className="h-5 w-5" />}
            title="تحويل إلى Markdown"
            desc="تحويل محتوى أي صفحة ويب إلى ملف Markdown نظيف يدعم الجداول والأكواد والروابط والصور مع بيانات وصفية."
          />
          <FeatureCard
            icon={<ImageIcon className="h-5 w-5" />}
            title="لقطة شاشة كاملة"
            desc="التقاط صورة كاملة للصفحة من أولها لآخرها بصورة واحدة مهما كان طول الصفحة، مع تمرير تلقائي ذكي."
          />
          <FeatureCard
            icon={<FileDown className="h-5 w-5" />}
            title="تصدير PDF"
            desc="تصدير الصفحة كملف PDF بخيارين: صفحات A4 متعددة أو صفحة واحدة طويلة مستمرة."
          />
          <FeatureCard
            icon={<MousePointerClick className="h-5 w-5" />}
            title="تحديد عنصر معين"
            desc="أداة تحديد تفاعلية تتيح لك النقر على أي حاوية أو فريم في الصفحة لكشط محتواه أو تصويره فقط."
          />
          <FeatureCard
            icon={<Settings2 className="h-5 w-5" />}
            title="تجاهل العناصر"
            desc="خيارات ذكية لتجاهل الهيدر والنافبار والسايدبار والفوتر تلقائيًا عند الكشط أو الالتقاط."
          />
          <FeatureCard
            icon={<Sparkles className="h-5 w-5" />}
            title="ميزات إضافية"
            desc="بيانات وصفية Front Matter، قائمة سياق بنقرة يمين، حفظ الإعدادات تلقائيًا، ودعم كامل للعربية."
          />
        </div>
      </section>

      {/* Ignore Elements Visual */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-4xl px-6">
          <div className="mb-12 text-center">
            <span className="mb-3 inline-block rounded-full bg-rose-100 px-4 py-1 text-xs font-semibold text-rose-600">
              تجاهل ذكي
            </span>
            <h2 className="mb-3 text-3xl font-black text-slate-900">
              تحكم كامل فيما تريد كشطه
            </h2>
            <p className="text-slate-500">اختر العناصر التي تريد تجاهلها بنقرة واحدة</p>
          </div>
          <div className="mx-auto max-w-md space-y-3">
            {[
              { icon: <PanelTop className="h-4 w-4" />, label: "الهيدر (Header)", color: "bg-rose-50 text-rose-700 border-rose-200" },
              { icon: <MenuIcon className="h-4 w-4" />, label: "النافبار (Navbar)", color: "bg-amber-50 text-amber-700 border-amber-200" },
              { icon: <PanelLeft className="h-4 w-4" />, label: "السايدبار (Sidebar)", color: "bg-sky-50 text-sky-700 border-sky-200" },
              { icon: <PanelBottom className="h-4 w-4" />, label: "الفوتر (Footer)", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex items-center gap-3 rounded-xl border px-5 py-3 text-sm font-semibold ${item.color}`}
              >
                {item.icon}
                <span>{item.label}</span>
                <span className="mr-auto rounded-full bg-white px-3 py-0.5 text-xs font-medium opacity-70">
                  يمكن تجاهله ✓
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Installation */}
      <section id="install" className="mx-auto max-w-4xl px-6 py-16">
        <div className="mb-12 text-center">
          <span className="mb-3 inline-block rounded-full bg-indigo-100 px-4 py-1 text-xs font-semibold text-indigo-600">
            التثبيت
          </span>
          <h2 className="mb-3 text-3xl font-black text-slate-900">
            <Globe className="ml-2 inline h-8 w-8 text-indigo-600" />
            تثبيت الإضافة في ٤ خطوات
          </h2>
          <p className="text-slate-500">عملية بسيطة لا تستغرق أكثر من دقيقة واحدة</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="space-y-8">
            <Step num={1} title="تحميل مجلد الإضافة">
              <p>
                قم بتحميل مجلد <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-indigo-600">chrome-extension</code> بالكامل من المشروع إلى جهازك.
              </p>
            </Step>
            <Step num={2} title="فتح صفحة إضافات Chrome">
              <p className="mb-2">
                اكتب في شريط عنوان Chrome:
              </p>
              <div className="flex items-center gap-2">
                <code
                  dir="ltr"
                  className="rounded-lg bg-slate-900 px-4 py-2 font-mono text-sm text-emerald-400"
                >
                  chrome://extensions
                </code>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "تم" : "نسخ"}
                </button>
              </div>
            </Step>
            <Step num={3} title="تفعيل وضع المطور">
              <p>
                في أعلى يمين الصفحة، فعّل مفتاح{" "}
                <strong className="text-slate-700">"وضع المطور" (Developer mode)</strong>
              </p>
            </Step>
            <Step num={4} title="تحميل الإضافة">
              <p>
                اضغط على زر{" "}
                <strong className="text-slate-700">"تحميل غير مُحزّم" (Load unpacked)</strong>،
                ثم اختر مجلد <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-indigo-600">chrome-extension</code>
              </p>
            </Step>
          </div>
          <div className="mt-8 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold text-emerald-800">تم! الإضافة جاهزة للاستخدام</p>
              <p className="text-sm text-emerald-600">
                ستظهر أيقونة الإضافة في شريط أدوات Chrome. انقر عليها على أي صفحة ويب لبدء الكشط.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gradient-to-b from-white to-slate-50 py-16">
        <div className="mx-auto max-w-4xl px-6">
          <div className="mb-12 text-center">
            <span className="mb-3 inline-block rounded-full bg-violet-100 px-4 py-1 text-xs font-semibold text-violet-600">
              طريقة الاستخدام
            </span>
            <h2 className="mb-3 text-3xl font-black text-slate-900">كيف تعمل الإضافة؟</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: "١",
                title: "افتح أي صفحة",
                desc: "انتقل إلى أي صفحة ويب تريد كشطها أو تصويرها",
                emoji: "🌐",
              },
              {
                step: "٢",
                title: "اضبط الخيارات",
                desc: "اختر ما تريد تجاهله أو حدد عنصرًا معينًا للتركيز عليه",
                emoji: "⚙️",
              },
              {
                step: "٣",
                title: "صدّر بنقرة",
                desc: "اختر التنسيق المطلوب (Markdown / PNG / PDF) واحفظ الملف",
                emoji: "📥",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-6 text-center"
              >
                <div className="mb-3 text-4xl">{item.emoji}</div>
                <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
                  {item.step}
                </div>
                <h3 className="mb-2 font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm leading-6 text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-6 py-16">
        <div className="mb-10 text-center">
          <span className="mb-3 inline-block rounded-full bg-amber-100 px-4 py-1 text-xs font-semibold text-amber-600">
            أسئلة شائعة
          </span>
          <h2 className="text-3xl font-black text-slate-900">الأسئلة المتكررة</h2>
        </div>
        <div className="space-y-3">
          {faqs.map((f, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <button
                onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                className="flex w-full items-center justify-between px-5 py-4 text-right"
              >
                <span className="font-semibold text-slate-800">{f.q}</span>
                {faqOpen === i ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                )}
              </button>
              {faqOpen === i && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 text-sm leading-7 text-slate-600">
                  {f.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-indigo-600 to-violet-700 px-6 py-16 text-center text-white">
        <h2 className="mb-4 text-3xl font-black">جاهز لتجربة الكاشط؟</h2>
        <p className="mb-8 text-indigo-100">
          ثبّت الإضافة الآن وابدأ بتحويل صفحات الويب إلى ملفات مفيدة في ثوانٍ
        </p>
        <a
          href="#install"
          className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3.5 text-sm font-bold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
        >
          <ArrowDown className="h-4 w-4" /> ابدأ التثبيت الآن
        </a>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-6 py-8 text-center text-sm text-slate-400">
        <p>صُنع بـ ❤️ للمطورين العرب | كاشط الويب الاحترافي v1.0</p>
      </footer>
    </div>
  );
}
