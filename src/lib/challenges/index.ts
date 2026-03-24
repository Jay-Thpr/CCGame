import { type Challenge } from '../types';
import { world1Challenges } from './world-1';
import { world2Challenges } from './world-2';
import { world3Challenges } from './world-3';

const ALL_CHALLENGES: Challenge[] = [
  ...world1Challenges,
  ...world2Challenges,
  ...world3Challenges
];

const CHALLENGES_BY_ID: Record<string, Challenge> = {};

ALL_CHALLENGES.forEach((challenge) => {
  CHALLENGES_BY_ID[challenge.id] = challenge;
});

const getChallengesByWorld = (worldId: string): Challenge[] => {
  return ALL_CHALLENGES.filter((challenge) => challenge.worldId === worldId);
};

const getChallenge = (id: string): Challenge | undefined => {
  return CHALLENGES_BY_ID[id];
};

export {
  ALL_CHALLENGES,
  CHALLENGES_BY_ID,
  getChallengesByWorld,
  getChallenge
};
