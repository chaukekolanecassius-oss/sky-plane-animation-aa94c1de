import { useState, useCallback, useEffect, useMemo } from "react";
import { useGameState, COUNTRIES } from "@/hooks/useGameState";
import { GameHeader } from "@/components/GameHeader";
import { FloatingClouds } from "@/components/FloatingClouds";
import { GameMap } from "@/components/GameMap";
import { MathQuestion } from "@/components/MathQuestion";
import { DestinationReached } from "@/components/DestinationReached";
import { TopicSelect } from "@/components/TopicSelect";
import { LevelSelect } from "@/components/LevelSelect";
import { LevelCompleteOverlay } from "@/components/LevelCompleteOverlay";
import { AllCountriesComplete } from "@/components/AllCountriesComplete";
import { PreFlightOverlay } from "@/components/PreFlightOverlay";
import { InFlightPopup } from "@/components/InFlightPopup";
import { TOPIC_LABELS } from "@/lib/education-levels";
import { loadTripHistory, saveTripToHistory, clearTripHistory, type TripRecord } from "@/lib/trip-history";
import { Trash2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Topic, EducationLevel } from "@/lib/education-levels";

interface GameScreenProps {
  topic: Topic;
  educationLevel: EducationLevel;
  onBack: () => void;
}

function GameScreen({ topic, educationLevel, onBack }: GameScreenProps) {
  const game = useGameState(topic, educationLevel);
  const [tripHistory, setTripHistory] = useState<TripRecord[]>(loadTripHistory);
  const [savedThisJourney, setSavedThisJourney] = useState(false);
  const [showAllComplete, setShowAllComplete] = useState(false);
  const [showPreFlight, setShowPreFlight] = useState(true);
  const [preFlightDone, setPreFlightDone] = useState(false);

  const TOTAL_COUNTRIES = COUNTRIES.length;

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

  // Save trip when journey completes
  useEffect(() => {
    if (game.journeyComplete && !savedThisJourney) {
      const trip: TripRecord = {
        start: [game.origin.lat, game.origin.lng],
        end: [game.destination.lat, game.destination.lng],
        path: buildCurvePath(game.origin.lat, game.origin.lng, game.destination.lat, game.destination.lng),
        originName: game.origin.name,
        destName: game.destination.name,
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
  }, [game.journeyComplete, savedThisJourney, game.origin, game.destination, TOTAL_COUNTRIES]);

  // Reset on new journey
  useEffect(() => {
    if (!game.journeyComplete) {
      setSavedThisJourney(false);
      setShowPreFlight(true);
      setPreFlightDone(false);
    }
  }, [game.journeyComplete]);

  const handlePreFlightComplete = useCallback(() => {
    setShowPreFlight(false);
    setPreFlightDone(true);
    game.startFlight();
  }, [game.startFlight]);

  const handleResetHistory = useCallback(() => {
    clearTripHistory();
    setTripHistory([]);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-6 md:py-10 max-w-5xl mx-auto gap-5 relative">
      <FloatingClouds />
      <GameHeader
        score={game.score}
        level={game.level}
        streak={game.streak}
        origin={game.origin.name}
        destination={game.destination.name}
        progress={game.progress}
        topicLabel={TOPIC_LABELS[topic]}
        tripNumber={game.tripNumber}
        starsInLevel={game.starsInLevel}
        onBack={onBack}
      />

      <div className="relative w-full">
        <GameMap
          progress={preFlightDone ? game.progress : 0}
          originName={game.origin.name}
          destName={game.destination.name}
          originLat={game.origin.lat}
          originLng={game.origin.lng}
          destLat={game.destination.lat}
          destLng={game.destination.lng}
          tripHistory={tripHistory}
          feedback={game.feedback}
          level={game.level}
          timeRemaining={game.timeRemaining}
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

      <MathQuestion
        questionText={game.question.text}
        onSubmit={game.submitAnswer}
        feedback={game.feedback}
        onClearFeedback={game.clearFeedback}
        currentLevel={game.level}
        correctSinceLevel={game.correctSinceLevel}
        questionsRequired={game.questionsRequired}
        timeRemaining={game.timeRemaining}
        totalFlightTime={game.flightTimeSeconds}
        starsInLevel={game.starsInLevel}
      />


      {/* Pre-flight country info overlay */}
      {showPreFlight && (
        <PreFlightOverlay
          originName={game.origin.name}
          destinationName={game.destination.name}
          onComplete={handlePreFlightComplete}
        />
      )}

      {game.showLevelComplete && game.landingComplete && (
        <LevelCompleteOverlay
          level={game.level}
          onContinue={() => {
            game.clearLevelComplete();
            game.startNewJourney();
          }}
        />
      )}

      {game.journeyComplete && game.journeyWon && game.landingComplete && !game.showLevelComplete && (
        <DestinationReached
          destination={game.destination.name}
          score={game.score}
          totalCorrect={game.totalCorrect}
          currentLevel={game.level}
          onNewJourney={game.startNewJourney}
        />
      )}

      {game.journeyComplete && !game.journeyWon && (
        <div className="fixed inset-0 z-[2000] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="surface-elevated rounded-2xl p-8 max-w-md w-full text-center space-y-5">
            {/* Plane flying back animation */}
            <div className="relative h-16 flex items-center justify-center overflow-hidden">
              <div className="absolute text-4xl animate-bounce" style={{ animation: 'planeBack 2s ease-in-out infinite' }}>
                ✈️
              </div>
              <style>{`
                @keyframes planeBack {
                  0% { transform: translateX(60px) scaleX(-1); }
                  50% { transform: translateX(-60px) scaleX(-1); }
                  100% { transform: translateX(60px) scaleX(-1); }
                }
              `}</style>
            </div>
            <h2 className="text-2xl font-bold text-destructive">Oops! Bad Luck 😔</h2>
            <p className="text-lg text-muted-foreground font-medium">
              Try again — you'll get it next time!
            </p>
            <p className="text-sm text-muted-foreground">
              You answered <span className="font-bold text-foreground">{game.answeredThisTrip}</span> of 3 questions.
              The plane is heading back to <span className="font-bold text-foreground">{game.origin.name}</span>.
            </p>
            <Button onClick={game.startNewJourney} size="lg" className="w-full rounded-xl">
              Try Again ✈️
            </Button>
          </div>
        </div>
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
  const [educationLevel, setEducationLevel] = useState<EducationLevel | null>(null);
  const [topic, setTopic] = useState<Topic | null>(null);

  if (!educationLevel) {
    return <LevelSelect onSelect={setEducationLevel} />;
  }

  if (!topic) {
    return (
      <TopicSelect
        educationLevel={educationLevel}
        onSelect={setTopic}
        onBack={() => setEducationLevel(null)}
      />
    );
  }

  return (
    <GameScreen
      topic={topic}
      educationLevel={educationLevel}
      onBack={() => setTopic(null)}
    />
  );
}
