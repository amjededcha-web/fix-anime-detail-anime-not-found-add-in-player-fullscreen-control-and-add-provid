import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Star, Trash2, Tv } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useTvDevices } from "../hooks/useTvDevices";

interface SelectTvDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectDevice: (deviceId: string, deviceName: string) => void;
}

export default function SelectTvDialog({
  open,
  onOpenChange,
  onSelectDevice,
}: SelectTvDialogProps) {
  const {
    devices,
    preferredDeviceId,
    addDevice,
    removeDevice,
    setPreferredDevice,
  } = useTvDevices();
  const [newDeviceName, setNewDeviceName] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleAddDevice = () => {
    if (!newDeviceName.trim()) {
      toast.error("الرجاء إدخال اسم الجهاز");
      return;
    }

    addDevice(newDeviceName);
    setNewDeviceName("");
    setIsAdding(false);
    toast.success("تم إضافة الجهاز");
  };

  const handleSelectDevice = (deviceId: string, deviceName: string) => {
    onSelectDevice(deviceId, deviceName);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Tv className="h-5 w-5" />
            اختيار التلفاز
          </DialogTitle>
          <DialogDescription>
            اختر جهازاً من القائمة أو أضف جهازاً جديداً
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Device List */}
          {devices.length > 0 ? (
            <div className="space-y-2">
              {devices.map((device) => (
                <div
                  key={device.id}
                  className="flex items-center gap-2 p-3 rounded-lg border hover:bg-accent/50 transition-colors"
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setPreferredDevice(device.id)}
                    className={
                      preferredDeviceId === device.id ? "text-yellow-500" : ""
                    }
                  >
                    <Star
                      className={`h-4 w-4 ${
                        preferredDeviceId === device.id ? "fill-current" : ""
                      }`}
                    />
                  </Button>
                  <button
                    type="button"
                    onClick={() => handleSelectDevice(device.id, device.name)}
                    className="flex-1 text-right"
                  >
                    <p className="font-medium">{device.name}</p>
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      removeDevice(device.id);
                      toast.success("تم حذف الجهاز");
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-sm text-muted-foreground py-4">
              لا توجد أجهزة محفوظة
            </p>
          )}

          {/* Add Device Form */}
          {isAdding ? (
            <div className="space-y-3 p-4 border rounded-lg">
              <Label htmlFor="deviceName">اسم الجهاز</Label>
              <Input
                id="deviceName"
                value={newDeviceName}
                onChange={(e) => setNewDeviceName(e.target.value)}
                placeholder="مثال: تلفاز غرفة المعيشة"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleAddDevice();
                  }
                }}
              />
              <div className="flex gap-2">
                <Button onClick={handleAddDevice} className="flex-1">
                  إضافة
                </Button>
                <Button
                  onClick={() => {
                    setIsAdding(false);
                    setNewDeviceName("");
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  إلغاء
                </Button>
              </div>
            </div>
          ) : (
            <Button
              onClick={() => setIsAdding(true)}
              variant="outline"
              className="w-full"
            >
              إضافة جهاز جديد
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
