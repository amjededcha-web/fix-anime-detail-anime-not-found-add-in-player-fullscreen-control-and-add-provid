import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import BootLoadingScreen from "./components/BootLoadingScreen";
import BottomNavBar from "./components/BottomNavBar";
import EpisodePlayerModal from "./components/EpisodePlayerModal";
import Footer from "./components/Footer";
import OfflineBanner from "./components/OfflineBanner";
import PageErrorBoundary from "./components/PageErrorBoundary";
import ProfileSetupModal from "./components/ProfileSetupModal";
import {
  useGetAdminAnimes,
  useGetAllAdminEpisodes,
} from "./hooks/useAdminQueries";
import { useNotifyAppVisit } from "./hooks/useAppStats";
import { useAssetPreloader } from "./hooks/useAssetPreloader";
import { useRefreshMetadata } from "./hooks/useEpisodeMetadata";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useNewEpisodeNotifications } from "./hooks/useNewEpisodeNotifications";
import { useGetCallerUserProfile } from "./hooks/useQueries";
import AboutPage from "./pages/AboutPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AllCharactersPage from "./pages/AllCharactersPage";
import AllSeasonsPage from "./pages/AllSeasonsPage";
import AnimeDetailPage from "./pages/AnimeDetailPage";
import AppInformationPage from "./pages/AppInformationPage";
import AssistantPage from "./pages/AssistantPage";
import AuthPage from "./pages/AuthPage";
import CharacterDetailPage from "./pages/CharacterDetailPage";
import CharactersPage from "./pages/CharactersPage";
import ContactPage from "./pages/ContactPage";
import CopyrightPage from "./pages/CopyrightPage";
import EpisodePlayerPage from "./pages/EpisodePlayerPage";
import FavoriteCharactersPage from "./pages/FavoriteCharactersPage";
import FavoritesPage from "./pages/FavoritesPage";
import HomePage from "./pages/HomePage";
import NewsArticlePage from "./pages/NewsArticlePage";
import NewsPage from "./pages/NewsPage";
import OfficePage from "./pages/OfficePage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import SearchPage from "./pages/SearchPage";
import SettingsPage from "./pages/SettingsPage";
import WatchedPage from "./pages/WatchedPage";
import WeeklySchedulePage from "./pages/WeeklySchedulePage";
import type { AdminAnime, AdminEpisode } from "./types/adminTypes";
import { getArabicErrorMessage } from "./utils/errorMessages";

const SESSION_KEY = "zenx_auth_session";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        const errorMessage = error?.toString() || "";
        if (
          errorMessage.includes("Unauthorized") ||
          errorMessage.includes("delegation")
        ) {
          return false;
        }
        return failureCount < 2;
      },
    },
    mutations: {
      onError: (error) => {
        const message = getArabicErrorMessage(error);
        toast.error(message);
      },
    },
  },
});

export type Page =
  | "home"
  | "search"
  | "detail"
  | "favorites"
  | "watched"
  | "settings"
  | "privacy"
  | "copyright"
  | "appinfo"
  | "contact"
  | "about"
  | "news"
  | "newsArticle"
  | "schedule"
  | "office"
  | "auth"
  | "assistant"
  | "seasons"
  | "characters"
  | "favoriteCharacters"
  | "characterDetail"
  | "admin"
  | "episodePlayer";

export interface PlayerInput {
  videoUrl: string;
  title: string;
  subtitles?: { url: string; label: string; language: string }[];
  qualityOptions?: { url: string; label: string }[];
  onNextEpisode?: () => void;
  animeId?: string;
  episodeId?: string;
}

function isSessionValid(): boolean {
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    if (!stored) return false;
    const parsed = JSON.parse(stored);
    return (
      typeof parsed.expiresAt === "number" && parsed.expiresAt > Date.now()
    );
  } catch {
    return false;
  }
}

