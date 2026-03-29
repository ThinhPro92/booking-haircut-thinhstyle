import { Link } from "react-router-dom";
import {
  Facebook,
  Instagram,
  Youtube,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-zinc-950 border-t border-white/5 pt-20 pb-10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="space-y-6">
            <Link
              to="/"
              className="text-white font-black text-2xl italic shrink-0"
            >
              THINH{" "}
              <span className="text-orange text-3xl font-serif">STYLE</span>
            </Link>
            <p className="text-zinc-500 text-sm leading-relaxed">
              Hệ thống Barber Shop hiện đại, nơi hội tụ những tay kéo hàng đầu
              và công nghệ đặt lịch tiên tiến nhất.
            </p>
            <div className="flex gap-4">
              <a
                href="#"
                className="p-2 border border-white/10 hover:border-orange-500 hover:text-orange-500 transition-colors text-zinc-400"
              >
                <Facebook size={18} />
              </a>
              <a
                href="#"
                className="p-2 border border-white/10 hover:border-orange-500 hover:text-orange-500 transition-colors text-zinc-400"
              >
                <Instagram size={18} />
              </a>
              <a
                href="#"
                className="p-2 border border-white/10 hover:border-orange-500 hover:text-orange-500 transition-colors text-zinc-400"
              >
                <Youtube size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold uppercase mb-6 text-orange-500 tracking-widest text-sm font-sans">
              Liên kết nhanh
            </h4>
            <ul className="space-y-4 text-zinc-400 text-sm font-medium">
              <li>
                <Link
                  to="/services"
                  className="hover:text-white transition-colors uppercase italic"
                >
                  Dịch vụ
                </Link>
              </li>
              <li>
                <Link
                  to="/booking"
                  className="hover:text-white transition-colors uppercase italic"
                >
                  Đặt lịch ngay
                </Link>
              </li>
              <li>
                <Link
                  to="/blog"
                  className="hover:text-white transition-colors uppercase italic"
                >
                  Xu hướng tóc
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-white transition-colors uppercase italic"
                >
                  Liên hệ
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-bold uppercase mb-6 text-orange-500 tracking-widest text-sm font-sans">
              Thông tin liên hệ
            </h4>
            <ul className="space-y-4 text-zinc-400 text-sm font-medium">
              <li className="flex items-center gap-3">
                <MapPin size={16} className="text-orange-500 shrink-0" />
                <span>123 Đường Công Nghệ, Quận 1, TP.HCM</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={16} className="text-orange-500 shrink-0" />
                <span>0123 456 789</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={16} className="text-orange-500 shrink-0" />
                <span>contact@thinhstyle.com</span>
              </li>
            </ul>
          </div>

          {/* Working Hours */}
          <div>
            <h4 className="font-bold uppercase mb-6 text-orange-500 tracking-widest text-sm font-sans">
              Giờ làm việc
            </h4>
            <ul className="space-y-4 text-zinc-400 text-sm italic">
              <li className="flex justify-between border-b border-white/5 pb-2">
                <span>Thứ 2 - Thứ 6</span>
                <span className="text-white">08:30 - 21:00</span>
              </li>
              <li className="flex justify-between border-b border-white/5 pb-2">
                <span>Thứ 7 - CN</span>
                <span className="text-white">08:00 - 22:00</span>
              </li>
              <li className="text-[10px] text-zinc-600 uppercase tracking-widest mt-4">
                * Khuyến khích đặt lịch trước để tránh chờ đợi
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-zinc-600 text-[10px] uppercase tracking-widest font-sans">
            © 2026 Thinh Style Barber Shop. All rights reserved.
          </p>
          <p className="text-zinc-600 text-[10px] uppercase tracking-widest font-sans">
            Powered by Tech System v4.0
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
