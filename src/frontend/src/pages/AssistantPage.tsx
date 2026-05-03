import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, Bot, Send, Sparkles, User } from "lucide-react";
import { useState } from "react";
import MobileTopBar from "../components/MobileTopBar";
import { useGetFavoriteCharacters } from "../hooks/useFavoriteCharacters";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetAllPlaybackPositions } from "../hooks/usePlaybackPosition";
import { useGetFavorites } from "../hooks/useQueries";
import { useGetWatchedEpisodes } from "../hooks/useWatchedEpisodes";
import {
  getAssistantResponse,
  sanitizeResponse,
} from "../utils/assistantRules";
import { generateSuggestions } from "../utils/assistantSuggestions";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

interface AssistantPageProps {
  onBack: () => void;
}

export default function AssistantPage({ onBack }: AssistantPageProps) {
  const { identity } = useInternetIdentity();
  const { data: favorites = [] } = useGetFavorites();
  const { data: watchedEpisodes = [] } = useGetWatchedEpisodes();
  const { data: playbackPositions = [] } = useGetAllPlaybackPositions();
  const { data: favoriteCharacters = [] } = useGetFavoriteCharacters();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "مرحباً! أنا المساعد الذكي لـ ZanxAnime. كيف يمكنني مساعدتك اليوم؟",
      timestamp: Date.now(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");

  const isAuthenticated = !!identity;

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputMessage.trim(),
      timestamp: Date.now(),
    };

    const rawResponse = getAssistantResponse(inputMessage);
    const safeResponse = sanitizeResponse(rawResponse);

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: safeResponse,
      timestamp: Date.now() + 1,
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setInputMessage("");
  };

  const suggestions = generateSuggestions({
    favorites,
    watchedEpisodes,
    playbackPositions: playbackPositions.map((p) => ({
      animeId: p.animeId,
      episodeId: p.episodeId,
    })),
    favoriteCharacters: favoriteCharacters.map((c) => c.id),
  });

  return (
    <div className="min-h-screen bg-background">
      <MobileTopBar title="المساعد الذكي" showBack onBack={onBack} />

      <div className="container max-w-4xl mx-auto px-4 py-8 pt-20">
        <Alert className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-right">
            المساعد لا يوفر روابط تحميل مباشرة أو محتوى محمي بحقوق النشر.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="chat" className="w-full" dir="rtl">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="chat">محادثة</TabsTrigger>
            <TabsTrigger value="suggestions">اقتراحات تلقائية</TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-right flex items-center gap-2">
                  <Bot className="h-5 w-5" />
                  الدردشة
                </CardTitle>
                <CardDescription className="text-right">
                  اسأل أي سؤال عن الأنمي والحلقات والشخصيات والمواسم
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px] pr-4 mb-4">
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex gap-3 ${
                          message.role === "user"
                            ? "flex-row-reverse"
                            : "flex-row"
                        }`}
                      >
                        <div
                          className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                            message.role === "user"
                              ? "bg-anime-primary"
                              : "bg-anime-secondary"
                          }`}
                        >
                          {message.role === "user" ? (
                            <User className="h-4 w-4" />
                          ) : (
                            <Bot className="h-4 w-4" />
                          )}
                        </div>
                        <div
                          className={`flex-1 p-3 rounded-lg ${
                            message.role === "user"
                              ? "bg-anime-primary/20 text-right"
                              : "bg-muted text-right"
                          }`}
                        >
                          <p className="whitespace-pre-wrap">
                            {message.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                <div className="flex gap-2">
                  <Button
                    size="icon"
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim()}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                    placeholder="اكتب سؤالك هنا..."
                    className="text-right"
                    dir="rtl"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="suggestions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-right flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  اقتراحات تلقائية
                </CardTitle>
                <CardDescription className="text-right">
                  اقتراحات مخصصة بناءً على نشاطك ومفضلاتك
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!isAuthenticated ? (
                  <div className="text-center py-8 space-y-4">
                    <img
                      src="/assets/generated/assistant-suggestions-empty.dim_400x300.png"
                      alt="سجل الدخول"
                      className="mx-auto h-48 w-auto opacity-50"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription className="text-right">
                        يجب تسجيل الدخول لعرض الاقتراحات المخصصة
                      </AlertDescription>
                    </Alert>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {suggestions.map((suggestion, index) => (
                      <Card
                        // biome-ignore lint/suspicious/noArrayIndexKey: suggestions have no stable ID
                        key={index}
                        className="bg-muted/50"
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between gap-2">
                            <CardTitle className="text-base text-right flex-1">
                              {suggestion.title}
                            </CardTitle>
                            <Badge
                              variant="secondary"
                              className="flex-shrink-0"
                            >
                              {suggestion.type === "anime" && "أنمي"}
                              {suggestion.type === "episode" && "حلقة"}
                              {suggestion.type === "genre" && "تصنيف"}
                              {suggestion.type === "character" && "شخصية"}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground text-right">
                            {suggestion.description}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
