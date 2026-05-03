import { AlertTriangle, ExternalLink, RefreshCw } from "lucide-react";
import React, { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  onRetry?: () => void;
  videoUrl?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class VideoPlayerErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Video player error:", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    this.props.onRetry?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="w-full h-full min-h-[200px] bg-card rounded-xl flex flex-col items-center justify-center gap-4 p-6 border border-border/50"
          dir="rtl"
        >
          <div className="w-14 h-14 rounded-full bg-destructive/10 border border-destructive/20 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-destructive" />
          </div>

          <div className="text-center">
            <h3 className="text-foreground font-semibold mb-1">
              حدث خطأ أثناء تشغيل الفيديو
            </h3>
            <p className="text-muted-foreground text-sm">
              تعذر تحميل مشغل الفيديو
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={this.handleRetry}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-foreground text-sm font-medium transition-all hover:bg-secondary/80 active:scale-95"
            >
              <RefreshCw className="w-4 h-4" />
              <span>إعادة المحاولة</span>
            </button>

            {this.props.videoUrl && (
              <a
                href={this.props.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all active:scale-95"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.85 0.14 75), oklch(0.65 0.16 65))",
                  color: "oklch(0.08 0.005 240)",
                }}
              >
                <ExternalLink className="w-4 h-4" />
                <span>فتح خارجياً</span>
              </a>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
