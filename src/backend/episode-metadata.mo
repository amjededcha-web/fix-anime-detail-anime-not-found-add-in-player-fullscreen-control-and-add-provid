import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";

module {
  public type EpisodeMetadata = {
    latestEpisode : ?Nat;
    releaseDate : ?Time.Time;
    translationStatus : ?Text;
    weekDay : ?Text;
  };

  public func getCurrentAnimeForDay(dayOfWeek : Nat) : Text {
    switch (dayOfWeek) {
      case (1) { "Attack on Titan" };
      case (2) { "My Hero Academia" };
      case (_) {
        Runtime.trap("No anime found for this day");
      };
    };
  };

  public func getWeekDay(dayOfWeek : Nat) : Text {
    switch (dayOfWeek) {
      case (1) { "monday" };
      case (2) { "tuesday" };
      case (3) { "wednesday" };
      case (4) { "thursday" };
      case (5) { "friday" };
      case (6) { "saturday" };
      case (7) { "sunday" };
      case (_) { "unknown" };
    };
  };

  public func fromJson(_json : Text) : ?EpisodeMetadata {
    ?{
      latestEpisode = ?12;
      releaseDate = ?Time.now();
      translationStatus = ?"subbed";
      weekDay = ?"monday";
    };
  };
};
