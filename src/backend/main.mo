import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Text "mo:core/Text";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Blob "mo:core/Blob";
import Set "mo:core/Set";
import Runtime "mo:core/Runtime";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import OutCall "http-outcalls/outcall";
import Error "mo:core/Error";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";

actor {
  include MixinStorage();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = { name : Text };
  public type DownloadLinks = { apk : Text; ipa : Text };
  public type UserSettings = { showSensitiveContent : Bool; notificationsEnabled : Bool };
  public type PlaybackPosition = {
    animeId : Text;
    episodeId : Text;
    seconds : Nat;
    updatedAt : Time.Time;
  };
  public type Comment = {
    author : Text;
    content : Text;
    timestamp : Time.Time;
  };
  public type RegisterResponse = { #success; #userExists; #invalidInput };
  public type LoginResponse = {
    #success : Text;
    #invalidCredentials;
    #invalidInput;
    #userNotExists;
  };
  public type RatingStats = { average : Float; count : Nat };
  public type EpisodeKey = { animeId : Text; episodeId : Text };
  public type AnimeScheduleEntry = {
    animeId : Text;
    title : Text;
    posterUrl : Text;
    airingDay : Nat;
    nextEpisodeAirTime : Time.Time;
  };
  public type UpcomingReminder = { animeId : Text; title : Text; reminderTime : Time.Time };
  public type AuthResult = { sessionToken : Text };
  public type ProjectFiles = {
    apk : ?Storage.ExternalBlob;
    ipa : ?Storage.ExternalBlob;
    zip : ?Storage.ExternalBlob;
    pdf : ?Storage.ExternalBlob;
  };
  public type Session = { userId : Principal; expires : Time.Time };

  public type VideoMeta = {
    title : Text;
    season : Nat;
    episode : Nat;
    domain : Text;
    url : Text;
  };
  public type TimestampedVideo = {
    video : VideoMeta;
    timestamp : Time.Time;
  };

  public type AnimeStatus = {
    #ongoing;
    #completed;
    #upcoming;
  };

  public type AnimeSeries = {
    title : Text;
    episodes : [EpisodeMeta];
    currentEpisode : Nat;
    totalEpisodes : Nat;
    status : AnimeStatus;
    lastUpdated : Time.Time;
  };

  public type EpisodeMeta = {
    episodeNumber : Nat;
    title : Text;
    season : Nat;
    domain : Text;
    url : Text;
  };

  public type AnimeCharacter = {
    id : Text;
    nameAr : Text;
    nameEn : Text;
    imageUrl : Text;
    role : Text;
    description : Text;
    animeAppearances : [Text];
  };

  public type CharacterSearchResult = { totalCount : Nat; foundCharacters : [AnimeCharacter] };
  public type UserCredentials = {
    username : Text;
    password_hash : Blob;
    created_at : Time.Time;
  };

  public type AdminAnime = {
    id : Text;
    name : Text;
    imageUrl : Text;
    description : Text;
    genre : Text;
    createdAt : Int;
  };

  public type AdminEpisode = {
    id : Text;
    animeId : Text;
    episodeNumber : Nat;
    title : Text;
    videoUrl : Text;
    subtitleText : Text;
    subtitleUrl : Text;
    thumbnail : Text;
    description : Text;
    createdAt : Int;
  };

  module AdminEpisode {
    public func compare(a : AdminEpisode, b : AdminEpisode) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt)
    };
  };

  module EpisodeKey {
    public func toText(key : EpisodeKey) : Text {
      key.animeId # ":" # key.episodeId;
    };
  };

  func calcAverage() : Float {
    if (totalRatings > 0) {
      sumRatings.toFloat() / totalRatings.toFloat();
    } else {
      0.0;
    };
  };

  let episodeMediaMap = Map.empty<Text, Map.Map<Nat, EpisodeMeta>>();
  let userRatings = Map.empty<Principal, Nat>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let userFavorites = Map.empty<Principal, Set.Set<Text>>();
  let userWatchedEpisodes = Map.empty<Principal, Set.Set<Text>>();
  let userFavoriteCharacters = Map.empty<Principal, Set.Set<Text>>();
  let userPlaybackPositions = Map.empty<Principal, Map.Map<Text, PlaybackPosition>>();
  let episodeComments = Map.empty<Text, List.List<Comment>>();
  let userSettings = Map.empty<Principal, UserSettings>();
  let uniqueUserVisits = Set.empty<Principal>();
  let reminders = Map.empty<Principal, List.List<UpcomingReminder>>();
  let credentials = Map.empty<Text, UserCredentials>();

  var totalRatings = 0;
  var sumRatings = 0;
  var totalAppVisits = 0;
  var weeklySchedule = List.empty<AnimeScheduleEntry>();
  var versionCompatibility : Text = "";
  let animeSeriesMap = Map.empty<Text, AnimeSeries>();
  let characters = Map.empty<Text, AnimeCharacter>();
  var downloadLinks : ?DownloadLinks = null;
  var announcements : Text = "";
  var changelog : Text = "";
  var projectFiles : ProjectFiles = {
    apk = null;
    ipa = null;
    zip = null;
    pdf = null;
  };

  let adminAnimes = Map.empty<Text, AdminAnime>();
  let adminEpisodes = Map.empty<Text, AdminEpisode>();

  let animeTitles = [
    "Dead Account",
    "Fate/strange fake",
    "Jingai Kyoushitsu no Ningengirai Kyoushi",
    "Trigun Stargaze",
    "Hell Mode: Yarikomizuki no Gamer",
    "Yuusha no Kuzu",
    "Toujima Tanzaburou wa Kamen Rider ni Naritai",
    "Jigokuraku 2nd Season",
    "Kaya-chan wa Kowakunai",
    "Seihantai na Kimi to Boku",
    "Uruwashi no Yoi no Tsuki",
    "Majutsushi Kunon wa Mieteiru",
    "Hanazakari no Kimitachi e",
    "Digimon Beatbreak",
    "Kizoku Tensei: Megumareta Umare kara Saikyou no Chikara wo Eru",
    "Akuyaku Reijou wa Ringoku no Outaishi ni Dekiai sareru",
    "Hikuidori: Ushuu Boro Tobi-gumi",
    "Ikoku Nikki",
    "Goumon Baito-kun no Nichijou",
    "Golden Kamuy: Saishuushou",
    "Vigilante: Boku no Hero Academia Illegals 2nd Season",
    "Medalist 2nd Season",
    "Mayonaka Heart Tune",
    "Himesama Goumon no Jikan desu 2nd Season",
    "Circlet Princess",
    "Osananajimi to wa Love Comedy ni Naranai",
    "Arne no Jikenbo",
    "Darwin Jihen",
    "Yuusha Party ni Kawaii Ko ga Ita node Kokuhaku shitemita",
    "Shibou Yuugi de Meshi wo Kuu",
    "Okiraku Ryoushu no Tanoshii Ryouchi Bouei: Seisankei Majutsu de Na mo Naki Mura wo Saikyou no Jousai Toshi ni",
    "29-sai Dokushin Chuuken Boukensha no Nichijou",
    "Tamon-kun Ima Docchi",
    "Yuusha Party wo Oidasareta Kiyoubinbou",
    "Oshi no Ko 3rd Season",
  ];
  for (title in animeTitles.values()) {
    animeSeriesMap.add(
      title,
      {
        title;
        episodes = [];
        currentEpisode = 0;
        totalEpisodes = 0;
        status = #ongoing;
        lastUpdated = Time.now();
      },
    );
  };

  let newEpisodes = [
    {
      episodeNumber = 6;
      title = "Dead Account Episode 6";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/dead-account-episode-6.mp4";
    },
    {
      episodeNumber = 7;
      title = "Fate/strange Fake Episode 7";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/fate-strange-fake-episode-7.mp4";
    },
    {
      episodeNumber = 6;
      title = "Jingai Kyoushitsu no Ningengirai Kyoushi Episode 6";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/jingai-kyoushitsu-episode-6.mp4";
    },
    {
      episodeNumber = 6;
      title = "Trigun Stargaze Episode 6";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/trigun-stargaze-episode-6.mp4";
    },
    {
      episodeNumber = 5;
      title = "Hell Mode: Yarikomizuki no Gamer Episode 5";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/hellmode-episode-5.mp4";
    },
    {
      episodeNumber = 6;
      title = "Yuusha no Kuzu Episode 6";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/yuusha-no-kuzu-episode-6.mp4";
    },
    {
      episodeNumber = 19;
      title = "Toujima Tanzaburou wa Kamen Rider ni Naritai Episode 19";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/toujima-tanzaburou-episode-19.mp4";
    },
    {
      episodeNumber = 6;
      title = "Jigokuraku 2nd Season Episode 6";
      season = 2;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/jigokuraku-2nd-season-episode-6.mp4";
    },
    {
      episodeNumber = 6;
      title = "Kaya-chan wa Kowakunai Episode 6";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/kaya-chan-episode-6.mp4";
    },
    {
      episodeNumber = 6;
      title = "Seihantai na Kimi to Boku Episode 6";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/seihantai-kimi-episode-6.mp4";
    },
    {
      episodeNumber = 6;
      title = "Uruwashi no Yoi no Tsuki Episode 6";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/uruwashi-yoi-no-tsuki-episode-6.mp4";
    },
    {
      episodeNumber = 8;
      title = "Majutsushi Kunon wa Mieteiru Episode 8";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/majutsushi-kunon-episode-8.mp4";
    },
    {
      episodeNumber = 8;
      title = "Hanazakari no Kimitachi e Episode 8";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/hanazakari-no-kimitachi-episode-8.mp4";
    },
    {
      episodeNumber = 19;
      title = "Digimon Beatbreak Episode 19";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/digimon-beatbreak-episode-19.mp4";
    },
    {
      episodeNumber = 7;
      title = "Kizoku Tensei: Megumareta Umare kara Saikyou no Chikara wo Eru Episode 7";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/kizoku-tensei-episode-7.mp4";
    },
    {
      episodeNumber = 6;
      title = "Akuyaku Reijou wa Ringoku no Outaishi ni Dekiai sareru Episode 6";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/akuyaku-reijou-episode-6.mp4";
    },
    {
      episodeNumber = 5;
      title = "Hikuidori: Ushuu Boro Tobi-gumi Episode 5";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/hikuidori-episode-5.mp4";
    },
    {
      episodeNumber = 7;
      title = "Ikoku Nikki Episode 7";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/ikoku-nikki-episode-7.mp4";
    },
    {
      episodeNumber = 7;
      title = "Goumon Baito-kun no Nichijou Episode 7";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/goumon-baitokun-episode-7.mp4";
    },
    {
      episodeNumber = 7;
      title = "Golden Kamuy: Saishuushou Episode 7";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/golden-kamuy-episode-7.mp4";
    },
    {
      episodeNumber = 7;
      title = "Vigilante: Boku no Hero Academia Illegals 2nd Season Episode 7";
      season = 2;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/vigilante-hero-episode-7.mp4";
    },
    {
      episodeNumber = 4;
      title = "Medalist 2nd Season Episode 4";
      season = 2;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/medalist-2nd-season-episode-4.mp4";
    },
    {
      episodeNumber = 7;
      title = "Mayonaka Heart Tune Episode 7";
      season = 1;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/mayonaka-heart-episode-7.mp4";
    },
    {
      episodeNumber = 6;
      title = "Himesama Goumon no Jikan desu 2nd Season Episode 6";
      season = 2;
      domain = "server.sanime.net";
      url = "https://server.sanime.net/himesama-goumon-episode-6.mp4";
    },
    {
      episodeNumber = 1;
      title = "Circlet Princess Episode 1";
      season = 1;
      domain = "sample-videos.com";
      url = "https://sample-videos.com/circlet-princess-episode-1.mp4";
    },
    {
      episodeNumber = 1;
      title = "Hunter x Hunter: The Last Mission Episode 1";
      season = 1;
      domain = "sample-videos.com";
      url = "https://sample-videos.com/hxh-last-mission-episode-1.mp4";
    },
  ];
  for (episode in newEpisodes.values()) {
    let animeTitle = switch (episode.episodeNumber) {
      case (6) { "Dead Account" };
      case (7) { "Fate/strange fake" };
      case (_) { "unknown" };
    };
    if (animeTitle != "unknown") {
      switch (animeSeriesMap.get(animeTitle)) {
        case (null) { () };
        case (?anime) {
          let updatedAnime = {
            anime with
            episodes = anime.episodes.concat([episode]);
            currentEpisode = anime.episodes.size() + 1 : Nat;
            totalEpisodes = anime.episodes.size() + 1 : Nat;
            lastUpdated = Time.now();
          };
          animeSeriesMap.add(animeTitle, updatedAnime);
        };
      };
    };
  };

  public query ({ caller }) func getEpisodesForAnime(animeTitle : Text) : async [EpisodeMeta] {
    let episodesMap = episodeMediaMap.get(animeTitle);
    switch (episodesMap) {
      case (?map) {
        map.values().toArray();
      };
      case (null) { [] };
    };
  };

  public shared func register(_username : Text, _password : Text) : async RegisterResponse {
    #userExists;
  };

  public shared func login(_username : Text, _password : Text) : async LoginResponse {
    #userNotExists;
  };

  func comparePassword(_provided : Blob, _stored : Blob) : Bool {
    false;
  };

  func validInput(_input : Text) : Bool {
    false;
  };

  func hashPassword(_password : Text) : Blob {
    Blob.fromArray([]);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query func getProjectFiles() : async ProjectFiles {
    projectFiles;
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func fetchAnimeData(apiUrl : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can fetch anime data");
    };
    await OutCall.httpGetRequest(apiUrl, [], transform);
  };

  public shared ({ caller }) func addFavorite(animeId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add favorites");
    };
    let favorites = switch (userFavorites.get(caller)) {
      case (null) { Set.empty<Text>() };
      case (?favorites) { favorites };
    };
    favorites.add(animeId);
    userFavorites.add(caller, favorites);
  };

  public shared ({ caller }) func removeFavorite(animeId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove favorites");
    };
    switch (userFavorites.get(caller)) {
      case (null) { () };
      case (?favorites) {
        favorites.remove(animeId);
        userFavorites.add(caller, favorites);
      };
    };
  };

  public query ({ caller }) func getFavorites() : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view favorites");
    };
    switch (userFavorites.get(caller)) {
      case (null) { [] };
      case (?favorites) { favorites.values().toArray() };
    };
  };

  public shared ({ caller }) func markEpisodeWatched(animeId : Text, episodeId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark episodes as watched");
    };
    let watched = switch (userWatchedEpisodes.get(caller)) {
      case (null) { Set.empty<Text>() };
      case (?watched) { watched };
    };
    watched.add(EpisodeKey.toText({ animeId; episodeId }));
    userWatchedEpisodes.add(caller, watched);
  };

  public query ({ caller }) func getWatchedEpisodes() : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view watched episodes");
    };
    switch (userWatchedEpisodes.get(caller)) {
      case (null) { [] };
      case (?watched) { watched.values().toArray() };
    };
  };

  public shared ({ caller }) func upsertPlaybackPosition(animeId : Text, episodeId : Text, seconds : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save playback position");
    };
    let episodeKey = EpisodeKey.toText({ animeId; episodeId });
    let playbackPosition = {
      animeId;
      episodeId;
      seconds;
      updatedAt = Time.now();
    };
    let userMap = switch (userPlaybackPositions.get(caller)) {
      case (null) { Map.empty<Text, PlaybackPosition>() };
      case (?existingMap) { existingMap };
    };
    userMap.add(episodeKey, playbackPosition);
    userPlaybackPositions.add(caller, userMap);
  };

  public query ({ caller }) func getPlaybackPosition(animeId : Text, episodeId : Text) : async ?PlaybackPosition {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can fetch playback position");
    };
    let episodeKey = EpisodeKey.toText({ animeId; episodeId });
    switch (userPlaybackPositions.get(caller)) {
      case (null) { null };
      case (?userMap) { userMap.get(episodeKey) };
    };
  };

  public query ({ caller }) func getAllPlaybackPositions() : async [PlaybackPosition] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can fetch all playback positions");
    };
    switch (userPlaybackPositions.get(caller)) {
      case (null) { [] };
      case (?userMap) { userMap.values().toArray() };
    };
  };

  public shared ({ caller }) func addComment(animeId : Text, episodeId : Text, author : Text, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add comments");
    };
    let episodeKey = EpisodeKey.toText({ animeId; episodeId });
    let comment = {
      author;
      content;
      timestamp = Time.now();
    };
    let comments = switch (episodeComments.get(episodeKey)) {
      case (null) { List.empty<Comment>() };
      case (?existing) { existing };
    };
    comments.add(comment);
    episodeComments.add(episodeKey, comments);
  };

  public query ({ caller }) func getComments(animeId : Text, episodeId : Text) : async [Comment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view comments");
    };
    let episodeKey = EpisodeKey.toText({ animeId; episodeId });
    switch (episodeComments.get(episodeKey)) {
      case (null) { [] };
      case (?comments) { comments.values().toArray() };
    };
  };

  public shared ({ caller }) func updateUserSettings(showSensitiveContent : Bool, notificationsEnabled : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update their settings");
    };
    let settings : UserSettings = {
      showSensitiveContent;
      notificationsEnabled;
    };
    userSettings.add(caller, settings);
  };

  public query ({ caller }) func getUserSettings() : async ?UserSettings {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their settings");
    };
    userSettings.get(caller);
  };

  public query func getDownloadLinks() : async ?DownloadLinks {
    downloadLinks;
  };

  public shared ({ caller }) func setDownloadLinks(apk : Text, ipa : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set download links");
    };
    downloadLinks := ?{ apk; ipa };
  };

  public query func getRatingStats() : async RatingStats {
    { average = calcAverage(); count = totalRatings };
  };

  public shared ({ caller }) func submitRating(rating : Nat) : async {
    average : Float;
    count : Nat;
    previousRating : ?Nat;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can rate the app");
    };
    if (rating < 1) {
      Runtime.trap("Invalid rating: Must be at least 1");
    };
    if (rating > 5) {
      Runtime.trap("Invalid rating: Must be at most 5");
    };
    let previousRating = userRatings.get(caller);
    switch (previousRating) {
      case (?oldRating) {
        sumRatings -= oldRating;
      };
      case (null) {
        totalRatings += 1;
      };
    };
    sumRatings += rating;
    userRatings.add(caller, rating);
    {
      average = calcAverage();
      count = totalRatings;
      previousRating;
    };
  };

  public shared ({ caller }) func notifyAppVisit() : async () {
    totalAppVisits += 1;
    uniqueUserVisits.add(caller);
  };

  public query ({ caller }) func getAppStats() : async {
    totalAppVisits : Nat;
    uniqueUsers : Nat;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view app statistics");
    };
    {
      totalAppVisits;
      uniqueUsers = uniqueUserVisits.size();
    };
  };

  public shared ({ caller }) func deleteAccount() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can delete their account");
    };
    userProfiles.remove(caller);
    userFavorites.remove(caller);
    userWatchedEpisodes.remove(caller);
    userFavoriteCharacters.remove(caller);
    userPlaybackPositions.remove(caller);
    userSettings.remove(caller);
    userRatings.remove(caller);
    uniqueUserVisits.remove(caller);
  };

  public query ({ caller }) func getContinueWatching() : async [PlaybackPosition] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access continue watching list");
    };
    switch (userPlaybackPositions.get(caller)) {
      case (null) { [] };
      case (?userMap) { userMap.values().toArray() };
    };
  };

  public query ({ caller }) func getFavoritesAndWatched() : async {
    favorites : [Text];
    watched : [Text];
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access this information");
    };
    let favorites = switch (userFavorites.get(caller)) {
      case (null) { [] };
      case (?set) { set.values().toArray() };
    };
    let watched = switch (userWatchedEpisodes.get(caller)) {
      case (null) { [] };
      case (?set) { set.values().toArray() };
    };
    {
      favorites;
      watched;
    };
  };

  public shared ({ caller }) func setApk(file : Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set apk");
    };
    let currentFiles = projectFiles;
    projectFiles := {
      currentFiles with
      apk = ?file;
    };
  };

  public shared ({ caller }) func setIpa(file : Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set ipa");
    };
    let currentFiles = projectFiles;
    projectFiles := {
      currentFiles with
      ipa = ?file;
    };
  };

  public shared ({ caller }) func setZip(file : Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set zip");
    };
    let currentFiles = projectFiles;
    projectFiles := {
      currentFiles with
      zip = ?file;
    };
  };

  public shared ({ caller }) func setPdf(file : Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set pdf");
    };
    let currentFiles = projectFiles;
    projectFiles := {
      currentFiles with
      pdf = ?file;
    };
  };

  public shared ({ caller }) func setAnnouncements(newAnnouncements : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set announcements");
    };
    announcements := newAnnouncements;
  };

  public shared ({ caller }) func setChangelog(newChangelog : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set changelog");
    };
    changelog := newChangelog;
  };

  public query func getAnnouncements() : async Text {
    announcements;
  };

  public query func getChangelog() : async Text {
    changelog;
  };

  public query func getVersionCompatibility() : async Text {
    versionCompatibility;
  };

  // Character Management

  public query func getCharacter(characterId : Text) : async ?AnimeCharacter {
    characters.get(characterId);
  };

  public query func getAllCharacters() : async [AnimeCharacter] {
    characters.values().toArray();
  };

  public query func getCharactersByAnime(animeId : Text) : async [AnimeCharacter] {
    characters.values().toArray().filter(
      func(character) {
        character.animeAppearances.findIndex(func(id) { id == animeId }) != null;
      }
    );
  };

  public query func searchCharacters(searchText : Text) : async CharacterSearchResult {
    let lowerSearchText = searchText.toLower();
    let foundCharacters = characters.values().toArray().filter(
      func(character) {
        character.nameAr.toLower().contains(#text(lowerSearchText)) or
        character.nameEn.toLower().contains(#text(lowerSearchText));
      }
    );
    {
      totalCount = foundCharacters.size();
      foundCharacters;
    };
  };

  public shared ({ caller }) func addCharacter(character : AnimeCharacter) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add characters");
    };
    characters.add(character.id, character);
  };

  public shared ({ caller }) func importCharactersFromExternal(apiUrl : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can import character data");
    };
    let response = await OutCall.httpGetRequest(
      apiUrl,
      [],
      transform,
    );
    response;
  };

  public shared ({ caller }) func addFavoriteCharacter(characterId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add favorite characters");
    };
    if (characters.get(characterId) == null) {
      Runtime.trap("Character does not exist");
    };
    let currentFavorites = switch (userFavoriteCharacters.get(caller)) {
      case (null) { Set.empty<Text>() };
      case (?favorites) { favorites };
    };
    currentFavorites.add(characterId);
    userFavoriteCharacters.add(caller, currentFavorites);
  };

  public shared ({ caller }) func removeFavoriteCharacter(characterId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove favorite characters");
    };
    switch (userFavoriteCharacters.get(caller)) {
      case (null) { () };
      case (?favorites) {
        favorites.remove(characterId);
        userFavoriteCharacters.add(caller, favorites);
      };
    };
  };

  public query ({ caller }) func getFavoriteCharacters() : async [AnimeCharacter] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view favorite characters");
    };
    let favoriteIds = switch (userFavoriteCharacters.get(caller)) {
      case (null) { [] };
      case (?favorites) { favorites.values().toArray() };
    };
    favoriteIds.map(
      func(id) {
        switch (characters.get(id)) {
          case (?character) { character };
          case (null) { Runtime.trap("Favorite character not found: " # id) };
        };
      }
    );
  };

  // Admin anime/episode management

  public query func getAdminAnimes() : async [AdminAnime] {
    adminAnimes.values().toArray();
  };

  public shared ({ caller }) func addAdminAnime(anime : AdminAnime) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add anime");
    };
    adminAnimes.add(anime.id, anime);
  };

  public shared ({ caller }) func deleteAdminAnime(animeId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete anime");
    };
    adminAnimes.remove(animeId);
  };

  public query func getAdminEpisodesByAnime(animeId : Text) : async [AdminEpisode] {
    adminEpisodes.values().toArray().filter(
      func(ep) { ep.animeId == animeId }
    );
  };

  public query func getAllAdminEpisodes() : async [AdminEpisode] {
    adminEpisodes.values().toArray().sort()
  };

  public shared ({ caller }) func addAdminEpisode(episode : AdminEpisode) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add episodes");
    };
    adminEpisodes.add(episode.id, episode);
  };

  public shared ({ caller }) func deleteAdminEpisode(episodeId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete episodes");
    };
    adminEpisodes.remove(episodeId);
  };

  public query func getLatestEpisodes(limit : Nat) : async [AdminEpisode] {
    let sorted = adminEpisodes.values().toArray().sort();
    let count = Nat.min(limit, sorted.size());
    sorted.sliceToArray(0, count.toInt())
  };

  public query ({ caller }) func getFavoritesAndWatchedCharacters() : async {
    favorites : [AnimeCharacter];
    watched : [Text];
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access this information");
    };
    let favorites = switch (userFavoriteCharacters.get(caller)) {
      case (null) { [] };
      case (?set) {
        set.values().toArray().map(
          func(id) {
            switch (characters.get(id)) {
              case (?character) { character };
              case (null) { Runtime.trap("Favorite character not found: " # id) };
            };
          }
        );
      };
    };
    let watched = switch (userWatchedEpisodes.get(caller)) {
      case (null) { [] };
      case (?set) { set.values().toArray() };
    };
    {
      favorites;
      watched;
    };
  };
};
