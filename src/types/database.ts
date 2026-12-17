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
          created_at: string;
          updated_at: string;
          tags: string[];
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
          created_at?: string;
          updated_at?: string;
          tags?: string[];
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
          created_at?: string;
          updated_at?: string;
          tags?: string[];
        };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      reorder_photos: {
        Args: { photo_ids: string[] };
        Returns: boolean;
      };
      reserve_upload: {
        Args: {
          upload_id: string;
          upload_bytes: number;
          available_bytes: number;
        };
        Returns: boolean;
      };
      settle_upload: {
        Args: { upload_id: string; stored_bytes: number };
        Returns: undefined;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
