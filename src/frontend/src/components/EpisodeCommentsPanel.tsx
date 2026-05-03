import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, Send, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddComment,
  useGetEpisodeComments,
} from "../hooks/useEpisodeComments";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "../hooks/useQueries";

interface EpisodeCommentsPanelProps {
  animeId: string;
  episodeId: string;
}

export default function EpisodeCommentsPanel({
  animeId,
  episodeId,
}: EpisodeCommentsPanelProps) {
  const [commentText, setCommentText] = useState("");
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const {
    data: comments,
    isLoading,
    error,
  } = useGetEpisodeComments(animeId, episodeId);
  const addCommentMutation = useAddComment();

  const isAuthenticated = !!identity;

  const handleSubmit = async () => {
    if (!commentText.trim()) {
      toast.error("Please enter a comment");
      return;
    }

    if (!isAuthenticated) {
      toast.error("Please log in to comment");
      return;
    }

    const authorName = userProfile?.name || "Anonymous";

    try {
      await addCommentMutation.mutateAsync({
        animeId,
        episodeId,
        author: authorName,
        content: commentText.trim(),
      });
      setCommentText("");
      toast.success("Comment added successfully");
    } catch (err) {
      console.error("Failed to add comment:", err);
    }
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Card className="border-anime-accent/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-anime-accent" />
          Comments
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Comment Input */}
        {isAuthenticated ? (
          <div className="space-y-2">
            <Textarea
              placeholder="Write your comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="min-h-[80px] resize-none"
            />
            <Button
              onClick={handleSubmit}
              disabled={!commentText.trim() || addCommentMutation.isPending}
              className="w-full gap-2"
            >
              <Send className="h-4 w-4" />
              {addCommentMutation.isPending ? "Posting..." : "Post Comment"}
            </Button>
          </div>
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            <p>Log in to post comments</p>
          </div>
        )}

        {/* Comments List */}
        <div className="space-y-3 mt-6">
          {isLoading ? (
            <>
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ))}
            </>
          ) : error ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>Failed to load comments</p>
            </div>
          ) : comments && comments.length > 0 ? (
            <>
              {comments.map((comment, index) => (
                <div
                  key={`${comment.timestamp}-${index}`}
                  className="p-3 rounded-lg bg-muted/30 space-y-2"
                >
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-anime-accent" />
                    <span className="font-medium">{comment.author}</span>
                    <span className="text-muted-foreground text-xs">
                      {formatDate(comment.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed">{comment.content}</p>
                </div>
              ))}
            </>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-30" />
              <p>No comments yet. Be the first to comment!</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
