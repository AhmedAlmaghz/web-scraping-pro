import { Bell, Search, Share2, MessageCircle, Link2, PlaySquare, Rss } from "lucide-react";

/**
 * A realistic sample "target website" used to demonstrate the scraping tool.
 * It intentionally contains a semantic header, navbar, sidebar and footer so
 * the "ignore" options can be showcased meaningfully, plus a long article
 * body to demonstrate full-page scrolling capture.
 */
export default function DemoPage() {
  return (
    <div className="min-h-full bg-white text-slate-800" dir="rtl">
      {/* HEADER */}
      <header className="site-header flex items-center justify-between border-b border-slate-200 bg-slate-900 px-6 py-3 text-white">
        <div className="flex items-center gap-2 font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-slate-900">
            ص
          </span>
          <span>مجلة الصدارة التقنية</span>
        </div>
        <div className="hidden items-center gap-3 sm:flex">
          <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white/80">
            <Search className="h-4 w-4" />
            <span>ابحث في الموقع...</span>
          </div>
          <Bell className="h-5 w-5 text-white/80" />
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-sky-400 to-indigo-500" />
        </div>
      </header>

      {/* NAVBAR */}
      <nav className="navbar flex flex-wrap items-center gap-1 border-b border-slate-200 bg-white px-6 py-2 text-sm font-medium text-slate-600 shadow-sm">
        {["الرئيسية", "تقنية", "ذكاء اصطناعي", "أعمال", "تصميم", "مراجعات", "اتصل بنا"].map(
          (item, i) => (
            <span
              key={item}
              className={`cursor-default rounded-md px-3 py-1.5 transition ${
                i === 2 ? "bg-indigo-50 text-indigo-600" : "hover:bg-slate-50"
              }`}
            >
              {item}
            </span>
          )
        )}
      </nav>

      <div className="mx-auto flex max-w-6xl gap-8 px-6 py-8">
        {/* MAIN ARTICLE */}
        <main className="min-w-0 flex-1">
          <p className="mb-2 text-sm font-semibold text-indigo-600">ذكاء اصطناعي • ٩ دقائق قراءة</p>
          <h1 className="mb-4 text-3xl font-extrabold leading-tight text-slate-900">
            مستقبل الذكاء الاصطناعي التوليدي: كيف تُعيد النماذج اللغوية تشكيل أساليب العمل؟
          </h1>
          <p className="mb-6 text-slate-500">
            نُشر بتاريخ ١٢ مارس ٢٠٢٥ — بقلم فريق التحرير التقني
          </p>

          <img
            src="https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
            alt="روبوت يمثل الذكاء الاصطناعي"
            crossOrigin="anonymous"
            className="mb-6 h-64 w-full rounded-xl object-cover"
          />

          <article className="prose prose-slate max-w-none space-y-4 leading-8">
            <p>
              شهدت السنوات الأخيرة تسارعًا لافتًا في تطور نماذج الذكاء الاصطناعي التوليدي،
              حيث انتقلت هذه التقنية من كونها أداة بحثية أكاديمية إلى ركيزة أساسية في
              مختلف الصناعات، من كتابة المحتوى وتحليل البيانات إلى تطوير البرمجيات وتصميم
              الجرافيك. يستعرض هذا المقال أبرز التحولات المرتقبة وتأثيرها على بيئة العمل.
            </p>

            <h2 className="text-xl font-bold text-slate-900">١. أتمتة المهام المتكررة</h2>
            <p>
              أصبحت النماذج اللغوية قادرة على إنجاز المهام الروتينية مثل تلخيص التقارير،
              الرد على الاستفسارات الشائعة، وصياغة المسودات الأولية للمستندات، مما يمنح
              الموظفين وقتًا أكبر للتركيز على المهام الإبداعية والاستراتيجية.
            </p>
            <ul className="list-disc space-y-1 pr-6">
              <li>تلخيص الاجتماعات وتحويلها إلى نقاط عمل واضحة.</li>
              <li>الرد الآلي على العملاء عبر روبوتات الدردشة الذكية.</li>
              <li>مراجعة الأكواد البرمجية واقتراح تحسينات فورية.</li>
              <li>توليد تقارير تحليلية من بيانات ضخمة في ثوانٍ معدودة.</li>
            </ul>

            <h2 className="text-xl font-bold text-slate-900">٢. تغيّر طبيعة الوظائف</h2>
            <p>
              لا يعني ظهور هذه الأدوات اختفاء الوظائف، بل تحوّل طبيعتها. فمهارات مثل
              "هندسة الأوامر" (Prompt Engineering) والتحقق من دقة المخرجات أصبحت مطلوبة
              بشدة في سوق العمل الحالي.
            </p>

            <blockquote className="border-r-4 border-indigo-400 bg-indigo-50 p-4 italic text-slate-600">
              "لن يستبدل الذكاء الاصطناعي البشر، لكن من يتقن استخدامه سيستبدل من لا يتقنه."
              — تقرير مستقبل العمل ٢٠٢٥
            </blockquote>

            <img
              src="https://images.pexels.com/photos/7693692/pexels-photo-7693692.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
              alt="فريق عمل يناقش بيانات"
              crossOrigin="anonymous"
              className="my-6 h-56 w-full rounded-xl object-cover"
            />

            <h2 className="text-xl font-bold text-slate-900">٣. مقارنة بين أدوات الذكاء الاصطناعي البارزة</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse overflow-hidden rounded-lg border border-slate-200 text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="border border-slate-200 p-2 text-right">الأداة</th>
                    <th className="border border-slate-200 p-2 text-right">التخصص</th>
                    <th className="border border-slate-200 p-2 text-right">التقييم</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-200 p-2">GPT</td>
                    <td className="border border-slate-200 p-2">توليد نصوص وحوار</td>
                    <td className="border border-slate-200 p-2">٩.٥ / ١٠</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 p-2">Midjourney</td>
                    <td className="border border-slate-200 p-2">توليد صور</td>
                    <td className="border border-slate-200 p-2">٩.٢ / ١٠</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 p-2">Copilot</td>
                    <td className="border border-slate-200 p-2">مساعدة برمجية</td>
                    <td className="border border-slate-200 p-2">٩.٠ / ١٠</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h2 className="text-xl font-bold text-slate-900">٤. مثال برمجي بسيط</h2>
            <p>فيما يلي مقتطف كود يوضح كيفية استدعاء نموذج توليد نصوص عبر واجهة برمجية:</p>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-left text-sm text-emerald-300">
              <code>{`const response = await ai.generate({\n  prompt: "لخص المقال التالي...",\n  maxTokens: 300,\n});\nconsole.log(response.text);`}</code>
            </pre>

            <h2 className="text-xl font-bold text-slate-900">٥. التحديات الأخلاقية والتنظيمية</h2>
            <p>
              مع الانتشار الواسع لهذه التقنيات، تبرز تحديات مرتبطة بالخصوصية، حقوق الملكية
              الفكرية، والتحيز الخوارزمي. تعمل العديد من الحكومات حاليًا على صياغة أطر
              تشريعية لضمان استخدام مسؤول وآمن لهذه الأدوات.
            </p>

            <img
              src="https://images.pexels.com/photos/14314636/pexels-photo-14314636.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
              alt="شبكة عصبية رقمية"
              crossOrigin="anonymous"
              className="my-6 h-56 w-full rounded-xl object-cover"
            />

            <h2 className="text-xl font-bold text-slate-900">٦. نظرة على السنوات الخمس القادمة</h2>
            <p>
              يتوقع الخبراء أن تتحول النماذج التوليدية إلى "مساعدين رقميين شاملين" قادرين
              على تنفيذ سلاسل مهام معقدة بشكل مستقل (Autonomous Agents)، بدءًا من التخطيط
              وحتى التنفيذ والمراجعة، مع تكامل أعمق مع أدوات الأعمال اليومية كالبريد
              الإلكتروني وجداول البيانات وأنظمة إدارة المشاريع.
            </p>
            <p>
              في الختام، فإن التكيّف مع هذا التحول ليس خيارًا بل ضرورة، والشركات التي
              تستثمر اليوم في تدريب فرقها على هذه الأدوات ستكون الأكثر قدرة على المنافسة
              في السنوات القادمة.
            </p>
          </article>
        </main>

        {/* SIDEBAR */}
        <aside className="sidebar hidden w-64 shrink-0 space-y-6 lg:block">
          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="mb-3 font-bold text-slate-900">الأكثر قراءة</h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="border-b border-dashed border-slate-200 pb-2">
                ١٠ أدوات ذكاء اصطناعي لتسريع عملك
              </li>
              <li className="border-b border-dashed border-slate-200 pb-2">
                دليلك لبدء مشروع برمجي ناجح
              </li>
              <li className="border-b border-dashed border-slate-200 pb-2">
                كيف تحمي بياناتك في العصر الرقمي؟
              </li>
              <li>مقارنة بين أشهر أطر عمل الويب لعام ٢٠٢٥</li>
            </ul>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 p-4 text-white">
            <h3 className="mb-2 font-bold">اشترك في نشرتنا</h3>
            <p className="mb-3 text-sm text-indigo-100">
              احصل على أحدث المقالات التقنية أسبوعيًا في بريدك.
            </p>
            <div className="rounded-lg bg-white/15 px-3 py-2 text-sm text-white/80">
              بريدك الإلكتروني...
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 text-sm text-slate-600">
            <h3 className="mb-3 font-bold text-slate-900">الوسوم</h3>
            <div className="flex flex-wrap gap-2">
              {["AI", "برمجة", "تصميم", "بيانات", "أعمال", "أمن سيبراني"].map((tag) => (
                <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* FOOTER */}
      <footer className="site-footer border-t border-slate-200 bg-slate-900 px-6 py-8 text-sm text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <p>© ٢٠٢٥ مجلة الصدارة التقنية. جميع الحقوق محفوظة.</p>
          <div className="flex gap-4">
            <Share2 className="h-4 w-4" />
            <MessageCircle className="h-4 w-4" />
            <Link2 className="h-4 w-4" />
            <PlaySquare className="h-4 w-4" />
            <Rss className="h-4 w-4" />
          </div>
        </div>
      </footer>
    </div>
  );
}
