import { useState } from "react";
import { useGameState } from "@/hooks/useGameState";
import { GameHeader } from "@/components/GameHeader";
import { GameMap } from "@/components/GameMap";
import { MathQuestion } from "@/components/MathQuestion";
import { DestinationReached } from "@/components/DestinationReached";
import { TopicSelect } from "@/components/TopicSelect";
import { LevelSelect } from "@/components/LevelSelect";
import { LevelUpOverlay } from "@/components/LevelUpOverlay";
import { TOPIC_LABELS } from "@/lib/education-levels";
import type { Topic, EducationLevel } from "@/lib/education-levels";

function GameScreen({ topic, educationLevel, onBack }: { topic: Topic; educationLevel: EducationLevel; onBack: () => void }) {
  const game = useGameState(topic, educationLevel);

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-6 md:py-10 max-w-5xl mx-auto gap-5">
      <GameHeader
        score={game.score}
        level={game.level}
        streak={game.streak}
        origin={game.origin.name}
        destination={game.destination.name}
        distanceTraveled={game.distanceTraveled}
        totalDistance={game.totalDistance}
        progress={game.progress}
        topicLabel={TOPIC_LABELS[topic]}
        onBack={onBack}
      />

      <GameMap
        originX={game.origin.x}
        originY={game.origin.y}
        destX={game.destination.x}
        destY={game.destination.y}
        progress={game.progress}
        originName={game.origin.name}
        destName={game.destination.name}
        originLat={game.origin.lat}
        originLng={game.origin.lng}
        destLat={game.destination.lat}
        destLng={game.destination.lng}
      />

      <MathQuestion
        questionText={game.question.text}
        onSubmit={game.submitAnswer}
        feedback={game.feedback}
        onClearFeedback={game.clearFeedback}
        level={game.level}
      />

      {game.showLevelUp && (
        <LevelUpOverlay level={game.level} onDone={game.clearLevelUp} />
      )}

      {game.journeyComplete && (
        <DestinationReached
          destination={game.destination.name}
          score={game.score}
          totalCorrect={game.totalCorrect}
          level={game.level}
          onNewJourney={game.startNewJourney}
        />
      )}
    </div>
  );
}

const Index = () => {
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
};

export default Index;
