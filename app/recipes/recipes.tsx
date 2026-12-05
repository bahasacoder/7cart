import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Recipe {
  id: string;
  title: string;
  description: string;
  prepTime: string;
  servings: string;
  category: string;
  ingredients: string[];
  instructions: string[];
}

interface FaqItem {
  value: string;
  trigger: string;
  content: string;
}

const recipesData: Recipe[] = [
  {
    id: "ayam-panggang-rempah",
    title: "Ayam Panggang Renyah dengan Bumbu Rempah",
    description:
      "Ayam panggang yang juicy dengan lapisan renyah bumbu rempah, dibumbui dengan bawang putih dan lemon untuk rasa yang menyegarkan.",
    prepTime: "90 menit",
    servings: "4 porsi",
    category: "Hidangan Utama",
    ingredients: [
      "1 ekor ayam kampung utuh (sekitar 1.5 kg)",
      "2 sendok makan minyak zaitun",
      "4 siung bawang putih, cincang halus",
      "1 sendok makan rosemary segar, cincang",
      "1 sendok makan thyme segar, cincang",
      "1 sendok teh paprika bubuk",
      "1 sendok teh garam",
      "1/2 sendok teh merica hitam",
      "1 lemon, iris tipis",
    ],
    instructions: [
      "Panaskan oven hingga 220°C. Keluarkan ayam dari kulkas dan biarkan pada suhu ruangan selama 30 menit.",
      "Dalam mangkuk kecil, campurkan minyak zaitun, bawang putih cincang, rosemary, thyme, paprika, garam, dan merica untuk membuat bumbu.",
      "Oleskan bumbu secara merata ke seluruh permukaan ayam, pastikan untuk menggosoknya ke bawah kulit untuk rasa yang lebih dalam.",
      "Letakkan irisan lemon di dalam rongga ayam dan di atasnya untuk menambah aroma dan rasa.",
      "Tempatkan ayam di rak pemanggang dengan dada menghadap ke atas. Panggang selama 20 menit, lalu turunkan suhu oven menjadi 180°C dan lanjutkan memanggang selama 40–50 menit hingga suhu internal mencapai 75°C.",
      "Biarkan ayam istirahat selama 10 menit sebelum dipotong. Sajikan dengan sayuran panggang atau salad segar.",
    ],
  },
  {
    id: "salmon-panggang-madu-lemon",
    title: "Salmon Panggang Madu & Bawang Putih",
    description:
      "Fillet salmon lembut yang dipanggang dengan glasir madu alami, perasan lemon segar, dan bawang putih panggang.",
    prepTime: "25 menit",
    servings: "2 porsi",
    category: "Sehat & Cepat",
    ingredients: [
      "2 potong fillet salmon segar (masing-masing ±180 g)",
      "2 sendok makan madu murni",
      "1 sendok makan minyak zaitun extra virgin",
      "3 siung bawang putih, cincang halus",
      "1 sendok makan air perasan lemon segar",
      "1/2 sendok teh garam laut",
      "1/4 sendok teh lada hitam bubuk",
      "Daun peterseli cincang untuk taburan",
    ],
    instructions: [
      "Panaskan oven hingga 200°C dan lapisi loyang dengan kertas roti.",
      "Campurkan madu, minyak zaitun, bawang putih, air lemon, garam, dan lada hitam dalam mangkuk kecil.",
      "Letakkan fillet salmon di atas loyang, lalu oleskan campuran saus secara merata ke seluruh permukaan ikan.",
      "Panggang selama 12–15 menit hingga salmon matang sempurna dan mudah disuwir dengan garpu.",
      "Taburi dengan daun peterseli segar dan sajikan hangat bersama nasi merah atau brokoli kukus.",
    ],
  },
  {
    id: "salad-quinoa-alpukat",
    title: "Salad Quinoa Alpukat & Kacang Arab",
    description:
      "Semangkuk salad segar kaya protein nabati dengan quinoa pulen, alpukat matang, tomat ceri, dan saus lemon herb.",
    prepTime: "20 menit",
    servings: "3 porsi",
    category: "Vegetarian",
    ingredients: [
      "1 cup quinoa matang (dinginkan)",
      "1 buah alpukat matang, potong dadu",
      "1 cup kacang arab (chickpeas) rebus",
      "10 buah tomat ceri, belah dua",
      "1/2 buah mentimun, potong dadu kecil",
      "2 sendok makan minyak zaitun",
      "1 sendok makan perasan jeruk nipis atau lemon",
      "Garam dan lada hitam secukupnya",
    ],
    instructions: [
      "Siapkan mangkuk besar, masukkan quinoa matang, kacang arab, tomat ceri, dan mentimun.",
      "Kocok minyak zaitun, perasan lemon, garam, dan lada dalam wadah kecil sebagai dressing.",
      "Tuang dressing ke dalam mangkuk salad dan aduk perlahan hingga tercampur rata.",
      "Tambahkan potongan alpukat di bagian atas tepat sebelum disajikan agar tetap segar.",
    ],
  },
];

