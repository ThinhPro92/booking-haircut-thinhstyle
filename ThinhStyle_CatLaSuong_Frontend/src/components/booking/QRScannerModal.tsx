import { useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string) => void;
}

const QRScannerModal = ({
  isOpen,
  onClose,
  onScanSuccess,
}: QRScannerModalProps) => {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Đợi một nhịp để Dialog render xong DOM
      const timer = setTimeout(() => {
        const element = document.getElementById("reader");
        if (element && !scannerRef.current) {
          scannerRef.current = new Html5QrcodeScanner(
            "reader",
            { fps: 10, qrbox: { width: 250, height: 250 } },
            false,
          );

          scannerRef.current.render(
            (decodedText) => {
              if (scannerRef.current) {
                scannerRef.current.clear().then(() => {
                  scannerRef.current = null;
                  onScanSuccess(decodedText);
                });
              }
            },
            (error) => {
              console.warn("QR Scan error:", error);
            },
          );
        }
      }, 300);

      return () => {
        clearTimeout(timer);
        if (scannerRef.current) {
          scannerRef.current.clear().catch(console.error);
          scannerRef.current = null;
        }
      };
    }
  }, [isOpen, onScanSuccess]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-zinc-800 sm:max-w-md p-6">
        <DialogHeader>
          <DialogTitle className="text-white font-black italic uppercase text-center text-xl">
            QUÉT MÃ <span className="text-orange">CHECK-IN</span>
          </DialogTitle>
        </DialogHeader>
        {/* Quan trọng: div này phải tồn tại */}
        <div className="relative mt-4">
          <div
            id="reader"
            className="overflow-hidden rounded-2xl border-2 border-orange/20 bg-black min-h-[300px]"
          ></div>
        </div>
        <p className="text-[10px] text-zinc-500 text-center uppercase font-bold mt-4 tracking-widest">
          Hướng camera về phía mã QR của khách hàng
        </p>
      </DialogContent>
    </Dialog>
  );
};

export default QRScannerModal;
