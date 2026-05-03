import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Play, RotateCcw } from "lucide-react";
import { useState } from "react";

interface ResumePromptDialogProps {
  open: boolean;
  onChoice: (resume: boolean) => void;
  savedSeconds: number;
}

export default function ResumePromptDialog({
  open,
  onChoice,
  savedSeconds,
}: ResumePromptDialogProps) {
  const [isChoosing, setIsChoosing] = useState(false);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleChoice = (resume: boolean) => {
    setIsChoosing(true);
    onChoice(resume);
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-xl">استكمال المشاهدة؟</DialogTitle>
          <DialogDescription className="text-base">
            لديك موضع محفوظ عند {formatTime(savedSeconds)}. هل تريد المتابعة من
            حيث توقفت؟
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-row gap-2 sm:justify-start">
          <Button
            onClick={() => handleChoice(true)}
            disabled={isChoosing}
            className="flex-1 gap-2"
          >
            <Play className="h-4 w-4" />
            متابعة من حيث توقفت
          </Button>
          <Button
            onClick={() => handleChoice(false)}
            disabled={isChoosing}
            variant="outline"
            className="flex-1 gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            البدء من البداية
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
