// Hand-written types matching supabase/migrations. Keep in sync with the SQL.
export type FounderRole = "Technical" | "Business" | "Product" | "Design" | "Other";
export type Commitment = "Full-time" | "Part-time" | "Nights & weekends" | "Exploring";
export type Stage = "Idea" | "Prototype" | "MVP" | "Revenue" | "Scaling";

export type Profile = {
  id: string;
  full_name: string | null;
  headline: string | null;
  bio: string | null;
  avatar_url: string | null;
  role: string | null;
  skills: string[];
  industries: string[];
  location: string | null;
  looking_for: string[];
  commitment: string | null;
  stage: string | null;
  linkedin_url: string | null;
  website_url: string | null;
  is_onboarded: boolean;
  created_at: string;
  updated_at: string;
};

export type Swipe = {
  id: string;
  swiper_id: string;
  swipee_id: string;
  direction: "like" | "pass";
  created_at: string;
};

export type Match = {
  id: string;
  user_a: string;
  user_b: string;
  created_at: string;
};

export type Message = {
  id: string;
  match_id: string;
  sender_id: string;
  content: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string };
        Update: Partial<Profile>;
        Relationships: [];
      };
      swipes: {
        Row: Swipe;
        Insert: Omit<Swipe, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Swipe>;
        Relationships: [];
      };
      matches: {
        Row: Match;
        Insert: Omit<Match, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Match>;
        Relationships: [];
      };
      messages: {
        Row: Message;
        Insert: Omit<Message, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Message>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_candidates: {
        Args: { limit_count?: number };
        Returns: Profile[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