function App() {
  const { isLoading: assetsLoading } = useAssetPreloader();
  const notifyVisit = useNotifyAppVisit();

  const [hasSession, setHasSession] = useState<boolean>(() => isSessionValid());

  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [selectedAnimeId, setSelectedAnimeId] = useState<string | null>(null);
  const [initialEpisodeId, setInitialEpisodeId] = useState<string | null>(null);
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(
    null,
  );
  const [playerInput, setPlayerInput] = useState<PlayerInput | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<{
    url: string;
    title: string;
  } | null>(null);
  const [selectedAdminEpisode, setSelectedAdminEpisode] =
    useState<AdminEpisode | null>(null);
  const [adminEpisodeList, setAdminEpisodeList] = useState<AdminEpisode[]>([]);
  const [adminAnimes, setAdminAnimes] = useState<AdminAnime[]>([]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: notifyVisit.mutate is stable
  useEffect(() => {
    if (!assetsLoading) {
      notifyVisit.mutate();
    }
  }, [assetsLoading]);

  const handleLoginRequest = () => {
    setCurrentPage("auth");
  };

  const handleAuthSuccess = () => {
    setHasSession(true);
    setCurrentPage("home");
  };

  const handleNavigateToDetail = (animeId: string, episodeId?: string) => {
    setSelectedAnimeId(animeId);
    setInitialEpisodeId(episodeId || null);
    setCurrentPage("detail");
  };

  const handleNavigateToCharacterDetail = (characterId: string) => {
    setSelectedCharacterId(characterId);
    setCurrentPage("characterDetail");
  };

  const handleOpenPlayer = (input: PlayerInput) => {
    setPlayerInput(input);
  };

  const handleClosePlayer = () => {
    setPlayerInput(null);
  };

  const handleBackFromDetail = () => {
    setSelectedAnimeId(null);
    setInitialEpisodeId(null);
    setCurrentPage("home");
  };

  const handleBackFromCharacterDetail = () => {
    setSelectedCharacterId(null);
    setCurrentPage("characters");
  };

  const handleOpenArticle = (url: string, title: string) => {
    setSelectedArticle({ url, title });
    setCurrentPage("newsArticle");
  };

  const handleBackFromArticle = () => {
    setSelectedArticle(null);
    setCurrentPage("news");
  };

  const handlePlayAdminEpisode = (
    episode: AdminEpisode,
    animes: AdminAnime[],
    allEps?: AdminEpisode[],
  ) => {
    const episodePool = allEps ?? adminEpisodeList;
    const sameAnimeEps = episodePool.filter(
      (e) => e.animeId === episode.animeId,
    );
    setSelectedAdminEpisode(episode);
    setAdminEpisodeList(sameAnimeEps.length > 0 ? sameAnimeEps : [episode]);
    setAdminAnimes(animes);
    setCurrentPage("episodePlayer");
  };

  if (assetsLoading) {
    return (
      <ThemeProvider attribute="class" forcedTheme="dark" enableSystem={false}>
        <BootLoadingScreen onComplete={() => {}} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider attribute="class" forcedTheme="dark" enableSystem={false}>
      <QueryClientProvider client={queryClient}>
        <AppContent
          currentPage={currentPage}
          hasSession={hasSession}
          selectedAnimeId={selectedAnimeId}
          initialEpisodeId={initialEpisodeId}
          selectedCharacterId={selectedCharacterId}
          selectedArticle={selectedArticle}
          playerInput={playerInput}
          selectedAdminEpisode={selectedAdminEpisode}
          adminEpisodeList={adminEpisodeList}
          adminAnimes={adminAnimes}
          setCurrentPage={setCurrentPage}
          handleLoginRequest={handleLoginRequest}
          handleAuthSuccess={handleAuthSuccess}
          handleNavigateToDetail={handleNavigateToDetail}
          handleNavigateToCharacterDetail={handleNavigateToCharacterDetail}
          handleBackFromDetail={handleBackFromDetail}
          handleBackFromCharacterDetail={handleBackFromCharacterDetail}
          handleOpenPlayer={handleOpenPlayer}
          handleClosePlayer={handleClosePlayer}
          handleOpenArticle={handleOpenArticle}
          handleBackFromArticle={handleBackFromArticle}
          handlePlayAdminEpisode={handlePlayAdminEpisode}
          setSelectedAdminEpisode={setSelectedAdminEpisode}
        />
        <Toaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

interface AppContentProps {
  currentPage: Page;
  hasSession: boolean;
  selectedAnimeId: string | null;
  initialEpisodeId: string | null;
  selectedCharacterId: string | null;
  selectedArticle: { url: string; title: string } | null;
  playerInput: PlayerInput | null;
  selectedAdminEpisode: AdminEpisode | null;
  adminEpisodeList: AdminEpisode[];
  adminAnimes: AdminAnime[];
  setCurrentPage: (page: Page) => void;
  handleLoginRequest: () => void;
  handleAuthSuccess: () => void;
  handleNavigateToDetail: (animeId: string, episodeId?: string) => void;
  handleNavigateToCharacterDetail: (characterId: string) => void;
  handleBackFromDetail: () => void;
  handleBackFromCharacterDetail: () => void;
  handleOpenPlayer: (input: PlayerInput) => void;
  handleClosePlayer: () => void;
  handleOpenArticle: (url: string, title: string) => void;
  handleBackFromArticle: () => void;
  handlePlayAdminEpisode: (
    episode: AdminEpisode,
    animes: AdminAnime[],
    allEps?: AdminEpisode[],
  ) => void;
  setSelectedAdminEpisode: (ep: AdminEpisode | null) => void;
}

// Pages that show the bottom nav bar
const BOTTOM_NAV_PAGES: Page[] = [
  "home",
  "search",
  "favorites",
  "settings",
  "office",
];

function AppContent({
  currentPage,
  hasSession,
  selectedAnimeId,
  initialEpisodeId,
  selectedCharacterId,
  selectedArticle,
  playerInput,
  selectedAdminEpisode,
  adminEpisodeList,
  adminAnimes,
  setCurrentPage,
  handleLoginRequest,
  handleAuthSuccess,
  handleNavigateToDetail,
  handleNavigateToCharacterDetail,
  handleBackFromDetail,
  handleBackFromCharacterDetail,
  handleOpenPlayer,
  handleClosePlayer,
  handleOpenArticle,
  handleBackFromArticle,
  handlePlayAdminEpisode,
  setSelectedAdminEpisode,
}: AppContentProps) {
  const { identity } = useInternetIdentity();
  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched,
  } = useGetCallerUserProfile();

  // Load all admin data so home page latest episodes can navigate to player
  const { data: allAdminEpisodes = [] } = useGetAllAdminEpisodes();
  const { data: allAdminAnimes = [] } = useGetAdminAnimes();

  const { mutate: refreshMetadata } = useRefreshMetadata();
  // biome-ignore lint/correctness/useExhaustiveDependencies: refreshMetadata is stable
  useEffect(() => {
    if (identity) {
      refreshMetadata();
    }
  }, [identity]);

  useNewEpisodeNotifications();

  // Play episode from home page latest episodes section
  const handlePlayFromLatest = (episodeId: string, _animeId: string) => {
    const episode = allAdminEpisodes.find((e) => e.id === episodeId);
    if (!episode) return;
    handlePlayAdminEpisode(episode, allAdminAnimes, allAdminEpisodes);
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: refreshMetadata is stable
  useEffect(() => {
    if (identity) {
      refreshMetadata();
    }
  }, [identity]);

  const isAuthenticated = !!identity;
  const showProfileSetup =
    isAuthenticated && !profileLoading && isFetched && userProfile === null;

  const showBottomNav = BOTTOM_NAV_PAGES.includes(currentPage);

  const shouldShowFooter =
    currentPage !== "detail" &&
    currentPage !== "privacy" &&
    currentPage !== "copyright" &&
    currentPage !== "appinfo" &&
    currentPage !== "contact" &&
    currentPage !== "about" &&
    currentPage !== "newsArticle" &&
    currentPage !== "office" &&
    currentPage !== "auth" &&
    currentPage !== "assistant" &&
    currentPage !== "seasons" &&
    currentPage !== "characters" &&
    currentPage !== "favoriteCharacters" &&
    currentPage !== "characterDetail" &&
    currentPage !== "admin" &&
    currentPage !== "episodePlayer" &&
    currentPage !== "home" &&
    currentPage !== "search" &&
    currentPage !== "favorites" &&
    currentPage !== "settings";

  return (
    <div
      className="min-h-screen flex flex-col bg-black text-foreground"
      dir="rtl"
    >
      {currentPage !== "home" &&
        currentPage !== "admin" &&
        currentPage !== "episodePlayer" && <OfflineBanner />}

      <main className="flex-1">
        <PageErrorBoundary onNavigateHome={() => setCurrentPage("home")}>
          {currentPage === "home" && (
            <HomePage
              onNavigateToDetail={handleNavigateToDetail}
              onNavigateToCharacterDetail={handleNavigateToCharacterDetail}
              onNavigate={setCurrentPage}
              hasSession={hasSession}
              onLoginRequest={handleLoginRequest}
              onPlayLatestEpisode={handlePlayFromLatest}
            />
          )}
          {currentPage === "search" && (
            <SearchPage onNavigateToDetail={handleNavigateToDetail} />
          )}
          {currentPage === "detail" && selectedAnimeId && (
            <AnimeDetailPage
              animeId={selectedAnimeId}
              initialEpisodeId={initialEpisodeId}
              onBack={handleBackFromDetail}
              onOpenPlayer={handleOpenPlayer}
            />
          )}
          {currentPage === "favorites" && (
            <FavoritesPage onNavigateToDetail={handleNavigateToDetail} />
          )}
          {currentPage === "watched" && (
            <WatchedPage onNavigateToDetail={handleNavigateToDetail} />
          )}
          {currentPage === "settings" && (
            <SettingsPage
              onBack={() => setCurrentPage("home")}
              onNavigateToPrivacy={() => setCurrentPage("privacy")}
              onNavigateToCopyright={() => setCurrentPage("copyright")}
              onNavigateToAppInfo={() => setCurrentPage("appinfo")}
              onNavigateToContact={() => setCurrentPage("contact")}
              onNavigateToAbout={() => setCurrentPage("about")}
            />
          )}
          {currentPage === "privacy" && (
            <PrivacyPolicyPage onBack={() => setCurrentPage("settings")} />
          )}
          {currentPage === "copyright" && (
            <CopyrightPage onBack={() => setCurrentPage("settings")} />
          )}
          {currentPage === "appinfo" && (
            <AppInformationPage onBack={() => setCurrentPage("settings")} />
          )}
          {currentPage === "contact" && (
            <ContactPage onBack={() => setCurrentPage("settings")} />
          )}
          {currentPage === "about" && (
            <AboutPage onBack={() => setCurrentPage("settings")} />
          )}
          {currentPage === "news" && (
            <NewsPage
              onNavigateToDetail={handleNavigateToDetail}
              onOpenArticle={handleOpenArticle}
            />
          )}
          {currentPage === "newsArticle" && selectedArticle && (
            <NewsArticlePage
              url={selectedArticle.url}
              title={selectedArticle.title}
              onBack={handleBackFromArticle}
            />
          )}
          {currentPage === "schedule" && (
            <WeeklySchedulePage onNavigateToDetail={handleNavigateToDetail} />
          )}
          {currentPage === "office" && (
            <OfficePage
              onBack={() => setCurrentPage("home")}
              onNavigateToDetail={handleNavigateToDetail}
            />
          )}
          {currentPage === "auth" && (
            <AuthPage
              onBack={() => setCurrentPage("home")}
              onSuccess={handleAuthSuccess}
            />
          )}
          {currentPage === "assistant" && (
            <AssistantPage onBack={() => setCurrentPage("home")} />
          )}
          {currentPage === "seasons" && (
            <AllSeasonsPage onBack={() => setCurrentPage("home")} />
          )}
          {currentPage === "characters" && (
            <CharactersPage
              onBack={() => setCurrentPage("home")}
              onNavigateToCharacterDetail={handleNavigateToCharacterDetail}
            />
          )}
          {currentPage === "favoriteCharacters" && (
            <FavoriteCharactersPage
              onBack={() => setCurrentPage("home")}
              onNavigateToCharacterDetail={handleNavigateToCharacterDetail}
            />
          )}
          {currentPage === "characterDetail" && selectedCharacterId && (
            <CharacterDetailPage
              characterId={selectedCharacterId}
              onBack={handleBackFromCharacterDetail}
              onNavigateToAnime={handleNavigateToDetail}
            />
          )}
          {currentPage === "admin" && (
            <AdminDashboardPage
              onBack={() => setCurrentPage("home")}
              onPlayEpisode={(episode, animes) =>
                handlePlayAdminEpisode(episode, animes)
              }
            />
          )}
          {currentPage === "episodePlayer" && selectedAdminEpisode && (
            <EpisodePlayerPage
              episode={selectedAdminEpisode}
              allEpisodes={adminEpisodeList}
              animeName={
                adminAnimes.find((a) => a.id === selectedAdminEpisode.animeId)
                  ?.name || "أنمي"
              }
              onBack={() => setCurrentPage("admin")}
              onSelectEpisode={(ep) => {
                setSelectedAdminEpisode(ep);
              }}
            />
          )}
        </PageErrorBoundary>
      </main>

      {shouldShowFooter && <Footer />}

      {/* Bottom Navigation Bar */}
      {showBottomNav && (
        <BottomNavBar
          currentPage={currentPage}
          onNavigate={(page) => setCurrentPage(page)}
        />
      )}

      {showProfileSetup && <ProfileSetupModal />}

      {playerInput && (
        <EpisodePlayerModal
          isOpen={!!playerInput}
          onClose={handleClosePlayer}
          videoUrl={playerInput.videoUrl}
          title={playerInput.title}
        />
      )}
    </div>
  );
}

export default App;
