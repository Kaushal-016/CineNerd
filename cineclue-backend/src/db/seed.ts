import { prisma } from "./index";

async function main() {
  const movie = await prisma.mediaItem.create({
    data: {
      tmdbId: "tt0468569",
      type: "movie",
      title: "The Dark Knight",
      releaseYear: 2008,
      genres: ["Action", "Crime", "Drama"],
      posterUrl: null,
      popularity: 95.0,
    },
  });

  await prisma.hint.createMany({
    data: [
      { mediaItemId: movie.id, hintNumber: 1, content: "This film was released in 2008 and became a cultural phenomenon.", isApproved: true },
      { mediaItemId: movie.id, hintNumber: 2, content: "It is the second film in a trilogy directed by a British-American filmmaker.", isApproved: true },
      { mediaItemId: movie.id, hintNumber: 3, content: "The villain in this film won a posthumous Academy Award for Best Supporting Actor.", isApproved: true },
      { mediaItemId: movie.id, hintNumber: 4, content: "The story is set in Gotham City and features a masked vigilante.", isApproved: true },
      { mediaItemId: movie.id, hintNumber: 5, content: "The main character is Bruce Wayne.", isApproved: true },
    ],
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await prisma.dailyChallenge.create({
    data: {
      mediaItemId: movie.id,
      gameType: "cineclue",
      challengeDate: today,
      isActive: true,
    },
  });

  console.log("Seeded successfully!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
