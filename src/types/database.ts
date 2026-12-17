export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          created_at: string
          detail: string
          id: string
          ip: string
          organization_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          detail?: string
          id?: string
          ip?: string
          organization_id: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          detail?: string
          id?: string
          ip?: string
          organization_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          adresse: string
          code: string
          created_at: string
          email: string
          encours_fcfa: number
          factures_en_retard: number
          id: string
          ninea: string
          nom: string
          organization_id: string
          pays: string
          plafond_credit_fcfa: number
          rccm: string
          segment: string
          statut: string
          telephone: string
          total_facture_fcfa: number
          ville: string
        }
        ComputedFields: never
        Insert: {
          adresse?: string
          code: string
          created_at?: string
          email?: string
          encours_fcfa?: number
          factures_en_retard?: number
          id?: string
          ninea?: string
          nom: string
          organization_id: string
          pays?: string
          plafond_credit_fcfa?: number
          rccm?: string
          segment?: string
          statut?: string
          telephone: string
          total_facture_fcfa?: number
          ville: string
        }
        Update: {
          adresse?: string
          code?: string
          created_at?: string
          email?: string
          encours_fcfa?: number
          factures_en_retard?: number
          id?: string
          ninea?: string
          nom?: string
          organization_id?: string
          pays?: string
          plafond_credit_fcfa?: number
          rccm?: string
          segment?: string
          statut?: string
          telephone?: string
          total_facture_fcfa?: number
          ville?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      deliveries: {
        Row: {
          adresse: string
          client: string
          cod_encaisse: boolean
          commande_numero: string
          created_at: string
          date_prevue: string
          entrepot: string
          facture_numero: string | null
          id: string
          livreur_id: string
          livreur_nom: string | null
          montant_cod_fcfa: number
          motif_echec: string | null
          numero: string
          organization_id: string
          preuve_type: string | null
          statut: string
          telephone: string
          tournee_code: string | null
          tracking_token: string
          ville: string
        }
        ComputedFields: never
        Insert: {
          adresse: string
          client: string
          cod_encaisse?: boolean
          commande_numero: string
          created_at?: string
          date_prevue?: string
          entrepot: string
          facture_numero?: string | null
          id?: string
          livreur_id?: string
          livreur_nom?: string | null
          montant_cod_fcfa?: number
          motif_echec?: string | null
          numero: string
          organization_id: string
          preuve_type?: string | null
          statut?: string
          telephone?: string
          tournee_code?: string | null
          tracking_token?: string
          ville: string
        }
        Update: {
          adresse?: string
          client?: string
          cod_encaisse?: boolean
          commande_numero?: string
          created_at?: string
          date_prevue?: string
          entrepot?: string
          facture_numero?: string | null
          id?: string
          livreur_id?: string
          livreur_nom?: string | null
          montant_cod_fcfa?: number
          motif_echec?: string | null
          numero?: string
          organization_id?: string
          preuve_type?: string | null
          statut?: string
          telephone?: string
          tournee_code?: string | null
          tracking_token?: string
          ville?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliveries_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_routes: {
        Row: {
          arrets_livres: number
          arrets_total: number
          cod_a_reverser_fcfa: number
          cod_reverse: boolean
          code: string
          created_at: string
          date_tournee: string
          entrepot: string
          id: string
          livreur_id: string
          livreur_nom: string
          organization_id: string
          statut: string
          vehicule: string
          zone: string
        }
        ComputedFields: never
        Insert: {
          arrets_livres?: number
          arrets_total?: number
          cod_a_reverser_fcfa?: number
          cod_reverse?: boolean
          code: string
          created_at?: string
          date_tournee?: string
          entrepot?: string
          id?: string
          livreur_id?: string
          livreur_nom: string
          organization_id: string
          statut?: string
          vehicule: string
          zone: string
        }
        Update: {
          arrets_livres?: number
          arrets_total?: number
          cod_a_reverser_fcfa?: number
          cod_reverse?: boolean
          code?: string
          created_at?: string
          date_tournee?: string
          entrepot?: string
          id?: string
          livreur_id?: string
          livreur_nom?: string
          organization_id?: string
          statut?: string
          vehicule?: string
          zone?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_routes_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      drivers: {
        Row: {
          code: string
          created_at: string
          driver_type: string
          especes_a_reverser_fcfa: number
          id: string
          livraisons_jour: number
          livraisons_terminees: number
          nom: string
          organization_id: string
          statut: string
          taux_reussite: number
          telephone: string
          vehicule: string
          ville: string
          zone_principale: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          driver_type?: string
          especes_a_reverser_fcfa?: number
          id?: string
          livraisons_jour?: number
          livraisons_terminees?: number
          nom: string
          organization_id: string
          statut?: string
          taux_reussite?: number
          telephone: string
          vehicule: string
          ville?: string
          zone_principale: string
        }
        Update: {
          code?: string
          created_at?: string
          driver_type?: string
          especes_a_reverser_fcfa?: number
          id?: string
          livraisons_jour?: number
          livraisons_terminees?: number
          nom?: string
          organization_id?: string
          statut?: string
          taux_reussite?: number
          telephone?: string
          vehicule?: string
          ville?: string
          zone_principale?: string
        }
        Relationships: [
          {
            foreignKeyName: "drivers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      goods_receipts: {
        Row: {
          commande_numero: string
          controleur: string | null
          created_at: string
          date_reception: string
          entrepot: string
          fournisseur: string
          id: string
          lignes: NonNullable<Json>
          numero: string
          organization_id: string
          statut_controle: string
        }
        ComputedFields: never
        Insert: {
          commande_numero: string
          controleur?: string | null
          created_at?: string
          date_reception?: string
          entrepot: string
          fournisseur: string
          id?: string
          lignes?: NonNullable<Json>
          numero: string
          organization_id: string
          statut_controle?: string
        }
        Update: {
          commande_numero?: string
          controleur?: string | null
          created_at?: string
          date_reception?: string
          entrepot?: string
          fournisseur?: string
          id?: string
          lignes?: NonNullable<Json>
          numero?: string
          organization_id?: string
          statut_controle?: string
        }
        Relationships: [
          {
            foreignKeyName: "goods_receipts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_sessions: {
        Row: {
          created_at: string
          date_debut: string
          entrepot: string
          id: string
          lignes: NonNullable<Json>
          numero: string
          numero_ajustement: string | null
          organization_id: string
          responsable: string
          statut: string
          titre: string
          zone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_debut?: string
          entrepot: string
          id?: string
          lignes?: NonNullable<Json>
          numero: string
          numero_ajustement?: string | null
          organization_id: string
          responsable: string
          statut?: string
          titre?: string
          zone: string
        }
        Update: {
          created_at?: string
          date_debut?: string
          entrepot?: string
          id?: string
          lignes?: NonNullable<Json>
          numero?: string
          numero_ajustement?: string | null
          organization_id?: string
          responsable?: string
          statut?: string
          titre?: string
          zone?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_sessions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_lines: {
        Row: {
          created_at: string
          designation: string
          id: string
          invoice_id: string
          lot: string | null
          organization_id: string
          prix_unitaire: number
          quantite: number
          reference: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          designation: string
          id?: string
          invoice_id: string
          lot?: string | null
          organization_id: string
          prix_unitaire?: number
          quantite: number
          reference: string
        }
        Update: {
          created_at?: string
          designation?: string
          id?: string
          invoice_id?: string
          lot?: string | null
          organization_id?: string
          prix_unitaire?: number
          quantite?: number
          reference?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_lines_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_lines_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          client_name: string
          created_at: string
          created_by: string | null
          customer_id: string | null
          customer_snapshot: Json | null
          date_echeance: string
          date_emission: string
          id: string
          mode_paiement: string | null
          montant_ht: number
          montant_paye: number
          montant_ttc: number
          numero: string
          organization_id: string
          payment_terms: string
          seller_snapshot: Json | null
          statut: string
          tax_exempt: boolean
          telephone: string
          tva: number
          updated_at: string
          vat_rate: number
          ville: string
        }
        ComputedFields: never
        Insert: {
          client_name: string
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          customer_snapshot?: Json | null
          date_echeance?: string
          date_emission?: string
          id?: string
          mode_paiement?: string | null
          montant_ht?: number
          montant_paye?: number
          montant_ttc?: number
          numero: string
          organization_id: string
          payment_terms?: string
          seller_snapshot?: Json | null
          statut?: string
          tax_exempt?: boolean
          telephone?: string
          tva?: number
          updated_at?: string
          vat_rate?: number
          ville: string
        }
        Update: {
          client_name?: string
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          customer_snapshot?: Json | null
          date_echeance?: string
          date_emission?: string
          id?: string
          mode_paiement?: string | null
          montant_ht?: number
          montant_paye?: number
          montant_ttc?: number
          numero?: string
          organization_id?: string
          payment_terms?: string
          seller_snapshot?: Json | null
          statut?: string
          tax_exempt?: boolean
          telephone?: string
          tva?: number
          updated_at?: string
          vat_rate?: number
          ville?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          created_at: string
          id: string
          organization_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          organization_id: string
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          organization_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          address: string
          allow_negative_stock: boolean
          city_country: string
          created_at: string
          currency: string
          default_alert_threshold: number
          default_tax_exempt: boolean
          email: string
          id: string
          logo_url: string
          name: string
          ninea: string
          notif_lot_expiry: boolean
          notif_low_stock: boolean
          notif_overdue_invoices: boolean
          notif_pending_qc: boolean
          notif_whatsapp_sync: boolean
          payment_details: string
          payment_methods: string
          payment_terms: string
          phone: string
          rccm: string
          tax_id: string
          tax_info: string
          tax_regime: string
          trade_name: string
          updated_at: string
          vat_rate: number
          website: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          allow_negative_stock?: boolean
          city_country?: string
          created_at?: string
          currency?: string
          default_alert_threshold?: number
          default_tax_exempt?: boolean
          email?: string
          id?: string
          logo_url?: string
          name?: string
          ninea?: string
          notif_lot_expiry?: boolean
          notif_low_stock?: boolean
          notif_overdue_invoices?: boolean
          notif_pending_qc?: boolean
          notif_whatsapp_sync?: boolean
          payment_details?: string
          payment_methods?: string
          payment_terms?: string
          phone?: string
          rccm?: string
          tax_id?: string
          tax_info?: string
          tax_regime?: string
          trade_name?: string
          updated_at?: string
          vat_rate?: number
          website?: string
        }
        Update: {
          address?: string
          allow_negative_stock?: boolean
          city_country?: string
          created_at?: string
          currency?: string
          default_alert_threshold?: number
          default_tax_exempt?: boolean
          email?: string
          id?: string
          logo_url?: string
          name?: string
          ninea?: string
          notif_lot_expiry?: boolean
          notif_low_stock?: boolean
          notif_overdue_invoices?: boolean
          notif_pending_qc?: boolean
          notif_whatsapp_sync?: boolean
          payment_details?: string
          payment_methods?: string
          payment_terms?: string
          phone?: string
          rccm?: string
          tax_id?: string
          tax_info?: string
          tax_regime?: string
          trade_name?: string
          updated_at?: string
          vat_rate?: number
          website?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          client: string
          created_at: string
          date_paiement: string
          facture_numero: string
          id: string
          invoice_id: string | null
          mode: string
          montant_fcfa: number
          numero: string
          organization_id: string
          reference_externe: string | null
          statut: string
          ville: string
        }
        ComputedFields: never
        Insert: {
          client: string
          created_at?: string
          date_paiement?: string
          facture_numero: string
          id?: string
          invoice_id?: string | null
          mode: string
          montant_fcfa: number
          numero: string
          organization_id: string
          reference_externe?: string | null
          statut?: string
          ville: string
        }
        Update: {
          client?: string
          created_at?: string
          date_paiement?: string
          facture_numero?: string
          id?: string
          invoice_id?: string | null
          mode?: string
          montant_fcfa?: number
          numero?: string
          organization_id?: string
          reference_externe?: string | null
          statut?: string
          ville?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          categorie: string
          created_at: string
          date_mise_a_jour: string
          description: string
          designation: string
          emplacement: string
          entrepot: string
          fournisseur: string
          id: string
          numero_lot: string | null
          organization_id: string
          prix_achat_fcfa: number
          prix_unitaire_fcfa: number
          prix_vente_fcfa: number
          quantite_disponible: number
          reference: string
          seuil_alerte: number
          unite: string
        }
        ComputedFields: never
        Insert: {
          categorie?: string
          created_at?: string
          date_mise_a_jour?: string
          description?: string
          designation: string
          emplacement?: string
          entrepot?: string
          fournisseur?: string
          id?: string
          numero_lot?: string | null
          organization_id: string
          prix_achat_fcfa?: number
          prix_unitaire_fcfa?: number
          prix_vente_fcfa?: number
          quantite_disponible?: number
          reference: string
          seuil_alerte?: number
          unite?: string
        }
        Update: {
          categorie?: string
          created_at?: string
          date_mise_a_jour?: string
          description?: string
          designation?: string
          emplacement?: string
          entrepot?: string
          fournisseur?: string
          id?: string
          numero_lot?: string | null
          organization_id?: string
          prix_achat_fcfa?: number
          prix_unitaire_fcfa?: number
          prix_vente_fcfa?: number
          quantite_disponible?: number
          reference?: string
          seuil_alerte?: number
          unite?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          default_org_id: string | null
          email: string
          first_name: string
          full_name: string
          id: string
          initials: string
          last_login_at: string
          last_name: string
          phone: string
          role: string
          updated_at: string
          warehouse: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_org_id?: string | null
          email: string
          first_name?: string
          full_name?: string
          id: string
          initials?: string
          last_login_at?: string
          last_name?: string
          phone?: string
          role?: string
          updated_at?: string
          warehouse?: string
        }
        Update: {
          created_at?: string
          default_org_id?: string | null
          email?: string
          first_name?: string
          full_name?: string
          id?: string
          initials?: string
          last_login_at?: string
          last_name?: string
          phone?: string
          role?: string
          updated_at?: string
          warehouse?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_default_org_id_fkey"
            columns: ["default_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          created_at: string
          date_commande: string
          date_livraison_prevue: string
          entrepot_destination: string
          fournisseur: string
          id: string
          lignes: NonNullable<Json>
          montant_total_fcfa: number
          numero: string
          organization_id: string
          statut: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_commande?: string
          date_livraison_prevue?: string
          entrepot_destination: string
          fournisseur: string
          id?: string
          lignes?: NonNullable<Json>
          montant_total_fcfa?: number
          numero: string
          organization_id: string
          statut?: string
        }
        Update: {
          created_at?: string
          date_commande?: string
          date_livraison_prevue?: string
          entrepot_destination?: string
          fournisseur?: string
          id?: string
          lignes?: NonNullable<Json>
          montant_total_fcfa?: number
          numero?: string
          organization_id?: string
          statut?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      returns: {
        Row: {
          article_designation: string
          article_reference: string
          client: string
          commande_numero: string
          created_at: string
          date_retour: string
          entrepot: string
          etat_produit: string
          id: string
          livraison_numero: string
          motif: string
          numero: string
          organization_id: string
          quantite: number
          statut: string
          unite: string
          valeur_fcfa: number
        }
        ComputedFields: never
        Insert: {
          article_designation: string
          article_reference: string
          client: string
          commande_numero?: string
          created_at?: string
          date_retour?: string
          entrepot?: string
          etat_produit?: string
          id?: string
          livraison_numero: string
          motif: string
          numero: string
          organization_id: string
          quantite?: number
          statut?: string
          unite?: string
          valeur_fcfa?: number
        }
        Update: {
          article_designation?: string
          article_reference?: string
          client?: string
          commande_numero?: string
          created_at?: string
          date_retour?: string
          entrepot?: string
          etat_produit?: string
          id?: string
          livraison_numero?: string
          motif?: string
          numero?: string
          organization_id?: string
          quantite?: number
          statut?: string
          unite?: string
          valeur_fcfa?: number
        }
        Relationships: [
          {
            foreignKeyName: "returns_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_order_lines: {
        Row: {
          article_reference: string
          designation: string
          id: string
          organization_id: string
          prix_unitaire_fcfa: number
          quantite: number
          sales_order_id: string
          unite: string
        }
        ComputedFields: never
        Insert: {
          article_reference: string
          designation: string
          id?: string
          organization_id: string
          prix_unitaire_fcfa?: number
          quantite: number
          sales_order_id: string
          unite?: string
        }
        Update: {
          article_reference?: string
          designation?: string
          id?: string
          organization_id?: string
          prix_unitaire_fcfa?: number
          quantite?: number
          sales_order_id?: string
          unite?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_order_lines_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_order_lines_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_orders: {
        Row: {
          client: string
          created_at: string
          customer_id: string | null
          date_commande: string
          date_livraison_souhaitee: string
          entrepot: string
          facture_numero: string | null
          id: string
          montant_ht: number
          montant_ttc: number
          numero: string
          organization_id: string
          statut: string
          stock_reserve: boolean
          telephone: string
          tva: number
          ville: string
        }
        ComputedFields: never
        Insert: {
          client: string
          created_at?: string
          customer_id?: string | null
          date_commande?: string
          date_livraison_souhaitee?: string
          entrepot?: string
          facture_numero?: string | null
          id?: string
          montant_ht?: number
          montant_ttc?: number
          numero: string
          organization_id: string
          statut?: string
          stock_reserve?: boolean
          telephone?: string
          tva?: number
          ville: string
        }
        Update: {
          client?: string
          created_at?: string
          customer_id?: string | null
          date_commande?: string
          date_livraison_souhaitee?: string
          entrepot?: string
          facture_numero?: string | null
          id?: string
          montant_ht?: number
          montant_ttc?: number
          numero?: string
          organization_id?: string
          statut?: string
          stock_reserve?: boolean
          telephone?: string
          tva?: number
          ville?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_orders_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      sequences: {
        Row: {
          last_value: number
          organization_id: string
          prefix: string
          year: number
        }
        ComputedFields: never
        Insert: {
          last_value?: number
          organization_id: string
          prefix: string
          year: number
        }
        Update: {
          last_value?: number
          organization_id?: string
          prefix?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "sequences_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_lots: {
        Row: {
          article_designation: string
          article_reference: string
          created_at: string
          date_peremption: string | null
          date_reception: string
          entrepot: string
          id: string
          numero_lot: string
          organization_id: string
          product_id: string | null
          quantite_initiale: number
          quantite_restante: number
          statut: string
          unite: string
          zone: string
        }
        ComputedFields: never
        Insert: {
          article_designation: string
          article_reference: string
          created_at?: string
          date_peremption?: string | null
          date_reception?: string
          entrepot: string
          id?: string
          numero_lot: string
          organization_id: string
          product_id?: string | null
          quantite_initiale?: number
          quantite_restante?: number
          statut?: string
          unite?: string
          zone?: string
        }
        Update: {
          article_designation?: string
          article_reference?: string
          created_at?: string
          date_peremption?: string | null
          date_reception?: string
          entrepot?: string
          id?: string
          numero_lot?: string
          organization_id?: string
          product_id?: string | null
          quantite_initiale?: number
          quantite_restante?: number
          statut?: string
          unite?: string
          zone?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_lots_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_lots_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          article_designation: string
          article_reference: string
          cout_unitaire_fcfa: number
          created_at: string
          date_mouvement: string
          document_lie: string | null
          entrepot_destination: string | null
          entrepot_source: string
          id: string
          motif: string
          numero: string
          numero_lot: string | null
          operateur: string
          organization_id: string
          product_id: string | null
          quantite_delta: number
          stock_apres: number
          time_mouvement: string
          type: string
          unite: string
          valeur_fcfa: number
          zone: string
        }
        ComputedFields: never
        Insert: {
          article_designation: string
          article_reference: string
          cout_unitaire_fcfa?: number
          created_at?: string
          date_mouvement?: string
          document_lie?: string | null
          entrepot_destination?: string | null
          entrepot_source: string
          id?: string
          motif?: string
          numero: string
          numero_lot?: string | null
          operateur?: string
          organization_id: string
          product_id?: string | null
          quantite_delta: number
          stock_apres: number
          time_mouvement?: string
          type: string
          unite?: string
          valeur_fcfa?: number
          zone?: string
        }
        Update: {
          article_designation?: string
          article_reference?: string
          cout_unitaire_fcfa?: number
          created_at?: string
          date_mouvement?: string
          document_lie?: string | null
          entrepot_destination?: string | null
          entrepot_source?: string
          id?: string
          motif?: string
          numero?: string
          numero_lot?: string | null
          operateur?: string
          organization_id?: string
          product_id?: string | null
          quantite_delta?: number
          stock_apres?: number
          time_mouvement?: string
          type?: string
          unite?: string
          valeur_fcfa?: number
          zone?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          categorie_principale: string
          code: string
          commandes_total: number
          created_at: string
          delai_moyen_jours: number
          email: string
          id: string
          nom: string
          organization_id: string
          pays: string
          solde_du_fcfa: number
          statut: string
          telephone: string
          total_achats_fcfa: number
          ville: string
        }
        ComputedFields: never
        Insert: {
          categorie_principale: string
          code: string
          commandes_total?: number
          created_at?: string
          delai_moyen_jours?: number
          email?: string
          id?: string
          nom: string
          organization_id: string
          pays?: string
          solde_du_fcfa?: number
          statut?: string
          telephone: string
          total_achats_fcfa?: number
          ville: string
        }
        Update: {
          categorie_principale?: string
          code?: string
          commandes_total?: number
          created_at?: string
          delai_moyen_jours?: number
          email?: string
          id?: string
          nom?: string
          organization_id?: string
          pays?: string
          solde_du_fcfa?: number
          statut?: string
          telephone?: string
          total_achats_fcfa?: number
          ville?: string
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      warehouses: {
        Row: {
          adresse: string
          capacite_max: number
          code: string
          created_at: string
          id: string
          nom: string
          organization_id: string
          pays: string
          responsable: string
          statut: string
          stock_actuel: number
          telephone: string
          ville: string
          zones: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          adresse?: string
          capacite_max?: number
          code: string
          created_at?: string
          id?: string
          nom: string
          organization_id: string
          pays?: string
          responsable: string
          statut?: string
          stock_actuel?: number
          telephone?: string
          ville: string
          zones?: NonNullable<Json>
        }
        Update: {
          adresse?: string
          capacite_max?: number
          code?: string
          created_at?: string
          id?: string
          nom?: string
          organization_id?: string
          pays?: string
          responsable?: string
          statut?: string
          stock_actuel?: number
          telephone?: string
          ville?: string
          zones?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "warehouses_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      ensure_user_workspace: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      next_sequence_number: {
        Args: { p_org_id: string; p_prefix: string }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

