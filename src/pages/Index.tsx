import { useGameState } from "@/hooks/useGameState";
import { GameHeader } from "@/components/GameHeader";
import { GameMap } from "@/components/GameMap";
import { MathQuestion } from "@/components/MathQuestion";
import { DestinationReached } from "@/components/DestinationReached";

const Index = () => {
  const game = useGameState();

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-6 md:py-10 max-w-3xl mx-auto gap-5">
      <GameHeader
        score={game.score}
        level={game.level}
        streak={game.streak}
        origin={game.origin.name}
        destination={game.destination.name}
        distanceTraveled={game.distanceTraveled}
        totalDistance={game.totalDistance}
        progress={game.progress}
      />

      <GameMap
        originX={game.origin.x}
        originY={game.origin.y}
        destX={game.destination.x}
        destY={game.destination.y}
        progress={game.progress}
        originName={game.origin.name}
        destName={game.destination.name}
      />

      <MathQuestion
        questionText={game.question.text}
        onSubmit={game.submitAnswer}
        feedback={game.feedback}
        onClearFeedback={game.clearFeedback}
        level={game.level}
      />

      {game.journeyComplete && (
        <DestinationReached
          destination={game.destination.name}
          score={game.score}
          totalCorrect={game.totalCorrect}
          onNewJourney={game.startNewJourney}
        />
      )}
    </div>
  );
};

export default Index;
