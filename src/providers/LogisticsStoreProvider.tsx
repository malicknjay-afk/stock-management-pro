"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthSession } from "@/providers/AuthSessionProvider";
import type {
  DeliveryProofType,
  DeliveryRecord,
  DeliveryRoute,
  DeliveryStatus,
  DriverAvailability,
  DriverRecord,
  DriverType,
  ReturnRecord,
  ReturnStatus,
  RouteStatus,
} from "@/types/logistics";

interface LogisticsStoreContextValue {
  deliveries: DeliveryRecord[];
  routes: DeliveryRoute[];
  drivers: DriverRecord[];
  returns: ReturnRecord[];
  createDelivery: (params: {
    commandeNumero: string;
    client: string;
    ville: string;
    adresse: string;
    telephone?: string;
    entrepot?: string;
    driverId: string;
    datePrevue: string;
    montantCOD_FCFA: number;
  }) => void;
  updateDeliveryStatus: (params: {
    deliveryId: string;
    status: DeliveryStatus;
    motifEchec?: string;
  }) => void;
  createRoute: (params: {
    zone: string;
    entrepot: string;
    driverId: string;
    arretsTotal: number;
    codAttenduFCFA: number;
  }) => void;
  updateRouteStatus: (routeId: string, status: RouteStatus) => void;
  createDriver: (params: {
    nom: string;
    telephone: string;
    type: DriverType;
    ville: string;
    vehicule: string;
  }) => void;
  reconcileDriverCash: (driverId: string) => void;
  createReturn: (params: {
    livraisonNumero: string;
    commandeNumero: string;
    client: string;
    articleReference: string;
    articleDesignation: string;
    quantite: number;
    unite: string;
    entrepot: string;
    motif: string;
    valeurFCFA: number;
  }) => void;
  updateReturnStatus: (returnId: string, status: ReturnStatus) => void;
}

const LogisticsStoreContext =
  createContext<LogisticsStoreContextValue | null>(null);

function formatSeq(prefix: string, seq: number): string {
  return `${prefix}-${new Date().getFullYear()}-${String(seq).padStart(4, "0")}`;
}

function extractTrailingNumber(value: string): number {
  const parts = value.split("-");
  const last = Number.parseInt(parts[parts.length - 1] ?? "", 10);
  return Number.isFinite(last) ? last : 0;
}

