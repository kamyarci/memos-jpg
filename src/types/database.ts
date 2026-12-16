// Mirrors the database schema in the format of `supabase gen types typescript`,
// so this file can be replaced by the generated one.
export type Database = {
  public: {
    Tables: {
      photos: {
        Row: {
          id: string;
          storage_key: string;
          alt: string;
          width: number;
          height: number;
          size_bytes: number;
          description: string | null;
          camera: string | null;
          film: string | null;
          location: string | null;
          taken_year: number | null;
          taken_month: number | null;
          taken_at: string | null;
          position: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          storage_key: string;
          alt?: string;
          width: number;
          height: number;
          size_bytes: number;
          description?: string | null;
          camera?: string | null;
          film?: string | null;
          location?: string | null;
          taken_year?: number | null;
          taken_month?: number | null;
          taken_at?: string | null;
          position?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          storage_key?: string;
          alt?: string;
          width?: number;
          height?: number;
          size_bytes?: number;
          description?: string | null;
          camera?: string | null;
          film?: string | null;
          location?: string | null;
          taken_year?: number | null;
          taken_month?: number | null;
          taken_at?: string | null;
          position?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
