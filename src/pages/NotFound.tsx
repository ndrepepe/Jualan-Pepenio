import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft, Compass, Store } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[rgba(252,248,242,0.92)] px-4">
      <div className="w-full max-w-2xl rounded-[32px] border border-white/80 bg-white/90 p-8 text-center shadow-[0_24px_70px_rgba(91,55,32,0.12)] md:p-10">
        <div className="mx-auto mb-5 inline-flex rounded-3xl bg-primary/10 p-4 text-primary">
          <Compass size={30} />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">404</p>
        <h1 className="mt-3 text-4xl text-foreground md:text-5xl">
          Halaman yang Anda cari tidak ditemukan
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted-foreground md:text-base">
          Mungkin tautannya sudah berubah, atau Anda sedang menuju halaman yang memang tidak tersedia
          untuk katalog publik {location.pathname ? `(${location.pathname})` : ""}.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
          >
            <ArrowLeft size={16} />
            Kembali ke Beranda
          </a>
          <a
            href="/#products-section"
            className="inline-flex items-center gap-2 rounded-full border border-[rgba(91,55,32,0.1)] bg-[rgba(255,248,242,0.8)] px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-[rgba(255,243,234,0.95)]"
          >
            <Store size={16} />
            Lihat Katalog
          </a>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
