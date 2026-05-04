export interface Song {
  id: string;
  title: string;
  tags?: string[];
  isMustHear?: boolean;
  isSingAlong?: boolean;
  previewUrl?: string;
  youtubeUrl?: string;
  lyrics?: string;
}

export interface Artist {
  id: string;
  name: string;
  day: number;
  time: string;
  stage: string;
  imageUrl: string;
  genre: string[];
  tags: string[];
  songs: Song[];
  isHeadliner?: boolean;
}
