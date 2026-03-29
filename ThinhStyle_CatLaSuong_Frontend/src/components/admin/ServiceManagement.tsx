import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { axiosInstance } from "@/lib/axios";
import { toast } from "sonner";
import type { Service, APIResponse, ServiceCategory } from "@/types";
import {
  Plus,
  Scissors,
  LayoutGrid,
  Clock,
  Tag,
  AlertCircle,
} from "lucide-react";
import { useState } from "react";
import ServiceFormModal from "./service/ServiceFormModal";
import { cn } from "@/lib/utils";

const ServiceManagement = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  // Lấy danh sách dịch vụ (bao gồm cả những cái đã ẩn)
  const { data: services = [], isLoading } = useQuery<Service[]>({
    queryKey: ["adminServices"],
    queryFn: () =>
      axiosInstance
        .get<APIResponse<Service[]>>("/services?includeInactive=true")
        .then((res) => res.data.data),
  });

  const { data: categories = [] } = useQuery<ServiceCategory[]>({
    queryKey: ["adminCategories"],
    queryFn: () =>
      axiosInstance
        .get<
          APIResponse<ServiceCategory[]>
        >("/services/categories?includeInactive=true")
        .then((res) => res.data.data),
  });

  // Mutation thay đổi trạng thái ẩn/hiện
  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      axiosInstance.patch(`/services/${id}`, { isActive }), // Backend dùng router.patch("/:id")
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminServices"] });
      toast.success("Cập nhật trạng thái thành công");
    },
    onError: (error) => {
      console.error(error);
      toast.error("Không thể thay đổi trạng thái");
    },
  });

  if (isLoading)
    return (
      <div className="h-screen flex items-center justify-center text-orange animate-pulse font-black italic">
        ĐANG ĐỒNG BỘ HỆ THỐNG...
      </div>
    );

  return (
    <div className="p-6 bg-black min-h-screen text-white">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-10 border-b border-zinc-900 pb-8">
        <div>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter flex items-center gap-3">
            <LayoutGrid className="text-orange" /> Quản lý{" "}
            <span className="text-orange">Dịch vụ</span>
          </h1>
          <p className="text-[10px] text-zinc-500 font-bold uppercase mt-1 italic">
            Thiết lập danh sách dịch vụ hiển thị tại Salon
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedService(null);
            setIsModalOpen(true);
          }}
          className="bg-orange hover:bg-orange/80 text-black font-black uppercase italic rounded-none px-8 transition-all"
        >
          <Plus className="w-5 h-5 mr-2 stroke-[3px]" /> Thêm dịch vụ mới
        </Button>
      </div>

      {/* Grid Danh sách */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service: Service) => {
          const category = categories.find((c) => c.id === service.categoryId);
          return (
            <div
              key={service.id}
              className={cn(
                "group bg-zinc-900/30 border transition-all duration-500 relative overflow-hidden",
                service.isActive
                  ? "border-zinc-800 hover:border-orange/40 shadow-lg shadow-black"
                  : "border-red-950/30 bg-zinc-950",
              )}
            >
              {/* Ribbon báo ẩn */}
              {!service.isActive && (
                <div className="absolute top-0 right-0 bg-red-600 text-white text-[8px] font-black px-2 py-1 z-10 uppercase italic">
                  Đã ẩn
                </div>
              )}

              <div className="p-5">
                <div className="flex gap-5">
                  {/* Image/Icon Box */}
                  <div
                    className={cn(
                      "w-24 h-24 rounded-none border shrink-0 transition-all duration-500 overflow-hidden bg-black",
                      service.isActive
                        ? "border-zinc-700 group-hover:border-orange"
                        : "border-zinc-900 grayscale",
                    )}
                  >
                    {service.image ? (
                      <img
                        alt={service.name}
                        src={service.image}
                        className={cn(
                          "w-full h-full object-cover",
                          !service.isActive && "opacity-30",
                        )}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-800">
                        <Scissors size={32} />
                      </div>
                    )}
                  </div>

                  {/* Info Box */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-black uppercase bg-zinc-800 text-orange px-2 py-0.5 flex items-center gap-1 border border-zinc-700">
                        <Tag size={10} className="fill-orange" />{" "}
                        {category?.name || "Dịch vụ"}
                      </span>

                      <Switch
                        checked={service.isActive}
                        onCheckedChange={(val) =>
                          toggleMutation.mutate({
                            id: service.id,
                            isActive: val,
                          })
                        }
                        disabled={toggleMutation.isPending}
                        className="scale-75 data-[state=checked]:bg-green-600 data-[state=unchecked]:bg-zinc-700 border-none"
                      />
                    </div>

                    <h3
                      className={cn(
                        "font-black uppercase italic text-sm mt-3 truncate leading-none transition-colors",
                        service.isActive
                          ? "text-white group-hover:text-orange"
                          : "text-zinc-600",
                      )}
                    >
                      {service.name}
                    </h3>

                    <p
                      className={cn(
                        "text-xl font-black mt-1",
                        service.isActive ? "text-white" : "text-zinc-700",
                      )}
                    >
                      {service.price.toLocaleString()}đ
                    </p>

                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-[10px] text-zinc-500 flex items-center gap-1 font-bold italic uppercase">
                        <Clock size={12} className="text-orange" />{" "}
                        {service.totalDuration} Phút
                      </span>
                    </div>
                  </div>
                </div>

                {/* Nút Sửa duy nhất */}
                <div className="mt-5 pt-5 border-t border-zinc-900/50">
                  <Button
                    onClick={() => {
                      setSelectedService(service);
                      setIsModalOpen(true);
                    }}
                    variant="outline"
                    className={cn(
                      "w-full h-10 text-[11px] font-black uppercase italic rounded-none transition-all",
                      service.isActive
                        ? "border-zinc-800 hover:bg-white hover:text-black"
                        : "border-zinc-900 text-zinc-600 hover:border-zinc-700",
                    )}
                  >
                    Chỉnh sửa thông số
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {services.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-zinc-900">
          <AlertCircle size={48} className="text-zinc-800 mb-4" />
          <p className="text-zinc-500 font-bold italic uppercase">
            Chưa có dịch vụ nào trong hệ thống
          </p>
        </div>
      )}

      <ServiceFormModal
        isOpen={isModalOpen}
        service={selectedService}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default ServiceManagement;
