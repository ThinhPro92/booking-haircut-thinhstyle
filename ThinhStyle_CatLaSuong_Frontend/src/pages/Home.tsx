import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Star, Clock, ArrowRight, Scissors, BookOpen } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Blog, HomeData, Review, Service } from "@/types";

const BANNERS = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=2070",
    title: "Thinh <span class='text-orange-500'>Style</span>",
    sub: "Nâng tầm vẻ đẹp phái mạnh hiện đại",
    cta: "ĐẶT LỊCH NGAY",
    link: "/booking",
  },
  {
    id: 2,
    image:
      "https://media.istockphoto.com/id/1020439322/vi/anh/d%E1%BB%A5ng-c%E1%BB%A5-l%C3%A0m-t%C3%B3c-tr%C3%AAn-n%E1%BB%81n-%C4%91en-v%E1%BB%9Bi-kh%C3%B4ng-gian-sao-ch%C3%A9p-%E1%BB%9F-gi%E1%BB%AFa.jpg?s=2048x2048&w=is&k=20&c=zgSiGBO775DUOS2rhjHoRnkO5QP-sib_-TrLVOYCfRM=",
    title: "Công Nghệ <span class='text-orange-500'>Barber</span>",
    sub: "Trải nghiệm quy trình dịch vụ chuẩn 4.0",
    cta: "KHÁM PHÁ DỊCH VỤ",
    link: "/services",
  },
];

