import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Clock, Scissors, ArrowRight, Star } from "lucide-react";
import type { Service, ServiceCategory, APIResponse } from "@/types";

const Services = () => {
  // 1. Lấy danh sách danh mục
  const { data: categories = [], isLoading: loadingCats } = useQuery<
    ServiceCategory[]
  >({
    queryKey: ["publicCategories"],
    queryFn: async () => {
      const res = await axiosInstance.get("/services/categories");
      return res.data.data;
    },
  });

  // 2. Lấy danh sách tất cả dịch vụ
  const { data: services = [], isLoading: loadingServices } = useQuery<
    Service[]
  >({
    queryKey: ["servicesActive"],
    queryFn: async () => {
      const res = await axiosInstance.get<APIResponse<Service[]>>("/services");
      return res.data.data;
    },
  });

  if (loadingCats || loadingServices) return <LoadingScreen />;

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      {/* HEADER SECTION */}
      <section className="relative h-[40vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=2074')] bg-cover bg-center opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black" />

        <div className="relative z-10 text-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-orange-500 font-black tracking-[0.3em] uppercase text-sm"
          >
            Thinh Style Menu
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter mt-2"
          >
            Dịch Vụ <span className="text-orange-500">&</span> Bảng Giá
          </motion.h1>
        </div>
      </section>

      {/* CATEGORIES NAVIGATION (Optional: Quick jump) */}
      <div className="sticky top-0 z-40 bg-black/80 backdrop-blur-md border-b border-white/5 py-4 overflow-x-auto">
        <div className="container mx-auto px-4 flex justify-center gap-6 whitespace-nowrap">
          {categories.map((cat) => (
            <a
              key={cat.id}
              href={`#cat-${cat.id}`}
              className="text-xs font-bold uppercase tracking-widest hover:text-orange-500 transition-colors"
            >
              {cat.name}
            </a>
          ))}
        </div>
      </div>

      {/* SERVICES LIST BY CATEGORY */}
      <div className="container mx-auto px-4 mt-20 space-y-32">
        {categories.map((category) => {
          const categoryServices = services.filter(
            (s) => s.categoryId === category.id,
          );
          if (categoryServices.length === 0) return null;

          return (
            <section
              key={category.id}
              id={`cat-${category.id}`}
              className="scroll-mt-32"
            >
              <div className="flex items-center gap-4 mb-12">
                <h2 className="text-3xl font-black italic uppercase tracking-tighter">
                  {category.name}
                </h2>
                <div className="h-[2px] flex-grow bg-gradient-to-r from-orange-500/50 to-transparent" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {categoryServices.map((service) => (
                  <ServiceDetailCard key={service.id} service={service} />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* CTA SECTION */}
      <section className="container mx-auto px-4 mt-40">
        <div className="bg-zinc-900 border border-orange-500/20 p-12 text-center relative overflow-hidden">
          <Scissors
            className="absolute -left-10 -bottom-10 text-white/5"
            size={200}
          />
          <div className="relative z-10">
            <h2 className="text-3xl font-black italic uppercase mb-4">
              Sẵn sàng để thay đổi diện mạo?
            </h2>
            <p className="text-zinc-400 mb-8 max-w-lg mx-auto uppercase text-xs tracking-widest font-bold">
              Đặt lịch ngay để nhận sự tư vấn tận tâm từ đội ngũ Stylist hàng
              đầu tại Thinh Style.
            </p>
            <Button
              asChild
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-black font-black px-10 h-14 rounded-none skew-x-[-12deg]"
            >
              <Link
                to="/booking"
                className="skew-x-[12deg] flex items-center gap-2"
              >
                ĐẶT LỊCH NGAY <ArrowRight size={20} />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

const ServiceDetailCard = ({ service }: { service: Service }) => (
  <motion.div
    whileHover={{ y: -5 }}
    className="group bg-zinc-900/50 border border-white/5 hover:border-orange-500/30 transition-all p-6 flex flex-col"
  >
    <div className="aspect-video overflow-hidden mb-6 bg-zinc-800">
      <img
        src={
          service.image ||
          "https://images.unsplash.com/photo-1512690199101-85a532ad764b?q=80&w=600"
        }
        alt={service.name}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-70 group-hover:opacity-100"
      />
    </div>
    <div className="flex-grow">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-xl font-bold uppercase italic tracking-tight group-hover:text-orange-500 transition-colors">
          {service.name}
        </h3>
        <span className="text-orange-500 font-black text-lg">
          {service.price.toLocaleString()}đ
        </span>
      </div>
      <div className="flex items-center gap-3 text-zinc-500 text-[10px] uppercase font-bold tracking-widest mb-4">
        <div className="flex items-center gap-1">
          <Clock size={12} /> {service.totalDuration} Phút
        </div>
        <div className="flex items-center gap-1">
          <Star size={10} fill="currentColor" className="text-orange-500" /> Phổ
          biến
        </div>
      </div>
      <p className="text-zinc-400 text-sm leading-relaxed line-clamp-2">
        Trải nghiệm quy trình cắt tóc kỹ thuật cao kết hợp gội đầu thư giãn và
        tạo kiểu chuyên nghiệp.
      </p>
    </div>
    <Button
      variant="link"
      asChild
      className="p-0 h-auto mt-6 text-orange-500 justify-start hover:gap-3 transition-all"
    >
      <Link
        to="/booking"
        className="flex items-center gap-2 text-xs font-black italic uppercase"
      >
        Chọn dịch vụ này <ArrowRight size={14} />
      </Link>
    </Button>
  </motion.div>
);

const LoadingScreen = () => (
  <div className="h-screen bg-black flex flex-col items-center justify-center">
    <div className="w-12 h-12 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
    <span className="text-orange-500 font-black italic tracking-widest text-xs uppercase">
      Loading Menu...
    </span>
  </div>
);

export default Services;
