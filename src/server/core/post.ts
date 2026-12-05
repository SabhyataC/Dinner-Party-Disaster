import { reddit } from '@devvit/web/server';

export const createPost = async () => {
  return await reddit.submitCustomPost({
    title: 'Dinner Party Disaster: seat six guests, survive the dinner',
  });
};
