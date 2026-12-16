import type { Metadata } from "next";
import Link from "next/link";
import FooterLinks from "@/components/common/FooterLinks";
import { generateCanonicalUrl } from "@/utils/seoHelpers";

export const metadata: Metadata = {
    title: "Gizlilik ve Çerezler | Nöbetçi Eczane",
    description: "eczanebul.co ve Eczane Bul iOS uygulaması hangi verileri, ne amaçla ve nasıl işler; çerezler ve KVKK kapsamındaki haklarınız.",
    alternates: { canonical: generateCanonicalUrl("/gizlilik") },
};

const UPDATED = "16 Aralık 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="space-y-3">
            <h2 className="text-base font-bold text-dark-100">{title}</h2>
            <div className="space-y-3 text-sm text-dark-300 leading-relaxed">{children}</div>
        </section>
    );
}

export default function PrivacyPage() {
    return (
        <div className="min-h-screen bg-dark-900 text-dark-100">
            <nav className="bg-dark-800 border-b border-dark-700/50 px-4 py-3">
                <div className="max-w-3xl mx-auto">
                    <Link href="/" className="text-xs text-dark-400 hover:text-primary-400 transition-colors">
                        ← Nöbetçi eczaneler
                    </Link>
                </div>
            </nav>

            <main className="max-w-3xl mx-auto px-4 py-10 space-y-8">
                <header className="space-y-2">
                    <h1 className="text-2xl font-black text-dark-50">Gizlilik ve Çerezler</h1>
                    <p className="text-xs text-dark-500">Son güncelleme: {UPDATED}</p>
                    <p className="text-sm text-dark-300 leading-relaxed">
                        eczanebul.co ve Eczane Bul iOS uygulaması, nöbetçi eczaneleri bulmanız için hazırlanmış ücretsiz
                        hizmetlerdir. Üyelik yoktur; adınızı, telefonunuzu veya e-postanızı istemeyiz. Bu sayfa, siteyi ve
                        uygulamayı kullanırken hangi verilerin işlendiğini 6698 sayılı Kişisel Verilerin Korunması Kanunu
                        (KVKK) kapsamında açıklar. Uygulamaya özel bilgiler &quot;Eczane Bul iOS uygulaması&quot; bölümündedir.
                    </p>
                </header>

                <Section title="Konumunuz (web sitesi)">
                    <p>
                        &quot;İzin Ver&quot; derseniz tarayıcınız konumunuzu yalnızca bu sayfaya verir. Konum, size en yakın ili ve
                        ilçeyi bulmak ve eczaneleri uzaklığa göre sıralamak için <strong>tarayıcınızda</strong> kullanılır; sunucularımıza
                        gönderilmez ve saklanmaz. İzni istediğiniz zaman tarayıcı ayarlarından geri alabilirsiniz.
                    </p>
                    <p>
                        Konum izni vermezseniz veya konum alınamazsa, başlangıç ili olarak bağlantınızın bulunduğu il gösterilir.
                        Bu il, barındırma sağlayıcımızın IP adresinizden çıkardığı bölge bilgisidir; IP adresiniz bu amaçla
                        saklanmaz.
                    </p>
                </Section>

                <Section title="Sunucu kayıtları">
                    <p>
                        Site Vercel üzerinde çalışır. Her sayfa isteğinde IP adresiniz, tarayıcı bilginiz ve istenen adres,
                        hizmetin çalışması ve güvenliği (örneğin kötüye kullanımı sınırlamak) için barındırma sağlayıcısının
                        kayıtlarında kısa süre tutulur.
                    </p>
                </Section>

                <Section title="Çerezler ve analiz">
                    <p>
                        Siteyi nasıl kullandığınızı ölçmek için Google Analytics kullanırız: hangi sayfaların açıldığı ve bir
                        eczaneyi arama, yol tarifi alma, paylaşma gibi düğmelere tıklanıp tıklanmadığı. Google Analytics ve
                        çerezleri <strong>yalnızca açık rızanızla</strong> çalışır; reddederseniz yüklenmez ve site aynı şekilde
                        çalışır. Kararınızı her sayfanın altındaki &quot;Çerez Tercihleri&quot; bağlantısından değiştirebilirsiniz.
                    </p>
                    <p>
                        Bunun dışında tarayıcınızda yalnızca tercihlerinizi hatırlamak için küçük kayıtlar tutarız (yerel
                        depolama): tema seçiminiz, konum sorusuna verdiğiniz cevap ve çerez tercihiniz. Bunlar size ait
                        tarayıcıda kalır, bize gönderilmez.
                    </p>
                </Section>

                <Section title="Üçüncü taraf hizmetler">
                    <ul className="list-disc list-inside space-y-1.5">
                        <li><strong>Harita:</strong> harita görselleri OpenStreetMap sunucularından yüklenir; bu istekler IP adresinizi ve görüntülediğiniz harita bölgesini içerir.</li>
                        <li><strong>Geri bildirim:</strong> sağdaki &quot;Feedback&quot; sekmesiyle gönderdiğiniz mesajlar Appzi hizmeti üzerinden bize ulaşır.</li>
                        <li><strong>Yol tarifi ve paylaşım:</strong> &quot;Yol Tarifi&quot; Google Haritalar&apos;ı, &quot;Gönder&quot; WhatsApp&apos;ı veya cihazınızın paylaşım menüsünü açar; bu hizmetlerin kendi gizlilik kuralları geçerlidir.</li>
                    </ul>
                    <p>
                        Bu hizmet sağlayıcılarının sunucuları yurt dışında olabilir; bu nedenle yukarıdaki veriler yurt dışına
                        aktarılabilir. Analiz verileri yalnızca rızanızla aktarılır.
                    </p>
                </Section>

                <Section title="Eczane Bul iOS uygulaması">
                    <p>
                        <strong>Konum.</strong> Uygulama konumunuzu yalnızca izin verirseniz kullanır. Konumunuz, size en yakın
                        nöbetçi eczaneleri bulmak için sunucumuza (api.eczanebul.co) gönderilir; sunucuda saklanmaz ve sizinle
                        ilişkilendirilmez. Konum izni vermeden il ve ilçe seçerek de kullanabilirsiniz.
                    </p>
                    <p>
                        <strong>Arka planda konum.</strong> Uygulama içinden yol tarifi başlattığınızda, ekran kilitliyken de
                        dönüş bilgisi ve sesli komut verebilmek için konumunuz arka planda kullanılır. Bu yalnızca yol tarifi
                        açıkken olur; &quot;Bitir&quot; dediğinizde veya varınca durur. Bu sırada iOS ekranın üstünde mavi konum
                        göstergesini gösterir.
                    </p>
                    <p>
                        <strong>Rota ve harita.</strong> Harita ve yürüme/araç rotaları Apple Haritalar ile hesaplanır; bunun için
                        başlangıç ve varış noktası Apple&apos;a gönderilir. &quot;Google&quot; düğmesine basarsanız yol tarifi Google
                        Haritalar&apos;da açılır. Bu hizmetlerin kendi gizlilik kuralları geçerlidir.
                    </p>
                    <p>
                        <strong>Cihazınızda kalanlar.</strong> İnternet bağlantınız kesildiğinde son listeyi gösterebilmek için son
                        nöbetçi listesi ve o sırada kullanılan konum; ayrıca seçtiğiniz il ve ilçe ile değerlendirme isteğinin ne
                        zaman gösterileceğine dair sayaçlar yalnızca telefonunuzda tutulur ve bize gönderilmez. Uygulamayı
                        sildiğinizde bunlar da silinir.
                    </p>
                    <p>
                        <strong>Analiz ve reklam yok.</strong> Uygulamada analiz, reklam veya izleme aracı bulunmaz; sizi
                        uygulamalar ve siteler arasında takip etmeyiz. Sunucumuz, hizmetin çalışması ve kötüye kullanımı
                        sınırlamak için istek kayıtlarını (IP adresi ve istek zamanı gibi) kısa süre tutar.
                    </p>
                    <p>
                        <strong>Arama, paylaşım ve bildirim.</strong> &quot;Ara&quot; telefonunuzun arama ekranını, &quot;Paylaş&quot;
                        iOS paylaşım menüsünü, &quot;Yanlış bilgi bildir&quot; ise e-posta uygulamanızı açar. Bize yalnızca
                        göndermeyi seçtiğiniz e-posta ulaşır. Değerlendirme penceresi Apple tarafından gösterilir; verdiğiniz
                        puan ve yorum App Store&apos;da işlenir.
                    </p>
                </Section>

                <Section title="Eczane bilgileri">
                    <p>
                        Listelenen eczane adı, adresi, telefonu ve nöbet saatleri eczacı odalarının herkese açık nöbet
                        listelerinden derlenir. Bir bilgi hatalıysa sitedeki geri bildirim sekmesinden veya uygulamadaki
                        &quot;Yanlış bilgi bildir&quot; bağlantısından bize yazabilirsiniz.
                    </p>
                </Section>

                <Section title="Haklarınız">
                    <p>
                        KVKK&apos;nın 11. maddesi uyarınca, hakkınızda veri işlenip işlenmediğini öğrenme, bilgi isteme, düzeltilmesini
                        veya silinmesini isteme ve işlemeye itiraz etme haklarına sahipsiniz. Sorularınız ve başvurularınız için
                        sayfanın sağındaki &quot;Feedback&quot; sekmesinden veya uygulamadaki &quot;Yanlış bilgi bildir&quot;
                        bağlantısıyla e-posta göndererek bize ulaşabilirsiniz.
                    </p>
                </Section>

                <FooterLinks className="pt-6 border-t border-dark-800" />
            </main>
        </div>
    );
}
