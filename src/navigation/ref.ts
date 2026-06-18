import { createNavigationContainerRef } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef<any>();

// Open an article from anywhere (e.g. a tapped push notification).
export function openArticle(postId: string, title?: string) {
  if (navigationRef.isReady()) {
    navigationRef.navigate('Article', { slug: postId, title });
  }
}
