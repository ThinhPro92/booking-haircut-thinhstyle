import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Scissors } from "lucide-react";

const NotFound = () => {
  return (
    <div className="h-[calc(100vh-80px)] flex flex-col items-center justify-center bg-black text-white px-4 text-center">
      <motion.div
        initial={{ rotate: 0 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="mb-8 opacity-20"
      >
        <Scissors size={120} className="text-orange" />
      </motion.div>

      <h1 className="text-9xl font-black italic text-zinc-800 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 select-none">
        404
      </h1>

      <div className="relative z-10">
        <h2 className="text-4xl font-black italic uppercase mb-4">
          SAI <span className="text-orange">ĐƯỜNG RỒI</span> BẠN ƠI!
        </h2>
        <p className="text-zinc-500 max-w-md mx-auto mb-8 font-medium">
          Trang bạn đang tìm kiếm không tồn tại hoặc đã bị "cắt tỉa" khỏi hệ
          thống. Quay lại trang chủ để tiếp tục tút tát lại vẻ đẹp trai nhé!
        </p>

        <Button
          asChild
          className="bg-orange hover:bg-orange/90 text-black font-black px-10 h-14 rounded-none skew-x-[-12deg] transition-all"
        >
          <Link to="/" className="skew-x-[12deg]">
            QUAY LẠI TRANG CHỦ
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
