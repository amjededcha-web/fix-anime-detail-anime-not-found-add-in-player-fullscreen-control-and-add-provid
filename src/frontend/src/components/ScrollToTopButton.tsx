import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="fixed bottom-24 right-4 z-50 w-12 h-12 rounded-xl bg-red-600 hover:bg-red-500 active:bg-red-700 text-white flex items-center justify-center shadow-lg transition-all duration-200"
      aria-label="العودة للأعلى"
    >
      <ArrowUp size={22} strokeWidth={2.5} />
    </button>
  );
}
