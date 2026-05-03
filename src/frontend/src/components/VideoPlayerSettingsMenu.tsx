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

interface VideoPlayerSettingsMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  playbackSpeed: number;
  onPlaybackSpeedChange: (speed: number) => void;
  qualityOptions?: { url: string; label: string }[];
  selectedQuality?: number;
  onQualityChange?: (index: number) => void;
}

export default function VideoPlayerSettingsMenu({
  open,
  onOpenChange,
  playbackSpeed,
  onPlaybackSpeedChange,
  qualityOptions = [],
  selectedQuality = 0,
  onQualityChange,
}: VideoPlayerSettingsMenuProps) {
  const speedOptions = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[320px]">
        <SheetHeader>
          <SheetTitle>Player Settings</SheetTitle>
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
          {qualityOptions.length > 0 && onQualityChange && (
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
                    // biome-ignore lint/suspicious/noArrayIndexKey: quality options keyed by index
                    <SelectItem key={index} value={index.toString()}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