const faqItems: FaqItem[] = [
  {
    value: "plans",
    trigger: "Bagaimana cara berlangganan paket resep?",
    content:
      "Anda dapat memilih paket bulanan atau tahunan di halaman pengaturan akun untuk mengakses semua resep eksklusif.",
  },
  {
    value: "payments",
    trigger: "Metode pembayaran apa saja yang tersedia?",
    content:
      "Kami menerima transfer bank, kartu kredit/debit, serta dompet digital (GoPay, OVO, Dana).",
  },
  {
    value: "cancellations",
    trigger: "Bisakah saya membatalkan langganan kapan saja?",
    content:
      "Ya, Anda dapat membatalkan langganan kapan saja tanpa biaya tambahan sebelum periode tagihan berikutnya.",
  },
];

export default function Recipes() {
  return (
    <div className="overflow-x-hidden min-h-screen bg-background">
      <div className="w-full max-w-7xl mx-auto flex flex-col px-4 py-8 md:p-12 space-y-10">
        {/* Header Banner */}
        <header className="w-full flex flex-col items-center justify-center py-12 px-6 text-center bg-stone-100 rounded-2xl">
          <h1 className="font-bold text-3xl md:text-5xl text-slate-900">
            Recipes
          </h1>
          <p className="mt-3 text-base md:text-lg text-slate-600 max-w-xl">
            Aneka Resep Makanan Sehat dan Alami
          </p>
        </header>

        {/* Multi-Recipe Grid */}
        <section
          aria-label="Daftar Resep"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start"
        >
          {recipesData.map((recipe) => (
            <Card
              key={recipe.id}
              className="w-full flex flex-col shadow-sm hover:shadow-md transition-shadow"
            >
              <CardHeader className="space-y-2">
                <span className="w-fit text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  {recipe.category}
                </span>
                <CardTitle className="text-xl leading-snug">
                  {recipe.title}
                </CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  {recipe.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Metadata Badges */}
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-700 bg-stone-100 px-3 py-2 rounded-lg">
                  <span>⏱️ {recipe.prepTime}</span>
                  <span>•</span>
                  <span>🍽️ {recipe.servings}</span>
                </div>

                {/* Collapsible Ingredients & Instructions */}
                <Accordion
                  defaultValue={["ingredients"]}
                  className="w-full"
                >
                  <AccordionItem value="ingredients">
                    <AccordionTrigger className="text-sm font-semibold text-slate-900">
                      Bahan-bahan ({recipe.ingredients.length})
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="list-disc list-outside ml-4 space-y-1.5 text-sm text-slate-700">
                        {recipe.ingredients.map((ingredient, idx) => (
                          <li key={idx}>{ingredient}</li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="instructions" className="border-b-0">
                    <AccordionTrigger className="text-sm font-semibold text-slate-900">
                      Petunjuk ({recipe.instructions.length} langkah)
                    </AccordionTrigger>
                    <AccordionContent>
                      <ol className="list-decimal list-outside ml-4 space-y-2 text-sm text-slate-700 leading-relaxed">
                        {recipe.instructions.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ol>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </section>

        {/* FAQ / Subscription Card */}
        <Card className="mx-auto w-full max-w-3xl shadow-sm">
          <CardHeader>
            <CardTitle>Subscription &amp; Billing</CardTitle>
            <CardDescription>
              Pertanyaan umum seputar akun, paket langganan, pembayaran, dan
              pembatalan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion defaultValue={["plans"]}>
              {faqItems.map((item) => (
                <AccordionItem key={item.value} value={item.value}>
                  <AccordionTrigger className="text-left">
                    {item.trigger}
                  </AccordionTrigger>
                  <AccordionContent className="text-slate-600">
                    {item.content}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
