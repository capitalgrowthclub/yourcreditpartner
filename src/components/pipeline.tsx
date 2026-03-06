"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd";
import { Badge } from "@/components/ui/badge";
import { pipelineStages, statusConfig } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/toast";
import type { Client, ClientStatus } from "@/lib/supabase/types";
import { LayoutGrid, List, Phone, Clock, DollarSign } from "lucide-react";

interface PipelineProps {
  clients: Client[];
  basePath?: string;
  stages?: ClientStatus[];
  draggable?: boolean;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatPhone(digits: string) {
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return digits;
}

function daysInRepair(createdAt: string, completedAt: string | null): number {
  const start = new Date(createdAt);
  const end = completedAt ? new Date(completedAt) : new Date();
  return Math.max(0, Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
}

function ClientCard({
  client,
  basePath,
}: {
  client: Client;
  basePath: string;
}) {
  return (
    <Link href={`${basePath}/${client.id}`}>
      <div className="rounded-lg border border-border bg-card p-3 transition-all duration-150 hover:bg-card-hover hover:border-border-hover cursor-pointer">
        <p className="text-sm font-semibold text-foreground truncate">
          {client.first_name} {client.last_name}
        </p>
        <div className="mt-2 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Phone className="h-3 w-3 shrink-0" />
            <span>{formatPhone(client.phone)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <DollarSign className="h-3 w-3 shrink-0" />
            <span>{formatCurrency(client.amount_charged)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Clock className="h-3 w-3 shrink-0" />
            <span>
              {client.status === "completed"
                ? `Done in ${daysInRepair(client.created_at, client.completed_at)} days`
                : `${daysInRepair(client.created_at, client.completed_at)} days`}
            </span>
          </div>
          {client.credit_score_current && (
            <p className="text-xs text-muted">
              Score: {client.credit_score_current}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

function KanbanView({
  clients,
  basePath,
  stages,
}: {
  clients: Client[];
  basePath: string;
  stages: ClientStatus[];
}) {
  const grouped = stages.reduce(
    (acc, stage) => {
      acc[stage] = clients.filter((c) => c.status === stage);
      return acc;
    },
    {} as Record<ClientStatus, Client[]>
  );

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      {stages.map((stage) => {
        const config = statusConfig[stage];
        const stageClients = grouped[stage];
        return (
          <div
            key={stage}
            className="flex-shrink-0 w-64 sm:w-72"
          >
            <div className="flex items-center gap-2 mb-3 px-1">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: config.color }}
              />
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {config.label}
              </h3>
              <span className="text-xs text-muted ml-auto">
                {stageClients.length}
              </span>
            </div>
            <div className="space-y-3 min-h-[100px]">
              {stageClients.map((client) => (
                <ClientCard
                  key={client.id}
                  client={client}
                  basePath={basePath}
                />
              ))}
              {stageClients.length === 0 && (
                <div className="rounded-lg border border-dashed border-border p-4 text-center">
                  <p className="text-xs text-muted">No clients</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ListView({
  clients,
  basePath,
}: {
  clients: Client[];
  basePath: string;
}) {
  if (clients.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-dashed border-border py-16">
        <p className="text-sm text-muted">No clients yet</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-card">
            <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Name
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">
              Phone
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Status
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">
              Amount
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">
              Days
            </th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr
              key={client.id}
              className="border-b border-border last:border-0 transition-colors hover:bg-card-hover"
            >
              <td className="px-4 py-3">
                <Link
                  href={`${basePath}/${client.id}`}
                  className="font-medium text-foreground hover:text-accent transition-colors"
                >
                  {client.first_name} {client.last_name}
                </Link>
              </td>
              <td className="px-4 py-3 text-muted hidden sm:table-cell">
                {formatPhone(client.phone)}
              </td>
              <td className="px-4 py-3">
                <Badge status={client.status} />
              </td>
              <td className="px-4 py-3 text-muted hidden sm:table-cell">
                {formatCurrency(client.amount_charged)}
              </td>
              <td className="px-4 py-3 text-muted hidden md:table-cell">
                {client.status === "completed"
                  ? `Done in ${daysInRepair(client.created_at, client.completed_at)} days`
                  : `${daysInRepair(client.created_at, client.completed_at)} days`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DraggableKanbanView({
  clients,
  basePath,
  stages,
}: {
  clients: Client[];
  basePath: string;
  stages: ClientStatus[];
}) {
  const [clientsByStage, setClientsByStage] = useState(() =>
    stages.reduce(
      (acc, stage) => {
        acc[stage] = clients.filter((c) => c.status === stage);
        return acc;
      },
      {} as Record<ClientStatus, Client[]>
    )
  );

  const prevState = useRef<Record<ClientStatus, Client[]> | null>(null);

  async function handleDragEnd(result: DropResult) {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    )
      return;

    const sourceStage = source.droppableId as ClientStatus;
    const destStage = destination.droppableId as ClientStatus;

    // Save previous state for rollback
    prevState.current = { ...clientsByStage };
    Object.keys(prevState.current).forEach((key) => {
      prevState.current![key as ClientStatus] = [...prevState.current![key as ClientStatus]];
    });

    // Optimistic update
    setClientsByStage((prev) => {
      const updated = { ...prev };
      const sourceList = [...(updated[sourceStage] || [])];
      const [moved] = sourceList.splice(source.index, 1);
      updated[sourceStage] = sourceList;

      const destList = [...(updated[destStage] || [])];
      const updatedClient = { ...moved, status: destStage };
      destList.splice(destination.index, 0, updatedClient);
      updated[destStage] = destList;

      return updated;
    });

    // Persist to Supabase
    if (sourceStage !== destStage) {
      try {
        const supabase = createClient();
        const { error } = await supabase
          .from("clients")
          .update({ status: destStage })
          .eq("id", draggableId);

        if (error) throw error;
        toast(`Status updated to ${statusConfig[destStage].label}`);
      } catch {
        // Rollback
        if (prevState.current) {
          setClientsByStage(prevState.current);
        }
        toast("Failed to update status", "error");
      }
    }
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        {stages.map((stage) => {
          const config = statusConfig[stage];
          const stageClients = clientsByStage[stage] || [];
          return (
            <div key={stage} className="flex-shrink-0 w-64 sm:w-72">
              <div className="flex items-center gap-2 mb-3 px-1">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: config.color }}
                />
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {config.label}
                </h3>
                <span className="text-xs text-muted ml-auto">
                  {stageClients.length}
                </span>
              </div>
              <Droppable droppableId={stage}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`space-y-3 min-h-[100px] rounded-xl p-1 transition-colors duration-150 ${
                      snapshot.isDraggingOver ? "bg-accent/5" : ""
                    }`}
                  >
                    {stageClients.map((client, index) => (
                      <Draggable
                        key={client.id}
                        draggableId={client.id}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={
                              snapshot.isDragging
                                ? "opacity-90 shadow-lg rounded-lg"
                                : ""
                            }
                          >
                            <ClientCard
                              client={client}
                              basePath={basePath}
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    {stageClients.length === 0 && !snapshot.isDraggingOver && (
                      <div className="rounded-lg border border-dashed border-border p-4 text-center">
                        <p className="text-xs text-muted">No clients</p>
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}

export function Pipeline({ clients, basePath = "/dashboard/clients", stages = pipelineStages, draggable = false }: PipelineProps) {
  const [view, setView] = useState<"kanban" | "list">("kanban");

  return (
    <div>
      {/* View toggle */}
      <div className="flex items-center gap-1 mb-4 p-1 rounded-lg bg-card border border-border w-fit">
        <button
          onClick={() => setView("kanban")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
            view === "kanban"
              ? "bg-accent text-white"
              : "text-muted hover:text-foreground"
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          Board
        </button>
        <button
          onClick={() => setView("list")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
            view === "list"
              ? "bg-accent text-white"
              : "text-muted hover:text-foreground"
          }`}
        >
          <List className="h-3.5 w-3.5" />
          List
        </button>
      </div>

      {view === "kanban" ? (
        draggable ? (
          <DraggableKanbanView clients={clients} basePath={basePath} stages={stages} />
        ) : (
          <KanbanView clients={clients} basePath={basePath} stages={stages} />
        )
      ) : (
        <ListView clients={clients} basePath={basePath} />
      )}
    </div>
  );
}
