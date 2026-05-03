import { Button } from "@/components/ui/button";
import { Download, Play, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { DownloadRecord } from "../utils/download";
import { deleteDownloadRecord, getDownloads } from "../utils/download";

function formatBytes(bytes?: number): string {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("ar-SA");
}

interface DownloadManagerProps {
  onPlayDownload?: (record: DownloadRecord) => void;
}

export default function DownloadManager({
  onPlayDownload,
}: DownloadManagerProps) {
  const [records, setRecords] = useState<DownloadRecord[]>([]);

  useEffect(() => {
    setRecords(getDownloads());
  }, []);

  const handleDelete = (id: string) => {
    deleteDownloadRecord(id);
    setRecords(getDownloads());
  };

  if (records.length === 0) {
    return (
      <div
        className="flex flex-col items-center gap-4 py-10 px-4 text-center rounded-2xl"
        style={{
          background: "oklch(0.09 0.03 285)",
          border: "1px solid oklch(0.2 0.07 290 / 0.6)",
        }}
        data-ocid="downloads.empty_state"
      >
        <Download
          className="h-12 w-12"
          style={{ color: "oklch(0.4 0.1 290)" }}
        />
        <div>
          <p className="text-sm font-bold font-cairo text-white/80">
            لا توجد تنزيلات
          </p>
          <p className="text-xs text-white/40 font-cairo mt-1">
            اضغط زر التنزيل في صفحة الحلقة لتحميل الحلقات
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: "oklch(0.09 0.03 285)",
        border: "1px solid oklch(0.2 0.07 290 / 0.6)",
      }}
    >
      {records.map((record, idx) => (
        <div
          key={record.id}
          className="flex items-center gap-3 px-4 py-3 transition-colors"
          style={{
            borderBottom:
              idx < records.length - 1
                ? "1px solid oklch(0.18 0.06 290 / 0.5)"
                : "none",
          }}
          data-ocid={`downloads.item.${idx + 1}`}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: "oklch(0.15 0.07 290 / 0.5)" }}
          >
            <Download
              className="h-4 w-4"
              style={{ color: "oklch(0.65 0.2 298)" }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white/90 font-cairo truncate">
              {record.animeName}
            </p>
            <p className="text-xs text-white/50 font-cairo mt-0.5">
              الحلقة {record.episodeNumber}
              {record.episodeTitle ? ` — ${record.episodeTitle}` : ""}
            </p>
            <p
              className="text-[10px] mt-0.5 font-cairo"
              style={{ color: "oklch(0.5 0.1 290)" }}
            >
              {formatDate(record.downloadDate)}
              {record.fileSize ? ` · ${formatBytes(record.fileSize)}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {onPlayDownload && (
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-purple-400 hover:bg-purple-900/30"
                onClick={() => onPlayDownload(record)}
                data-ocid={`downloads.edit_button.${idx + 1}`}
                title="تشغيل"
              >
                <Play className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-red-400/60 hover:text-red-400 hover:bg-red-900/20"
              onClick={() => handleDelete(record.id)}
              data-ocid={`downloads.delete_button.${idx + 1}`}
              title="حذف"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