const Home = () => {
  const [currentBanner, setCurrentBanner] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev === BANNERS.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const { data, isLoading } = useQuery<HomeData>({
    queryKey: ["publicHome"],
    queryFn: async () => {
      const res = await axiosInstance.get("/public/home");
      return res.data.data;
    },
  });

  if (isLoading) return <LoadingScreen />;
  const latestServices = data?.activeServices?.slice(0, 4) || [];
  const latestBlogs = data?.activeBlogs?.slice(0, 3) || [];
  const allReviews = data?.publicReviews || [];
  return (
    <div className="min-h-screen bg-black text-white font-sans overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentBanner}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${BANNERS[currentBanner].image})` }}
          />
        </AnimatePresence>

        <div className="relative z-20 text-center px-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentBanner}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -30, opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1
                className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-none drop-shadow-2xl"
                dangerouslySetInnerHTML={{
                  __html: BANNERS[currentBanner].title,
                }}
              />
              <p className="text-zinc-300 mt-4 tracking-[0.3em] uppercase text-sm md:text-base font-bold drop-shadow-lg">
                {BANNERS[currentBanner].sub}
              </p>

              {/* Button CTA - Đã sửa màu cam rực rỡ và text đen đậm */}
              <Button
                asChild
                size="lg"
                className="mt-10 !bg-orange-500 hover:!bg-orange-600 !text-black font-black px-12 h-16 rounded-none skew-x-[-12deg] shadow-[0_0_20px_rgba(249,115,22,0.4)] border-none"
              >
                <Link
                  to={BANNERS[currentBanner].link}
                  className="skew-x-[12deg] flex items-center gap-2 text-lg uppercase tracking-tight"
                >
                  {BANNERS[currentBanner].cta}{" "}
                  <ArrowRight size={22} strokeWidth={3} />
                </Link>
              </Button>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <div className="container mx-auto px-4 space-y-32 py-20 pb-40">
        {/* 1.5 EXPLORE CARDS */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 -mt-40 relative z-30">
          <Link to="/services" className="group">
            <div className="bg-zinc-900 border border-white/10 p-10 hover:border-orange-500/50 transition-all relative overflow-hidden h-full shadow-2xl">
              <div className="relative z-10">
                <Scissors className="text-orange-500 mb-6" size={40} />
                <h3 className="text-2xl font-black uppercase italic tracking-tighter">
                  Khám phá dịch vụ
                </h3>
                <p className="text-zinc-500 mt-2 text-sm uppercase tracking-widest font-bold">
                  Bảng giá & Combo chăm sóc
                </p>
              </div>
              <Scissors
                className="absolute right-[-20px] bottom-[-20px] opacity-5 group-hover:scale-110 transition-transform text-white"
                size={150}
              />
            </div>
          </Link>

          <Link to="/blog" className="group">
            <div className="bg-zinc-900 border border-white/10 p-10 hover:border-orange-500/50 transition-all relative overflow-hidden h-full shadow-2xl">
              <div className="relative z-10">
                <BookOpen className="text-orange-500 mb-6" size={40} />
                <h3 className="text-2xl font-black uppercase italic tracking-tighter">
                  Kiểu tóc Hot 2026
                </h3>
                <p className="text-zinc-500 mt-2 text-sm uppercase tracking-widest font-bold">
                  Xu hướng & Bí quyết làm đẹp
                </p>
              </div>
              <BookOpen
                className="absolute right-[-20px] bottom-[-20px] opacity-5 group-hover:scale-110 transition-transform text-white"
                size={150}
              />
            </div>
          </Link>
        </section>

        {/* CÁC PHẦN KHÁC (Service, Review, Blog) GIỮ NGUYÊN */}
        <section>
          <div className="flex justify-between items-end mb-12">
            <TitleSection sub="Dịch vụ" main="Combo Đẳng Cấp" />
            <Link
              to="/services"
              className="text-orange-500 font-bold uppercase italic text-xs flex items-center gap-2 hover:gap-4 transition-all pb-2"
            >
              Xem tất cả dịch vụ <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {latestServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </section>

        <section className="bg-zinc-950 -mx-4 py-20 border-y border-white/5 overflow-hidden">
          <div className="px-4 mb-12">
            <TitleSection sub="Đánh giá" main="Khách hàng nói gì" />
          </div>

          <div className="relative flex overflow-x-hidden">
            {/* Tạo dải card chạy liên tục */}
            <motion.div
              className="flex gap-8 whitespace-nowrap"
              animate={{ x: ["0%", "-50%"] }}
              transition={{ ease: "linear", duration: 30, repeat: Infinity }}
            >
              {[...allReviews].map((review, index) => (
                <div
                  key={index}
                  className="w-[350px] shrink-0 whitespace-normal"
                >
                  <ReviewCard review={review} />
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        <section>
          <div className="flex justify-between items-end mb-12">
            <TitleSection sub="Xu hướng" main="Blog Tóc Nam" />
            <Link
              to="/blog"
              className="text-orange-500 font-bold uppercase italic text-xs flex items-center gap-2 hover:gap-4 transition-all pb-2"
            >
              Đọc thêm bài viết <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {latestBlogs.map((blog) => (
              <BlogCard key={blog.id} blog={blog} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

// ... Các Sub-components TitleSection, ServiceCard, ReviewCard, BlogCard, LoadingScreen giữ nguyên như bản trước ...
const TitleSection = ({ sub, main }: { sub: string; main: string }) => (
  <div className="mb-12 border-l-2 border-orange-500 pl-4">
    <span className="text-orange-500 font-bold tracking-[0.2em] uppercase text-xs">
      {sub}
    </span>
    <h2 className="text-4xl font-black italic uppercase mt-2 tracking-tighter">
      {main}
    </h2>
  </div>
);

const ServiceCard = ({ service }: { service: Service }) => (
  <div className="group bg-zinc-900 border border-white/5 hover:border-orange-500/50 transition-all overflow-hidden flex flex-col h-full">
    <div className="aspect-[3/4] overflow-hidden bg-zinc-800 relative">
      <img
        src={
          service.image ||
          "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?q=80&w=600"
        }
        alt={service.name}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-80"
      />
    </div>
    <div className="p-6 flex flex-col flex-grow">
      <h3 className="font-bold text-lg group-hover:text-orange-500 transition-colors uppercase italic tracking-tighter line-clamp-1">
        {service.name}
      </h3>
      <div className="mt-auto pt-4 flex justify-between items-end">
        <div>
          <p className="text-xl font-black text-white">
            {service.price.toLocaleString()}đ
          </p>
          <div className="flex items-center gap-1 text-zinc-500 text-[10px] mt-1 uppercase tracking-widest font-bold">
            <Clock size={12} /> {service.totalDuration} phút
          </div>
        </div>
        <div className="w-8 h-8 flex items-center justify-center border border-white/10 group-hover:bg-orange-500 group-hover:text-black transition-all">
          <ArrowRight size={14} />
        </div>
      </div>
    </div>
  </div>
);

const ReviewCard = ({ review }: { review: Review }) => {
  // Tạo tên hiển thị mặc định nếu customerName bị undefined
  const displayName = review.customerName || "Khách hàng";

  return (
    <div className="bg-zinc-900/40 p-8 border border-white/5 hover:bg-zinc-900 transition-colors group">
      <div className="flex items-center gap-4 mb-6">
        <Avatar className="h-10 w-10 border border-orange-500/20">
          <AvatarImage src={review.customerAvatar} />
          <AvatarFallback className="bg-orange-500 text-black font-bold">
            {/* Dùng Optional Chaining và xử lý ký tự đầu an toàn */}
            {displayName.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-bold text-sm uppercase italic">{displayName}</p>
          <div className="flex text-orange-500 gap-0.5 mt-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={10} fill="currentColor" />
            ))}
          </div>
        </div>
      </div>
      <p className="text-zinc-400 italic text-sm leading-relaxed border-l border-orange-500/30 pl-4">
        "{review.comment || "Không có bình luận"}"
      </p>
      {review.reply && (
        <div className="mt-auto pt-4">
          <div className="bg-white/5 p-4 border-t border-orange-500/20 relative">
            <p className="text-zinc-300 text-xs leading-relaxed italic">
              admin: {review.reply}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

const BlogCard = ({ blog }: { blog: Blog }) => (
  <Link to={`/blog/${blog.id}`} className="group block">
    <div className="aspect-[16/10] overflow-hidden mb-6 bg-zinc-800 border border-white/5 relative">
      <img
        src={blog.coverImage}
        alt={blog.title}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-60 group-hover:opacity-100"
      />
      <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
    </div>
    <h3 className="font-bold text-xl group-hover:text-orange-500 transition-colors line-clamp-2 italic uppercase tracking-tighter">
      {blog.title}
    </h3>
  </Link>
);

const LoadingScreen = () => (
  <div className="h-screen bg-black flex flex-col items-center justify-center text-orange-500 font-sans">
    <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
    <p className="font-black italic tracking-widest text-[10px] uppercase">
      Thinh Style Tech Barber...
    </p>
  </div>
);

export default Home;
