import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone, CheckCircle2, Sparkles } from "lucide-react";

interface MissionItem {
  image: string;
  alt: string;
  title: string;
  description: string;
}

const visionMissionItems: MissionItem[] = [
  {
    image: "/Fluffy_Chicks_Golden_Straw.png",
    alt: "Anak ayam kampung alami di atas jerami",
    title: "Peternakan Alami",
    description:
      "Mengembangkan pertanian alami utamanya di sektor peternakan ayam kampung asli.",
  },
  {
    image: "/Proud_Hen_Farmyard_Morning.png",
    alt: "Induk ayam kampung di lingkungan alami",
    title: "Kelestarian Lingkungan",
    description:
      "Mengintegrasikan pemenuhan kebutuhan konsumen dengan menjaga kelestarian lingkungan.",
  },
  {
    image: "/Farm_Fresh_Egg_Collection.png",
    alt: "Koleksi telur ayam kampung segar",
    title: "Sehat & Bergizi",
    description:
      "Menghadirkan produk makanan yang alami, halal, sehat, bergizi, dan berkualitas tinggi.",
  },
  {
    image: "/Majestic_Rooster_Sunrise_Portrait.png",
    alt: "Ayam jantan kampung saat matahari terbit",
    title: "Bebas Bahan Kimia",
    description:
      "Menggunakan pakan dan obat-obatan herbal alami tanpa antibiotik, hormon, maupun bahan kimia tambahan.",
  },
];

export default function AboutUs() {
  return (
    <div className="w-full min-h-screen overflow-x-hidden bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 py-8 md:p-12 space-y-16">
        {/* Hero Header & Banner */}
        <section className="space-y-8">
			<header className="w-full flex flex-col items-center justify-center py-12 px-6 text-center bg-stone-100 rounded-2xl">
				<h1 className="font-bold text-3xl md:text-5xl text-slate-900">
				Kami Menyediakan Aneka Produk Organik &amp; Natural
				</h1>
				<p className="mt-3 text-base md:text-lg text-slate-600 max-w-xl">
				Menjual aneka makanan dan minuman halal, sehat, dan bergizi untuk
				memenuhi nutrisi kesehatan Anda.
				</p>
			</header>

          {/* Responsive Hero Image */}
          <div className="relative my-8 mx-auto h-64 w-full overflow-hidden rounded-[10px] md:h-96 lg:h-[512px]">
				<Image
					src="https://img.magnific.com/premium-photo/healthy-vegetarian-food-bowl-buddha-avocados-broccoli-turkey-peas-corn-top-view-free-space-your-text_187166-10256.jpg"
					alt="Modern office workspace overlooking city skyline"
					fill
					unoptimized
					sizes="100vw"
					className="object-cover"
				/>
			</div>
        </section>

        {/* Two-Column Story & Action Links */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center bg-stone-50 border border-stone-200/80 rounded-2xl p-6 sm:p-10">
          <div className="space-y-6">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 leading-snug">
              Menyediakan Makanan Sehat dan Alami
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Kami percaya bahwa makanan terbaik adalah makanan alami. Karena
              itu, kami menyediakan ayam kampung asli yang dibesarkan secara
              alami. Kami memprioritaskan proses berkelanjutan, kelestarian
              lingkungan, kesehatan hewan, dan kemurnian ayam kampung asli.
            </p>

            {/* Styled Navigation & Contact Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-lime-900 hover:bg-lime-800 text-white font-medium text-sm sm:text-base transition-colors shadow-sm"
              >
                <span>Produk Kami</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-slate-800 font-medium text-sm sm:text-base transition-colors"
              >
                <span>Kontak Kami</span>
              </Link>

              <a
                href="tel:+6281268052229"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm sm:text-base font-semibold text-lime-900 hover:underline"
              >
                <Phone className="w-4 h-4" />
                <span>0812 6805 2229</span>
              </a>
            </div>
          </div>

          <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden shadow-sm bg-stone-200">
            <Image
              src="/istockphoto-makanan-diet-seimbang.jpg"
              alt="Sajian sehat alami Pasar Bone"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </section>

        {/* Visi & Misi 4-Column Grid */}
        <section className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
              Visi dan Misi
            </h2>
            <p className="text-slate-600 max-w-xl mx-auto text-sm sm:text-base">
              Empat pilar utama kami dalam menghadirkan pangan sehat dari alam
              untuk keluarga Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {visionMissionItems.map((item, index) => (
              <div
                key={index}
                className="flex flex-col items-center text-center bg-white border border-stone-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="relative w-36 h-36 sm:w-40 sm:h-40 rounded-full overflow-hidden ring-4 ring-lime-900/10 shrink-0">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Komitmen & Mengapa Memilih Kami */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Komitmen Kami */}
          <div className="flex flex-col bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="flex items-center gap-2.5 bg-lime-900/10 text-lime-950 px-6 py-4 border-b border-stone-200">
              <CheckCircle2 className="w-5 h-5 text-lime-900 shrink-0" />
              <h2 className="text-xl font-bold">Komitmen Kami</h2>
            </div>

            <div className="p-6 space-y-5 flex-1 flex flex-col">
              <div className="relative w-full aspect-square max-h-72 mx-auto rounded-xl overflow-hidden bg-stone-100">
                <Image
                  src="/Native_Chicken_Rustic_Studio_Shot.png"
                  alt="Ayam kampung asli berkualitas"
                  fill
                  sizes="(max-width: 768px) 100vw, 450px"
                  className="object-cover"
                />
              </div>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                Kami berkomitmen pada penyediaan daging ayam kampung yang sehat
                dan menyehatkan, kualitas yang terpercaya (halal, sehat, dan
                bersih), serta pelestarian lingkungan.
              </p>
            </div>
          </div>

          {/* Mengapa Memilih Kami */}
          <div className="flex flex-col bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="flex items-center gap-2.5 bg-lime-900/10 text-lime-950 px-6 py-4 border-b border-stone-200">
              <Sparkles className="w-5 h-5 text-lime-900 shrink-0" />
              <h2 className="text-xl font-bold">Mengapa Memilih Kami</h2>
            </div>

            <div className="p-6 space-y-5 flex-1 flex flex-col">
              <div className="relative w-full aspect-square max-h-72 mx-auto rounded-xl overflow-hidden bg-stone-100">
                <Image
                  src="/Smoked_Chicken_Masterpiece.png"
                  alt="Olahan ayam kampung asap sehat"
                  fill
                  sizes="(max-width: 768px) 100vw, 450px"
                  className="object-cover"
                />
              </div>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                Karena kami menghasilkan daging ayam kampung berkualitas dan
                sehat, dibesarkan dengan cara pemeliharaan alami, tanpa
                menggunakan hormon pertumbuhan, tanpa vaksin (antibiotik), serta
                tanpa obat-obatan tambahan yang tidak diperlukan.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
