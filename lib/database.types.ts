export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      admission_calls: {
        Row: {
          closes_at: string | null
          edition: string
          enabled: boolean
          opens_at: string | null
          slug: string
          version: string | null
        }
        Insert: {
          closes_at?: string | null
          edition: string
          enabled?: boolean
          opens_at?: string | null
          slug: string
          version?: string | null
        }
        Update: {
          closes_at?: string | null
          edition?: string
          enabled?: boolean
          opens_at?: string | null
          slug?: string
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admission_calls_edition_fkey"
            columns: ["edition"]
            referencedRelation: "editions"
            referencedColumns: ["id"]
          },
        ]
      }
      admission_history: {
        Row: {
          application: string
          at_time: string
          id: number
          message: string
          state: string
        }
        Insert: {
          application: string
          at_time?: string
          id?: never
          message?: string
          state: string
        }
        Update: {
          application?: string
          at_time?: string
          id?: never
          message?: string
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "admission_history_application_fkey"
            columns: ["application"]
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      clinical_reviews: {
        Row: { application: string; kind: string; decision: string; document_id: string | null; revision: number }
        Insert: { application: string; kind: string; decision: string; document_id?: string | null; revision?: number }
        Update: { application?: string; kind?: string; decision?: string; document_id?: string | null; revision?: number }
        Relationships: [
          { foreignKeyName: "clinical_reviews_application_fkey"; columns: ["application"]; referencedRelation: "applications"; referencedColumns: ["id"] },
          { foreignKeyName: "clinical_reviews_document_id_fkey"; columns: ["document_id"]; referencedRelation: "documents"; referencedColumns: ["id"] }
        ]
      }
      applications: {
        Row: {
          answers: Json
          call_version: string | null
          cv: string | null
          cv_name: string | null
          declarations: Json | null
          edition: string
          email: string | null
          id: string
          person: string
          revision: number
          state: string
          submitted_at: string | null
          updated_at: string
        }
        Insert: {
          answers?: Json
          call_version?: string | null
          cv?: string | null
          cv_name?: string | null
          declarations?: Json | null
          edition: string
          email?: string | null
          id?: string
          person: string
          revision?: number
          state?: string
          submitted_at?: string | null
          updated_at?: string
        }
        Update: {
          answers?: Json
          call_version?: string | null
          cv?: string | null
          cv_name?: string | null
          declarations?: Json | null
          edition?: string
          email?: string | null
          id?: string
          person?: string
          revision?: number
          state?: string
          submitted_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_cv_fkey"
            columns: ["cv"]
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_edition_fkey"
            columns: ["edition"]
            referencedRelation: "editions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_person_fkey"
            columns: ["person"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_events: {
        Row: {
          actor: string | null
          entity: string
          id: number
          occurred_at: string
          operation: string
          record_key: Json
        }
        Insert: {
          actor?: string | null
          entity: string
          id?: never
          occurred_at?: string
          operation: string
          record_key: Json
        }
        Update: {
          actor?: string | null
          entity?: string
          id?: never
          occurred_at?: string
          operation?: string
          record_key?: Json
        }
        Relationships: []
      }
      courses: {
        Row: {
          code: string
          id: string
        }
        Insert: {
          code: string
          id?: string
        }
        Update: {
          code?: string
          id?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          admission_kind: string | null
          application: string | null
          created_at: string
          id: string
          module: string | null
          original_name: string | null
          published: boolean
          status: string
          uploader: string
        }
        Insert: {
          admission_kind?: string | null
          application?: string | null
          created_at?: string
          id?: string
          module?: string | null
          original_name?: string | null
          published?: boolean
          status?: string
          uploader?: string
        }
        Update: {
          admission_kind?: string | null
          application?: string | null
          created_at?: string
          id?: string
          module?: string | null
          original_name?: string | null
          published?: boolean
          status?: string
          uploader?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_application_fkey"
            columns: ["application"]
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_module_fkey"
            columns: ["module"]
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_uploader_fkey"
            columns: ["uploader"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      editions: {
        Row: {
          code: string
          course: string
          id: string
        }
        Insert: {
          code: string
          course: string
          id?: string
        }
        Update: {
          code?: string
          course?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "editions_course_fkey"
            columns: ["course"]
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      enrolments: {
        Row: {
          edition: string
          id: string
          person: string
        }
        Insert: {
          edition: string
          id?: string
          person: string
        }
        Update: {
          edition?: string
          id?: string
          person?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrolments_edition_fkey"
            columns: ["edition"]
            referencedRelation: "editions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrolments_person_fkey"
            columns: ["person"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      fees: {
        Row: {
          amount: number
          currency: string
          enrolment: string
          id: string
        }
        Insert: {
          amount: number
          currency: string
          enrolment: string
          id?: string
        }
        Update: {
          amount?: number
          currency?: string
          enrolment?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fees_enrolment_fkey"
            columns: ["enrolment"]
            referencedRelation: "enrolments"
            referencedColumns: ["id"]
          },
        ]
      }
      learning_records: {
        Row: {
          edition: string
          enrolment: string
          feedback: string
          id: string
          language: Database["public"]["Enums"]["cdp_language"]
          module: string
          published: boolean
        }
        Insert: {
          edition: string
          enrolment: string
          feedback: string
          id?: string
          language: Database["public"]["Enums"]["cdp_language"]
          module: string
          published?: boolean
        }
        Update: {
          edition?: string
          enrolment?: string
          feedback?: string
          id?: string
          language?: Database["public"]["Enums"]["cdp_language"]
          module?: string
          published?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "learning_records_enrolment_edition_fkey"
            columns: ["enrolment", "edition"]
            referencedRelation: "enrolments"
            referencedColumns: ["id", "edition"]
          },
          {
            foreignKeyName: "learning_records_module_edition_fkey"
            columns: ["module", "edition"]
            referencedRelation: "modules"
            referencedColumns: ["id", "edition"]
          },
        ]
      }
      module_titles: {
        Row: {
          language: Database["public"]["Enums"]["cdp_language"]
          module: string
          title: string
        }
        Insert: {
          language: Database["public"]["Enums"]["cdp_language"]
          module: string
          title: string
        }
        Update: {
          language?: Database["public"]["Enums"]["cdp_language"]
          module?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "module_titles_module_fkey"
            columns: ["module"]
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      modules: {
        Row: {
          code: string
          edition: string
          id: string
        }
        Insert: {
          code: string
          edition: string
          id?: string
        }
        Update: {
          code?: string
          edition?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "modules_edition_fkey"
            columns: ["edition"]
            referencedRelation: "editions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          display_name: string
          id: string
          language: Database["public"]["Enums"]["cdp_language"]
        }
        Insert: {
          display_name: string
          id: string
          language?: Database["public"]["Enums"]["cdp_language"]
        }
        Update: {
          display_name?: string
          id?: string
          language?: Database["public"]["Enums"]["cdp_language"]
        }
        Relationships: []
      }
      staff_roles: {
        Row: {
          family: string | null
          person: string
          role: Database["public"]["Enums"]["cdp_role"]
        }
        Insert: {
          family?: string | null
          person: string
          role: Database["public"]["Enums"]["cdp_role"]
        }
        Update: {
          family?: string | null
          person?: string
          role?: Database["public"]["Enums"]["cdp_role"]
        }
        Relationships: [
          {
            foreignKeyName: "staff_roles_person_fkey"
            columns: ["person"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teaching: {
        Row: {
          module: string
          person: string
          role: Database["public"]["Enums"]["cdp_role"] | null
          validity: unknown
        }
        Insert: {
          module: string
          person: string
          role?: Database["public"]["Enums"]["cdp_role"] | null
          validity: unknown
        }
        Update: {
          module?: string
          person?: string
          role?: Database["public"]["Enums"]["cdp_role"] | null
          validity?: unknown
        }
        Relationships: [
          {
            foreignKeyName: "teaching_module_fkey"
            columns: ["module"]
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_person_role_fkey"
            columns: ["person", "role"]
            referencedRelation: "staff_roles"
            referencedColumns: ["person", "role"]
          },
        ]
      }
      tutoring: {
        Row: {
          enrolment: string
          person: string
          principal: boolean
          role: Database["public"]["Enums"]["cdp_role"] | null
          validity: unknown
        }
        Insert: {
          enrolment: string
          person: string
          principal?: boolean
          role?: Database["public"]["Enums"]["cdp_role"] | null
          validity: unknown
        }
        Update: {
          enrolment?: string
          person?: string
          principal?: boolean
          role?: Database["public"]["Enums"]["cdp_role"] | null
          validity?: unknown
        }
        Relationships: [
          {
            foreignKeyName: "tutoring_enrolment_fkey"
            columns: ["enrolment"]
            referencedRelation: "enrolments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tutoring_person_role_fkey"
            columns: ["person", "role"]
            referencedRelation: "staff_roles"
            referencedColumns: ["person", "role"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admission_draft_counts: {
        Args: never
        Returns: { edition: string; total: number }[]
      }
      admission_windows: {
        Args: never
        Returns: {
          active: boolean
          closes_at: string
          edition: string
          opens_at: string
          slug: string
          version: string
        }[]
      }
      candidate_identity: {
        Args: never
        Returns: {
          first_name: string
          last_name: string
        }[]
      }
      configure_admission: {
        Args: {
          ends: string
          label: string
          publish: boolean
          starts: string
          target: string
        }
        Returns: undefined
      }
      google_account: {
        Args: { address: string; authoritative: boolean; subject_id: string }
        Returns: string
      }
      pending_google_candidate: {
        Args: { address: string; subject_id: string }
        Returns: string
      }
      manage_staff: {
        Args: {
          address: string
          label?: string
          locale?: Database["public"]["Enums"]["cdp_language"]
          operation: string
          wanted?: Database["public"]["Enums"]["cdp_role"][]
        }
        Returns: undefined
      }
      record_admission_step: {
        Args: { expected: number; note: string; step: string; target: string }
        Returns: undefined
      }
      resend_registration: {
        Args: { address: string; network: string }
        Returns: boolean
      }
      reserve_candidate: {
        Args: {
          address: string
          family_name: string
          given_name: string
          lang: Database["public"]["Enums"]["cdp_language"]
          network: string
        }
        Returns: string
      }
      set_my_language: {
        Args: { value: Database["public"]["Enums"]["cdp_language"] }
        Returns: undefined
      }
      staff_directory: {
        Args: never
        Returns: {
          display_name: string
          email: string
          language: Database["public"]["Enums"]["cdp_language"]
          person: string
          roles: Database["public"]["Enums"]["cdp_role"][]
        }[]
      }
      review_clinical_document: {
        Args: { target: string; slot: string; outcome: string; expected_file: string | null; expected_revision: number }
        Returns: undefined
      }
      write_admission: {
        Args: {
          accepted?: Json
          actor_id: string
          expected: number
          filename?: string
          locale: Database["public"]["Enums"]["cdp_language"]
          op: string
          payload: Json
          target: string
          upload_kind?: string
          version_seen: string
        }
        Returns: Json
      }
    }
    Enums: {
      cdp_language: "it" | "en" | "es"
      cdp_role: "student" | "teacher" | "tutor" | "manager" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      cdp_language: ["it", "en", "es"],
      cdp_role: ["student", "teacher", "tutor", "manager", "admin"],
    },
  },
} as const
