import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { axiosInstance } from "@/lib/axios";
import { toast } from "sonner";
import { Edit3, Plus, ListTree, Eye, EyeOff, Scissors } from "lucide-react";
import { useState } from "react";
import type { ServiceCategory, Service, APIResponse } from "@/types";
import CategoryFormModal from "./service/CategoryFormModal";
import { cn } from "@/lib/utils";

const CategoryManagement = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategory | null>(null);

  const { data: categories = [], isLoading: loadingCat } = useQuery<
    ServiceCategory[]
  >({
    queryKey: ["adminCategories"],
    queryFn: () =>
      axiosInstance
        .get<
          APIResponse<ServiceCategory[]>
        >("/services/categories?includeInactive=true")
        .then((res) => res.data.data),
  });

  const { data: services = [] } = useQuery<Service[]>({
    queryKey: ["adminServices"],
    queryFn: () =>
      axiosInstance
        .get<APIResponse<Service[]>>("/services")
        .then((res) => res.data.data),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      axiosInstance.patch(`/services/categories/${id}`, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminCategories"] });
      toast.success("Đã cập nhật trạng thái");
    },
  });

  if (loadingCat)
    return (
      <div className="p-6 text-orange font-black italic animate-pulse flex items-center gap-2">
        <ListTree size={20} className="animate-spin" /> ĐANG TẢI...
      </div>
    );

  return (
    <div className="p-6 bg-black min-h-screen text-white">
      <div className="flex justify-between items-center mb-8 border-b border-zinc-900 pb-6">
        <div>
          <h1 className="text-2xl font-black italic uppercase tracking-tighter">
            Danh mục <span className="text-orange">Dịch vụ</span>
          </h1>
          <p className="text-zinc-500 text-[9px] uppercase tracking-[0.2em] font-bold">
            ThinhStyle Management
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedCategory(null);
            setIsModalOpen(true);
          }}
          className="bg-orange hover:bg-orange/80 text-black font-black uppercase italic rounded-none h-10 text-xs px-6 shadow-lg shadow-orange/10"
        >
          <Plus className="w-4 h-4 mr-1 stroke-[3px]" /> Thêm mới
        </Button>
      </div>

      <div className="grid gap-3 max-w-4xl">
        {categories.map((cat: ServiceCategory) => {
          const serviceCount = services.filter(
            (s: Service) => s.categoryId === cat.id,
          ).length;

          return (
            <div
              key={cat.id}
              className={cn(
                "group relative p-8 rounded-xl flex justify-between items-center transition-all duration-400 border",
                cat.isActive
                  ? "bg-zinc-900/40 border-zinc-800/50 hover:border-orange/40"
                  : "bg-zinc-950 border-zinc-900 opacity-60 grayscale-[0.5]",
              )}
            >
              <div className="flex items-center gap-4">
                <div
                  className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center border transition-all",
                    cat.isActive
                      ? "bg-zinc-900 text-orange border-zinc-700 shadow-inner shadow-orange/5"
                      : "bg-black text-zinc-600 border-zinc-900",
                  )}
                >
                  <ListTree size={20} />
                </div>
                <div>
                  <h3
                    className={cn(
                      "font-bold uppercase italic text-sm tracking-tight transition-colors",
                      cat.isActive
                        ? "text-zinc-100 group-hover:text-orange"
                        : "text-zinc-500",
                    )}
                  >
                    {cat.name}
                  </h3>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span
                      className={cn(
                        "flex items-center gap-1 text-[8px] font-black uppercase px-1.5 py-0.5 rounded",
                        cat.isActive
                          ? "text-green-500 bg-green-500/5"
                          : "text-zinc-500 bg-zinc-900",
                      )}
                    >
                      {cat.isActive ? <Eye size={10} /> : <EyeOff size={10} />}
                      {cat.isActive ? "Hiển thị" : "Đã ẩn"}
                    </span>
                    <span className="flex items-center gap-1 text-[8px] font-black uppercase text-zinc-500">
                      <Scissors size={10} /> {serviceCount} Dịch vụ
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex flex-col items-center gap-1">
                  <Switch
                    checked={cat.isActive}
                    onCheckedChange={(val) =>
                      toggleMutation.mutate({ id: cat.id, isActive: val })
                    }
                    className={cn(
                      "scale-75 transition-all",
                      // Khi check thì xanh, không check thì xám đậm
                      "data-[state=checked]:bg-green-600 data-[state=unchecked]:bg-zinc-800",
                    )}
                  />
                  <span className="text-[7px] font-black text-zinc-600 uppercase">
                    Status
                  </span>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setIsModalOpen(true);
                  }}
                  className="w-9 h-9 rounded-lg bg-zinc-900/50 border border-zinc-800 hover:bg-orange hover:text-black transition-all"
                >
                  <Edit3 size={16} />
                </Button>
              </div>

              {/* Vạch nhỏ chỉ thị bên cạnh */}
              {cat.isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-5 bg-orange rounded-r-full" />
              )}
            </div>
          );
        })}
      </div>

      <CategoryFormModal
        isOpen={isModalOpen}
        category={selectedCategory}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default CategoryManagement;