export function LogisticsStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = useMemo(() => createClient(), []);
  const { organizationId, recordAuditEvent } = useAuthSession();

  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
  const [routes, setRoutes] = useState<DeliveryRoute[]>([]);
  const [drivers, setDrivers] = useState<DriverRecord[]>([]);
  const [returns, setReturns] = useState<ReturnRecord[]>([]);

  const [livSeq, setLivSeq] = useState(1);
  const [trnSeq, setTrnSeq] = useState(1);
  const [drvSeq, setDrvSeq] = useState(1);
  const [retSeq, setRetSeq] = useState(1);

  useEffect(() => {
    if (!organizationId) {
      setDeliveries([]);
      setRoutes([]);
      setDrivers([]);
      setReturns([]);
      setLivSeq(1);
      setTrnSeq(1);
      setDrvSeq(1);
      setRetSeq(1);
      return;
    }

    let active = true;

    const loadLogistics = async () => {
      const [delRes, routeRes, drvRes, retRes] = await Promise.all([
        supabase
          .from("deliveries")
          .select("*")
          .eq("organization_id", organizationId)
          .order("created_at", { ascending: false }),
        supabase
          .from("delivery_routes")
          .select("*")
          .eq("organization_id", organizationId)
          .order("created_at", { ascending: false }),
        supabase
          .from("drivers")
          .select("*")
          .eq("organization_id", organizationId)
          .order("created_at", { ascending: false }),
        supabase
          .from("returns")
          .select("*")
          .eq("organization_id", organizationId)
          .order("created_at", { ascending: false }),
      ]);

      if (!active) return;

      if (delRes.data) {
        const mappedDeliveries: DeliveryRecord[] = delRes.data.map((row) => ({
          id: row.id,
          numero: row.numero,
          commandeNumero: row.commande_numero,
          tourneeNumero: row.tournee_code ?? undefined,
          client: row.client,
          ville: row.ville,
          adresse: row.adresse,
          telephone: row.telephone,
          entrepot: row.entrepot,
          livreurId: row.livreur_id || "",
          livreurNom: row.livreur_nom || "—",
          datePrevue: row.date_prevue,
          statut: row.statut as DeliveryStatus,
          montantCOD_FCFA: Number(row.montant_cod_fcfa) || 0,
          codCollecte: Boolean(row.cod_encaisse),
          preuve: (row.preuve_type as DeliveryProofType | null) ?? undefined,
          motifEchec: row.motif_echec ?? undefined,
        }));
        setDeliveries(mappedDeliveries);
        const maxLiv = mappedDeliveries.reduce(
          (max, d) => Math.max(max, extractTrailingNumber(d.numero)),
          0
        );
        setLivSeq(maxLiv + 1);
      }

      if (routeRes.data) {
        const mappedRoutes: DeliveryRoute[] = routeRes.data.map((row) => ({
          id: row.id,
          numero: row.code,
          zone: row.zone,
          entrepot: row.entrepot || "",
          livreurId: row.livreur_id || "",
          livreurNom: row.livreur_nom,
          vehicule: row.vehicule,
          dateTournee: row.date_tournee,
          arretsTotal: Number(row.arrets_total) || 0,
          arretsLivres: Number(row.arrets_livres) || 0,
          statut: row.statut as RouteStatus,
          codAttenduFCFA: Number(row.cod_a_reverser_fcfa) || 0,
        }));
        setRoutes(mappedRoutes);
        const maxTrn = mappedRoutes.reduce(
          (max, r) => Math.max(max, extractTrailingNumber(r.numero)),
          0
        );
        setTrnSeq(maxTrn + 1);
      }

      if (drvRes.data) {
        const mappedDrivers: DriverRecord[] = drvRes.data.map((row) => ({
          id: row.id,
          code: row.code,
          nom: row.nom,
          telephone: row.telephone,
          type: (row.driver_type === "transporteur"
            ? "transporteur"
            : "interne") as DriverType,
          vehicule: row.vehicule,
          ville: row.ville || row.zone_principale || "",
          statut: (row.statut || "disponible") as DriverAvailability,
          livraisonsJour: Number(row.livraisons_jour) || 0,
          tauxReussite: Number(row.taux_reussite) || 100,
          especesAReverserFCFA: Number(row.especes_a_reverser_fcfa) || 0,
        }));
        setDrivers(mappedDrivers);
        const maxDrv = mappedDrivers.reduce(
          (max, d) => Math.max(max, extractTrailingNumber(d.code)),
          0
        );
        setDrvSeq(maxDrv + 1);
      }

      if (retRes.data) {
        const mappedReturns: ReturnRecord[] = retRes.data.map((row) => ({
          id: row.id,
          numero: row.numero,
          livraisonNumero: row.livraison_numero,
          commandeNumero: row.commande_numero || "",
          client: row.client,
          articleReference: row.article_reference,
          articleDesignation: row.article_designation,
          quantite: Number(row.quantite) || 0,
          unite: row.unite || "unité",
          entrepot: row.entrepot || "",
          dateRetour: row.date_retour,
          motif: row.motif,
          statut: row.statut as ReturnStatus,
          valeurFCFA: Number(row.valeur_fcfa) || 0,
        }));
        setReturns(mappedReturns);
        const maxRet = mappedReturns.reduce(
          (max, r) => Math.max(max, extractTrailingNumber(r.numero)),
          0
        );
        setRetSeq(maxRet + 1);
      }
    };

    void loadLogistics();

    return () => {
      active = false;
    };
  }, [organizationId, supabase]);

  const createDelivery = useCallback(
    (params: {
      commandeNumero: string;
      client: string;
      ville: string;
      adresse: string;
      telephone?: string;
      entrepot?: string;
      driverId: string;
      datePrevue: string;
      montantCOD_FCFA: number;
    }) => {
      const driver =
        drivers.find((d) => d.id === params.driverId) ?? drivers[0];
      const nextNum = livSeq;
      setLivSeq((n) => n + 1);

      const id = crypto.randomUUID();
      const numero = formatSeq("LIV", nextNum);
      const montantCOD = Math.max(0, Math.round(params.montantCOD_FCFA));
      const entrepot = params.entrepot?.trim() || "";
      const telephone = params.telephone?.trim() || "";

      const newDelivery: DeliveryRecord = {
        id,
        numero,
        commandeNumero: params.commandeNumero.trim(),
        client: params.client.trim(),
        ville: params.ville.trim(),
        adresse: params.adresse.trim(),
        telephone,
        entrepot,
        livreurId: driver?.id ?? "",
        livreurNom: driver?.nom ?? "Non assigné",
        datePrevue: params.datePrevue,
        statut: "planifiee",
        montantCOD_FCFA: montantCOD,
        codCollecte: false,
      };
      setDeliveries((prev) => [newDelivery, ...prev]);

      if (organizationId) {
        void supabase
          .from("deliveries")
          .insert({
            id,
            organization_id: organizationId,
            numero,
            commande_numero: newDelivery.commandeNumero,
            client: newDelivery.client,
            ville: newDelivery.ville,
            adresse: newDelivery.adresse,
            telephone: newDelivery.telephone,
            entrepot: newDelivery.entrepot,
            livreur_id: newDelivery.livreurId,
            livreur_nom: newDelivery.livreurNom,
            date_prevue: newDelivery.datePrevue,
            statut: newDelivery.statut,
            montant_cod_fcfa: montantCOD,
            cod_encaisse: false,
          })
          .then(({ error }) => {
            if (error) {
              console.error("Failed to insert delivery:", error);
            }
          });
        recordAuditEvent(
          "Livraisons",
          `Planification livraison ${numero} (${newDelivery.client})`
        );
      }
    },
    [drivers, livSeq, organizationId, recordAuditEvent, supabase]
  );

  const updateDeliveryStatus = useCallback(
    (params: {
      deliveryId: string;
      status: DeliveryStatus;
      motifEchec?: string;
    }) => {
      const target = deliveries.find((d) => d.id === params.deliveryId);
      if (!target) return;

      const collectingCod =
        params.status === "livree" &&
        target.montantCOD_FCFA > 0 &&
        !target.codCollecte;

      const nextPreuve =
        params.status === "livree" ? target.preuve ?? "signature" : target.preuve;
      const nextMotif =
        params.status === "echec"
          ? params.motifEchec?.trim() || "Client absent"
          : target.motifEchec;

      setDeliveries((prev) =>
        prev.map((d) => {
          if (d.id !== params.deliveryId) return d;
          return {
            ...d,
            statut: params.status,
            codCollecte: collectingCod ? true : d.codCollecte,
            preuve: nextPreuve,
            motifEchec: nextMotif,
          };
        })
      );

      if (organizationId) {
        void supabase
          .from("deliveries")
          .update({
            statut: params.status,
            cod_encaisse: collectingCod ? true : target.codCollecte,
            preuve_type: nextPreuve ?? null,
            motif_echec: nextMotif ?? null,
          })
          .eq("id", params.deliveryId)
          .eq("organization_id", organizationId)
          .then(({ error }) => {
            if (error) {
              console.error("Failed to update delivery status:", error);
            }
          });
      }

      if (collectingCod && target.livreurId) {
        const driver = drivers.find((drv) => drv.id === target.livreurId);
        const nextDailyCount = (driver?.livraisonsJour ?? 0) + 1;
        const nextCash =
          (driver?.especesAReverserFCFA ?? 0) + target.montantCOD_FCFA;

        setDrivers((prev) =>
          prev.map((drv) =>
            drv.id === target.livreurId
              ? {
                  ...drv,
                  livraisonsJour: drv.livraisonsJour + 1,
                  especesAReverserFCFA:
                    drv.especesAReverserFCFA + target.montantCOD_FCFA,
                }
              : drv
          )
        );

        if (organizationId) {
          void supabase
            .from("drivers")
            .update({
              livraisons_jour: nextDailyCount,
              especes_a_reverser_fcfa: nextCash,
            })
            .eq("id", target.livreurId)
            .eq("organization_id", organizationId)
            .then(({ error }) => {
              if (error) {
                console.error("Failed to update driver COD balance:", error);
              }
            });
        }
      }
    },
    [deliveries, drivers, organizationId, supabase]
  );

  const createRoute = useCallback(
    (params: {
      zone: string;
      entrepot: string;
      driverId: string;
      arretsTotal: number;
      codAttenduFCFA: number;
    }) => {
      const driver =
        drivers.find((d) => d.id === params.driverId) ?? drivers[0];
      const nextNum = trnSeq;
      setTrnSeq((n) => n + 1);
      const today = new Date().toISOString().slice(0, 10);
      const id = crypto.randomUUID();
      const numero = formatSeq("TRN", nextNum);
      const arretsTotal = Math.max(1, Math.round(params.arretsTotal));
      const codAttenduFCFA = Math.max(0, Math.round(params.codAttenduFCFA));

      const route: DeliveryRoute = {
        id,
        numero,
        zone: params.zone.trim(),
        entrepot: params.entrepot,
        livreurId: driver?.id ?? "",
        livreurNom: driver?.nom ?? "Non assigné",
        vehicule: driver?.vehicule ?? "Véhicule utilitaire",
        dateTournee: today,
        arretsTotal,
        arretsLivres: 0,
        statut: "planifiee",
        codAttenduFCFA,
      };
      setRoutes((prev) => [route, ...prev]);

      if (organizationId) {
        void supabase
          .from("delivery_routes")
          .insert({
            id,
            organization_id: organizationId,
            code: numero,
            zone: route.zone,
            entrepot: route.entrepot,
            livreur_id: route.livreurId,
            livreur_nom: route.livreurNom,
            vehicule: route.vehicule,
            date_tournee: today,
            arrets_total: arretsTotal,
            arrets_livres: 0,
            statut: "planifiee",
            cod_a_reverser_fcfa: codAttenduFCFA,
            cod_reverse: false,
          })
          .then(({ error }) => {
            if (error) {
              console.error("Failed to insert delivery route:", error);
            }
          });
      }
    },
    [drivers, organizationId, supabase, trnSeq]
  );

  const updateRouteStatus = useCallback(
    (routeId: string, status: RouteStatus) => {
      const target = routes.find((r) => r.id === routeId);
      const nextStops =
        status === "terminee" && target
          ? target.arretsTotal
          : target?.arretsLivres ?? 0;

      setRoutes((prev) =>
        prev.map((r) => {
          if (r.id !== routeId) return r;
          return {
            ...r,
            statut: status,
            arretsLivres: status === "terminee" ? r.arretsTotal : r.arretsLivres,
          };
        })
      );

      if (organizationId) {
        void supabase
          .from("delivery_routes")
          .update({
            statut: status,
            arrets_livres: nextStops,
          })
          .eq("id", routeId)
          .eq("organization_id", organizationId)
          .then(({ error }) => {
            if (error) {
              console.error("Failed to update route status:", error);
            }
          });
      }
    },
    [organizationId, routes, supabase]
  );

  const createDriver = useCallback(
    (params: {
      nom: string;
      telephone: string;
      type: DriverType;
      ville: string;
      vehicule: string;
    }) => {
      const nextNum = drvSeq;
      setDrvSeq((n) => n + 1);
      const prefix = params.type === "interne" ? "DRV" : "TRP";
      const availability: DriverAvailability = "disponible";
      const id = crypto.randomUUID();
      const code = `${prefix}-${String(nextNum).padStart(3, "0")}`;

      const driver: DriverRecord = {
        id,
        code,
        nom: params.nom.trim(),
        telephone: params.telephone.trim(),
        type: params.type,
        ville: params.ville.trim(),
        vehicule: params.vehicule.trim() || "Véhicule utilitaire",
        statut: availability,
        livraisonsJour: 0,
        tauxReussite: 100,
        especesAReverserFCFA: 0,
      };
      setDrivers((prev) => [driver, ...prev]);

      if (organizationId) {
        void supabase
          .from("drivers")
          .insert({
            id,
            organization_id: organizationId,
            code,
            nom: driver.nom,
            telephone: driver.telephone,
            driver_type: driver.type,
            ville: driver.ville,
            zone_principale: driver.ville || "Centre",
            vehicule: driver.vehicule,
            statut: availability,
            livraisons_jour: 0,
            taux_reussite: 100,
            especes_a_reverser_fcfa: 0,
          })
          .then(({ error }) => {
            if (error) {
              console.error("Failed to insert driver:", error);
            }
          });
      }
    },
    [drvSeq, organizationId, supabase]
  );

  const reconcileDriverCash = useCallback(
    (driverId: string) => {
      setDrivers((prev) =>
        prev.map((d) =>
          d.id === driverId ? { ...d, especesAReverserFCFA: 0 } : d
        )
      );

      if (organizationId) {
        void supabase
          .from("drivers")
          .update({ especes_a_reverser_fcfa: 0 })
          .eq("id", driverId)
          .eq("organization_id", organizationId)
          .then(({ error }) => {
            if (error) {
              console.error("Failed to reconcile driver cash:", error);
            }
          });
      }
    },
    [organizationId, supabase]
  );

  const createReturn = useCallback(
    (params: {
      livraisonNumero: string;
      commandeNumero: string;
      client: string;
      articleReference: string;
      articleDesignation: string;
      quantite: number;
      unite: string;
      entrepot: string;
      motif: string;
      valeurFCFA: number;
    }) => {
      const nextNum = retSeq;
      setRetSeq((n) => n + 1);
      const today = new Date().toISOString().slice(0, 10);
      const id = crypto.randomUUID();
      const numero = formatSeq("RET", nextNum);
      const quantite = Math.max(1, Math.round(params.quantite));
      const valeurFCFA = Math.max(0, Math.round(params.valeurFCFA));

      const ret: ReturnRecord = {
        id,
        numero,
        livraisonNumero: params.livraisonNumero,
        commandeNumero: params.commandeNumero,
        client: params.client,
        articleReference: params.articleReference,
        articleDesignation: params.articleDesignation,
        quantite,
        unite: params.unite,
        entrepot: params.entrepot,
        dateRetour: today,
        motif: params.motif.trim(),
        statut: "en_attente",
        valeurFCFA,
      };
      setReturns((prev) => [ret, ...prev]);

      if (organizationId) {
        void supabase
          .from("returns")
          .insert({
            id,
            organization_id: organizationId,
            numero,
            livraison_numero: ret.livraisonNumero,
            commande_numero: ret.commandeNumero,
            client: ret.client,
            article_reference: ret.articleReference,
            article_designation: ret.articleDesignation,
            quantite,
            unite: ret.unite,
            entrepot: ret.entrepot,
            date_retour: today,
            motif: ret.motif,
            statut: "en_attente",
            valeur_fcfa: valeurFCFA,
          })
          .then(({ error }) => {
            if (error) {
              console.error("Failed to insert return:", error);
            }
          });
      }
    },
    [organizationId, retSeq, supabase]
  );

  const updateReturnStatus = useCallback(
    (returnId: string, status: ReturnStatus) => {
      setReturns((prev) =>
        prev.map((r) => (r.id === returnId ? { ...r, statut: status } : r))
      );

      if (organizationId) {
        void supabase
          .from("returns")
          .update({ statut: status })
          .eq("id", returnId)
          .eq("organization_id", organizationId)
          .then(({ error }) => {
            if (error) {
              console.error("Failed to update return status:", error);
            }
          });
      }
    },
    [organizationId, supabase]
  );

  const value = useMemo<LogisticsStoreContextValue>(
    () => ({
      deliveries,
      routes,
      drivers,
      returns,
      createDelivery,
      updateDeliveryStatus,
      createRoute,
      updateRouteStatus,
      createDriver,
      reconcileDriverCash,
      createReturn,
      updateReturnStatus,
    }),
    [
      deliveries,
      routes,
      drivers,
      returns,
      createDelivery,
      updateDeliveryStatus,
      createRoute,
      updateRouteStatus,
      createDriver,
      reconcileDriverCash,
      createReturn,
      updateReturnStatus,
    ]
  );

  return (
    <LogisticsStoreContext.Provider value={value}>
      {children}
    </LogisticsStoreContext.Provider>
  );
}

export function useLogisticsStore(): LogisticsStoreContextValue {
  const ctx = useContext(LogisticsStoreContext);
  if (!ctx) {
    throw new Error(
      "useLogisticsStore must be used within LogisticsStoreProvider"
    );
  }
  return ctx;
}
