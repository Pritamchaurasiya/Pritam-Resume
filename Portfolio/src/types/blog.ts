export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  author: string;
  readingTime: string;
  coverImage?: string;
  published: boolean;
}

export interface BlogMetadata {
  title: string;
  description: string;
  date: string;
  tags: string[];
  coverImage?: string;
  published?: boolean;
}
