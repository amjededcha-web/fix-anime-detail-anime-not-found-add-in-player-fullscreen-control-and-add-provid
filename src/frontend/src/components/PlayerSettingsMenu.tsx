import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Minus, Plus, RotateCcw } from "lucide-react";

interface PlayerSettingsMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  playbackSpeed: number;
  onPlaybackSpeedChange: (speed: number) => void;
  qualityOptions: { url: string; label: string }[];
  selectedQuality: number;
  onQualityChange: (index: number) => void;
  subtitleSize: number;
  onSubtitleSizeChange: (size: number) => void;
  subtitleDelay: number;
  onSubtitleDelayChange: (delay: number) => void;
}

export default function PlayerSettingsMenu({
  open,
  onOpenChange,
  playbackSpeed,
  onPlaybackSpeedChange,
  qualityOptions,
  selectedQuality,
  onQualityChange,
  subtitleSize,
  onSubtitleSizeChange,
  subtitleDelay,
  onSubtitleDelayChange,
}: PlayerSettingsMenuProps) {
  const speedOptions = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

  const handleSubtitleDelayIncrease = () => {
    onSubtitleDelayChange(subtitleDelay + 0.5);
  };

  const handleSubtitleDelayDecrease = () => {
    onSubtitleDelayChange(subtitleDelay - 0.5);
  };

  const handleResetSubtitleDelay = () => {
    onSubtitleDelayChange(0);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[320px]">
        <SheetHeader>
          <SheetTitle className="text-right">Settings</SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Playback Speed */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Playback Speed</Label>
            <Select
              value={playbackSpeed.toString()}
              onValueChange={(value) =>
                onPlaybackSpeedChange(Number.parseFloat(value))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {speedOptions.map((speed) => (
                  <SelectItem key={speed} value={speed.toString()}>
                    {speed}x
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Quality Selection */}
          {qualityOptions.length > 0 && (
            <div className="space-y-3">
              <Label className="text-sm font-medium">Quality</Label>
              <Select
                value={selectedQuality.toString()}
                onValueChange={(value) =>
                  onQualityChange(Number.parseInt(value))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {qualityOptions.map((option, index) => (
                    <SelectItem
                      // biome-ignore lint/suspicious/noArrayIndexKey: static list with no reordering
                      key={index}
                      value={index.toString()}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Subtitle Size */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Subtitle Size</Label>
              <span className="text-sm text-muted-foreground">
                {subtitleSize}%
              </span>
            </div>
            <Slider
              value={[subtitleSize]}
              min={50}
              max={200}
              step={10}
              onValueChange={(value) => onSubtitleSizeChange(value[0])}
            />
          </div>

          {/* Subtitle Delay */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Subtitle Delay</Label>
              <span className="text-sm text-muted-foreground">
                {subtitleDelay.toFixed(1)}s
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handleSubtitleDelayDecrease}
                className="flex-shrink-0"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleResetSubtitleDelay}
                className="flex-1"
                disabled={subtitleDelay === 0}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleSubtitleDelayIncrease}
                className="flex-shrink-0"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
