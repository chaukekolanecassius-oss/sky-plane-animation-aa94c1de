import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { useFlightState } from "@/hooks/useFlightState";
import { COUNTRIES } from "@/hooks/useGameState";
import { GameHeader } from "@/components/GameHeader";
import { FloatingClouds } from "@/components/FloatingClouds";
import { GameMap } from "@/components/GameMap";
import { TravelQuiz } from "@/components/TravelQuiz";
import { PreFlightOverlay } from "@/components/PreFlightOverlay";
import { AllCountriesComplete } from "@/components/AllCountriesComplete";
import { loadTripHistory, saveTripToHistory, clearTripHistory, type TripRecord } from "@/lib/trip-history";
import { playPilotAnnouncement } from "@/lib/plane-audio";
import { getCountryInfo } from "@/lib/country-data";
import { Trash2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

function GameScreen() {
  const flight = useFlightState();
  const [tripHistory, setTripHistory] = useState<TripRecord[]>(loadTripHistory);
  const [savedThisJourney, setSavedThisJourney] = useState(false);
  const [showAllComplete, setShowAllComplete] = useState(false);
  const [showPreFlight, setShowPreFlight] = useState(true);
  const [preFlightDone, setPreFlightDone] = useState(false);
  const narratedFlyoversRef = useRef(new Set<string>());
  const destFactsNarratedRef = useRef(false);

  const TOTAL_COUNTRIES = COUNTRIES.length;

  // Helper to build flight context for pilot
  const flightContext = useMemo(() => {
    const log = flight.flightLog;
    const durationH = Math.floor(log.flightDurationMinutes / 60);
    const durationM = log.flightDurationMinutes % 60;
    const flightDuration = durationH > 0
      ? `${durationH} hour${durationH !== 1 ? "s" : ""} and ${durationM} minutes`
      : `${durationM} minutes`;
    return {
      origin: flight.origin.name,
      destination: flight.destination.name,
      takeoffTime: log.takeoffTime,
      landingTime: log.estimatedLandingTime,
      distanceKm: log.distanceKm.toLocaleString(),
      halfDistanceKm: Math.round(log.distanceKm / 2).toLocaleString(),
      flightDuration,
      flyoverCount: String(log.countriesPassed.length),
      flyoverList: log.countriesPassed.map(c => c.name).join(", "),
    };
  }, [flight.flightLog, flight.origin.name, flight.destination.name]);

  // Narrate flyover countries as we pass them
  useEffect(() => {
    if (!preFlightDone || flight.flightComplete) return;
    const current = flight.currentFlyoverCountry;
    if (!current || narratedFlyoversRef.current.has(current.name)) return;
    
    const flyoverIndex = flight.flightLog.countriesPassed.findIndex(c => c.name === current.name);
    narratedFlyoversRef.current.add(current.name);
    
    // Get weather info for the flyover country
    const countryInfo = getCountryInfo(current.name);
    const countryWeather = `${countryInfo.weather.temp}, ${countryInfo.weather.climate}`;
    
    playPilotAnnouncement("flyover", {
      country: current.name,
      flyoverNumber: String(flyoverIndex + 1),
      flyoverCount: flightContext.flyoverCount,
      countryWeather,
    });
  }, [flight.currentFlyoverCountry, preFlightDone, flight.flightComplete, flight.flightLog.countriesPassed, flightContext.flyoverCount]);

  // Narrate destination facts when approaching (at ~70% progress)
  useEffect(() => {
    if (!preFlightDone || flight.flightComplete || destFactsNarratedRef.current) return;
    if (flight.progress >= 70) {
      destFactsNarratedRef.current = true;
      const destInfo = getCountryInfo(flight.destination.name);
      playPilotAnnouncement("destFacts", {
        destination: flight.destination.name,
        temp: destInfo.weather.temp,
        climate: destInfo.weather.climate,
        bestTime: destInfo.weather.bestTime,
        attractions: destInfo.attractions.slice(0, 3).join(", "),
        landingTime: flightContext.landingTime,
      });
    }
  }, [flight.progress, preFlightDone, flight.flightComplete, flight.destination.name, flightContext.landingTime]);

  // Reset narration refs on new journey
  useEffect(() => {
    if (!flight.flightComplete && !flight.flightStarted) {
      narratedFlyoversRef.current.clear();
      destFactsNarratedRef.current = false;
    }
  }, [flight.flightComplete, flight.flightStarted]);

  const visitedCountries = useMemo(() => {
    const names = new Set<string>();
    tripHistory.forEach((trip) => {
      names.add(trip.originName);
      names.add(trip.destName);
    });
    return names;
  }, [tripHistory]);

  const visitedCount = visitedCountries.size;
  const remainingCount = TOTAL_COUNTRIES - visitedCount;

  // Save trip when flight completes
  useEffect(() => {
    if (flight.flightComplete && !savedThisJourney) {
      const trip: TripRecord = {
        start: [flight.origin.lat, flight.origin.lng],
        end: [flight.destination.lat, flight.destination.lng],
        path: buildCurvePath(flight.origin.lat, flight.origin.lng, flight.destination.lat, flight.destination.lng),
        originName: flight.origin.name,
        destName: flight.destination.name,
        completedAt: Date.now(),
      };
      saveTripToHistory(trip);
      const updated = loadTripHistory();
      setTripHistory(updated);
      setSavedThisJourney(true);

      const allNames = new Set<string>();
      updated.forEach((t) => {
        allNames.add(t.originName);
        allNames.add(t.destName);
      });
      if (allNames.size >= TOTAL_COUNTRIES) {
        setShowAllComplete(true);
      }
    }
  }, [flight.flightComplete, savedThisJourney, flight.origin, flight.destination, TOTAL_COUNTRIES]);

  // Reset on new journey
  useEffect(() => {
    if (!flight.flightComplete) {
      setSavedThisJourney(false);
      setShowPreFlight(true);
      setPreFlightDone(false);
    }
  }, [flight.flightComplete]);

  const handlePreFlightComplete = useCallback(() => {
    setShowPreFlight(false);
    setPreFlightDone(true);
    flight.startFlight();
  }, [flight.startFlight]);

  const handleResetHistory = useCallback(() => {
    clearTripHistory();
    setTripHistory([]);
  }, []);

  const handleNewJourney = useCallback(() => {
    flight.startNewJourney();
  }, [flight.startNewJourney]);

  const handleRetry = useCallback(() => {
    flight.restartLevel();
  }, [flight.restartLevel]);

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-6 md:py-10 max-w-5xl mx-auto gap-5 relative">
      <FloatingClouds />
      <GameHeader
        score={flight.score}
        origin={flight.origin.name}
        destination={flight.destination.name}
        progress={flight.progress}
        tripNumber={flight.tripNumber}
        timeRemaining={flight.timeRemaining}
        totalFlightTime={flight.flightTimeSeconds}
        currentFlyover={flight.currentFlyoverCountry?.name}
      />

      <div className="relative w-full">
        <GameMap
          progress={preFlightDone ? flight.progress : 0}
          originName={flight.origin.name}
          destName={flight.destination.name}
          originLat={flight.origin.lat}
          originLng={flight.origin.lng}
          destLat={flight.destination.lat}
          destLng={flight.destination.lng}
          tripHistory={tripHistory}
          level={1}
          timeRemaining={flight.timeRemaining}
          flightContext={flightContext}
        />

        {/* Legend & stats overlay */}
        <div className="absolute bottom-3 left-3 z-[500] flex flex-col gap-1.5 bg-background/80 backdrop-blur-sm rounded-lg px-3 py-2 border border-border">
          <div className="flex items-center gap-2 text-xs">
            <div className="w-5 h-0.5 bg-destructive rounded-full" style={{ borderTop: '2px dashed hsl(0, 70%, 55%)' }} />
            <span className="text-muted-foreground">Visited routes</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            <span className="text-foreground font-semibold">{visitedCount}</span>
            <span className="text-muted-foreground">visited</span>
            <span className="text-muted-foreground">·</span>
            <span className="text-foreground font-semibold">{remainingCount}</span>
            <span className="text-muted-foreground">left</span>
            <span className="text-muted-foreground">/ {TOTAL_COUNTRIES}</span>
          </div>
        </div>

        {tripHistory.length > 0 && (
          <div className="absolute top-3 right-3 z-[500] flex items-center gap-2">
            <span className="text-xs text-muted-foreground bg-background/80 backdrop-blur-sm rounded-lg px-2 py-1 border border-border">
              {tripHistory.length} trip{tripHistory.length !== 1 ? "s" : ""}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 bg-background/80 backdrop-blur-sm border border-border hover:bg-destructive/20 hover:text-destructive"
              onClick={handleResetHistory}
              title="Reset journey history"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}
      </div>

      {/* In-flight info panel */}
      {preFlightDone && !flight.flightComplete && (
        <div className="w-full surface rounded-xl p-4 animate-fade-in space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>🛫 Takeoff: <span className="font-semibold text-foreground">{flight.flightLog.takeoffTime}</span></span>
            <span>📏 Distance: <span className="font-semibold text-foreground">{flight.flightLog.distanceKm.toLocaleString()} km</span></span>
            <span>🛬 Landing: <span className="font-semibold text-foreground">{flight.flightLog.estimatedLandingTime}</span></span>
          </div>
          {flight.currentFlyoverCountry && (
            <div className="flex items-center gap-3">
              <span className="text-2xl">✈️</span>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Flying over {flight.currentFlyoverCountry.name} ({narratedFlyoversRef.current.size} of {flight.flightLog.countriesPassed.length} countries)
                </p>
                <p className="text-xs text-muted-foreground">
                  {flight.currentFlyoverCountry.fact}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Pre-flight overlay */}
      {showPreFlight && (
        <PreFlightOverlay
          originName={flight.origin.name}
          destinationName={flight.destination.name}
          onComplete={handlePreFlightComplete}
          distanceKm={flight.flightLog.distanceKm}
          takeoffTime={flight.flightLog.takeoffTime}
          landingTime={flight.flightLog.estimatedLandingTime}
          flightDuration={flightContext.flightDuration}
          flyoverCountries={flight.flightLog.countriesPassed.map(c => c.name)}
        />
      )}

      {/* Travel Quiz at destination */}
      {flight.showQuiz && flight.quizQuestions.length > 0 && (
        <TravelQuiz
          destination={flight.destination.name}
          origin={flight.origin.name}
          questions={flight.quizQuestions}
          onComplete={flight.submitQuizAnswers}
          onNewJourney={handleNewJourney}
          onRetry={handleRetry}
          totalScore={flight.score}
        />
      )}

      {showAllComplete && (
        <AllCountriesComplete onDismiss={() => setShowAllComplete(false)} />
      )}
    </div>
  );
}

/** Build a simple Bezier curve path as [lat, lng][] for storage */
function buildCurvePath(
  startLat: number, startLng: number,
  endLat: number, endLng: number,
  steps = 60
): [number, number][] {
  const midLat = (startLat + endLat) / 2;
  const midLng = (startLng + endLng) / 2;
  const arcHeight = Math.abs(endLng - startLng) * 0.15 + 5;
  const controlLat = midLat + arcHeight;

  const points: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat = (1 - t) ** 2 * startLat + 2 * (1 - t) * t * controlLat + t ** 2 * endLat;
    const lng = (1 - t) ** 2 * startLng + 2 * (1 - t) * t * midLng + t ** 2 * endLng;
    points.push([lat, lng]);
  }
  return points;
}

export default function Index() {
  return <GameScreen />;
}
