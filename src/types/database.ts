export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: {
          email?: string | null;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      trips: {
        Row: {
          id: string;
          name: string;
          destination: string | null;
          starts_at: string | null;
          ends_at: string | null;
          currency: string;
          owner_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          destination?: string | null;
          starts_at?: string | null;
          ends_at?: string | null;
          currency?: string;
          owner_id: string;
          created_at?: string;
        };
        Update: {
          name?: string;
          destination?: string | null;
          starts_at?: string | null;
          ends_at?: string | null;
          currency?: string;
          owner_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      trip_members: {
        Row: {
          id: string;
          trip_id: string;
          user_id: string | null;
          role: 'owner' | 'member' | 'guest';
          display_name: string | null;
          added_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          user_id?: string | null;
          role?: 'owner' | 'member' | 'guest';
          display_name?: string | null;
          added_by?: string | null;
          created_at?: string;
        };
        Update: {
          user_id?: string | null;
          role?: 'owner' | 'member' | 'guest';
          display_name?: string | null;
          added_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      gallery_items: {
        Row: {
          id: string;
          trip_id: string;
          uploader_id: string;
          storage_path: string;
          caption: string | null;
          mime_type: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          uploader_id: string;
          storage_path: string;
          caption?: string | null;
          mime_type?: string | null;
          created_at?: string;
        };
        Update: {
          storage_path?: string;
          caption?: string | null;
          mime_type?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      todos: {
        Row: {
          id: string;
          trip_id: string;
          title: string;
          notes: string | null;
          assignee_member_id: string | null;
          is_done: boolean;
          due_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          title: string;
          notes?: string | null;
          assignee_member_id?: string | null;
          is_done?: boolean;
          due_at?: string | null;
          created_at?: string;
        };
        Update: {
          title?: string;
          notes?: string | null;
          assignee_member_id?: string | null;
          is_done?: boolean;
          due_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      itinerary_items: {
        Row: {
          id: string;
          trip_id: string;
          title: string;
          notes: string | null;
          location: string | null;
          starts_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          title: string;
          notes?: string | null;
          location?: string | null;
          starts_at?: string | null;
          created_at?: string;
        };
        Update: {
          title?: string;
          notes?: string | null;
          location?: string | null;
          starts_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      expenses: {
        Row: {
          id: string;
          trip_id: string;
          payer_member_id: string;
          title: string;
          notes: string | null;
          amount: number;
          currency: string;
          paid_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          payer_member_id: string;
          title: string;
          notes?: string | null;
          amount: number;
          currency: string;
          paid_at?: string;
          created_at?: string;
        };
        Update: {
          payer_member_id?: string;
          title?: string;
          notes?: string | null;
          amount?: number;
          currency?: string;
          paid_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      expense_participants: {
        Row: {
          expense_id: string;
          member_id: string;
          share_amount: number;
          created_at: string;
        };
        Insert: {
          expense_id: string;
          member_id: string;
          share_amount: number;
          created_at?: string;
        };
        Update: {
          share_amount?: number;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type TableName = keyof Database['public']['Tables'];

export type TableRow<T extends TableName> = Database['public']['Tables'][T]['Row'];
export type TableInsert<T extends TableName> = Database['public']['Tables'][T]['Insert'];
export type TableUpdate<T extends TableName> = Database['public']['Tables'][T]['Update'];

export type Profile = TableRow<'profiles'>;
export type Trip = TableRow<'trips'>;
export type TripMember = TableRow<'trip_members'>;
export type GalleryItem = TableRow<'gallery_items'>;
export type TodoItem = TableRow<'todos'>;
export type ItineraryItem = TableRow<'itinerary_items'>;
export type Expense = TableRow<'expenses'>;
export type ExpenseParticipant = TableRow<'expense_participants'>;
