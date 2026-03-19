import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, Trash2, X, Target, Shield, Users, Handshake, Pencil, Brain, Sparkles, Frame, Network, Eye, ClipboardList, ChevronDown, ChevronUp, Star, RefreshCw } from "lucide-react";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip";
import { useAppStore } from "@/lib/store";
import { getDominantType, getTypeColor, getTypeBgColor } from "@/lib/scoring";
import { getStakeholderRecommendations, generateStrategyNotesInsights } from "@/lib/analysis";
import { generateRichInfluenceAnalysis } from "@/lib/influence-analysis";
import type { RichInfluenceAnalysis, NotesInsight } from "@/lib/influence-analysis";
import type { StakeholderNode } from "@shared/schema";

const QUADRANTS = [
  { key: "careful", label: "Careful Coordination", desc: "High Influence, Low Alignment", qx: -1, qy: -1, icon: Shield, color: "#f59e0b" },
  { key: "champion", label: "Champion", desc: "High Influence, High Alignment", qx: 1, qy: -1, icon: Target, color: "#22c55e" },
  { key: "cordial", label: "Cordial Inclusion", desc: "Low Influence, Low Alignment", qx: -1, qy: 1, icon: Users, color: "#8b5cf6" },
  { key: "emerging", label: "Emerging Allies", desc: "Low Influence, High Alignment", qx: 1, qy: 1, icon: Handshake, color: "#3b82f6" },
] as const;

function getQuadrantForNode(influence: number, alignment: number) {
  if (influence === 2 && alignment === 2) return "champion";
  if (influence === 2 && alignment === 1) return "careful";
  if (influence === 1 && alignment === 2) return "emerging";
  return "cordial";
}

function getQuadrantMeta(key: string) {
  return QUADRANTS.find((q) => q.key === key) || QUADRANTS[0];
}

function normalizeNode(node: StakeholderNode): StakeholderNode {
  const rawAlignment = node.alignment ?? (node as any).interest ?? 1;
  const rawInfluence = node.influence ?? 1;
  return {
    ...node,
    alignment: rawAlignment >= 3 ? 2 : Math.max(1, rawAlignment),
    engagement: Math.max(1, Math.min(3, node.engagement ?? 1)),
    influence: rawInfluence >= 3 ? 2 : Math.max(1, rawInfluence),
  };
}

function nodeToPosition(node: StakeholderNode, w: number, h: number) {
  const n = normalizeNode(node);
  const halfW = w / 2;
  const halfH = h / 2;
  const pad = 30;

  const ringBands: [number, number][] = [
    [0.76, 0.95],
    [0.52, 0.74],
    [0.28, 0.50],
  ];
  const eng = Math.min((n.engagement || 1) - 1, 2);
  const [bandInner, bandOuter] = ringBands[eng];

  const hash = node.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const bandT = 0.3 + ((hash % 41) / 41) * 0.4;
  const r = bandInner + (bandOuter - bandInner) * bandT;

  const quadAngleCenter =
    n.influence === 2 && n.alignment === 2 ? -Math.PI / 4 :
    n.influence === 2 && n.alignment === 1 ? -3 * Math.PI / 4 :
    n.influence === 1 && n.alignment === 2 ? Math.PI / 4 :
                                              3 * Math.PI / 4;

  const angleJitter = ((hash % 61) / 61 - 0.5) * (Math.PI / 3);
  const angle = quadAngleCenter + angleJitter;

  const x = halfW + Math.cos(angle) * halfW * r;
  const y = halfH + Math.sin(angle) * halfH * r;

  return {
    x: Math.max(pad, Math.min(w - pad, x)),
    y: Math.max(pad, Math.min(h - pad, y)),
  };
}

const TOOLTIP_DEFINITIONS: Record<string, string> = {
  "System 1 (Intuitive)": "Fast, automatic thinking driven by instinct and emotion. Relies on heuristics and gut feelings.",
  "System 2 (Analytical)": "Slow, deliberate thinking requiring conscious effort. Relies on logic, data, and careful reasoning.",
  "Achievement": "Driven by exceeding standards, accomplishing goals, and demonstrating competence.",
  "Affiliation": "Driven by building relationships, belonging to groups, and maintaining harmony.",
  "Power": "Driven by influencing others, gaining authority, and making an impact.",
  "Loss Framing": "Emphasizes what could be lost or missed. Triggers urgency and risk aversion.",
  "Gain Framing": "Emphasizes benefits and positive outcomes. Appeals to aspiration and opportunity.",
  "Reciprocity": "People feel obliged to return favors. Offer value first to create a sense of obligation.",
  "Commitment": "Once someone commits to something, they're more likely to follow through to stay consistent.",
  "Social Proof": "People look to others' actions to determine their own. Show that peers support your position.",
  "Authority": "People defer to credible experts. Establish expertise and leverage trusted endorsements.",
  "Liking": "People are more easily influenced by those they like. Build rapport and find common ground.",
  "Scarcity": "Opportunities seem more valuable when limited. Highlight exclusivity, deadlines, or unique access.",
};

function BoldColonText({ text, className = "" }: { text: string; className?: string }) {
  const colonIdx = text.indexOf(":");
  if (colonIdx > 0 && colonIdx < 60) {
    return (
      <p className={`text-sm text-muted-foreground leading-relaxed ${className}`}>
        <strong className="text-foreground">{text.slice(0, colonIdx + 1)}</strong>{text.slice(colonIdx + 1)}
      </p>
    );
  }
  return <p className={`text-sm text-muted-foreground leading-relaxed ${className}`}>{text}</p>;
}

function DetailAccordion({ tips, sectionKey }: { tips: string[]; sectionKey: string }) {
  if (tips.length === 0) return null;
  return (
    <Accordion type="single" collapsible className="mt-2">
      <AccordionItem value={sectionKey} className="border-b-0 border rounded-lg px-3 bg-muted/20">
        <AccordionTrigger className="py-2 text-xs text-muted-foreground hover:no-underline" data-testid={`accordion-${sectionKey}`}>
          Personalized Recommendations ({tips.length})
        </AccordionTrigger>
        <AccordionContent className="pb-2 pt-0">
          <div className="space-y-2">
            {tips.map((tip, i) => (
              <BoldColonText key={i} text={tip} className="text-xs" />
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function BarTooltip({ tooltip, children }: { tooltip: React.ReactNode; children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent side="top" className="max-w-[250px] text-sm leading-snug">
          {tooltip}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function GaugeBar({ value, leftLabel, rightLabel, color = "hsl(var(--primary))", showTooltips = false }: { value: number; leftLabel: string; rightLabel: string; color?: string; showTooltips?: boolean }) {
  const leftDef = TOOLTIP_DEFINITIONS[leftLabel];
  const rightDef = TOOLTIP_DEFINITIONS[rightLabel];
  const hasTooltips = showTooltips && leftDef && rightDef;

  const tooltipContent = hasTooltips ? (
    <div className="space-y-1.5">
      <p><strong>{leftLabel}:</strong> {leftDef}</p>
      <p><strong>{rightLabel}:</strong> {rightDef}</p>
    </div>
  ) : null;

  const bar = (
    <div className={`h-2 rounded-full bg-muted overflow-hidden${showTooltips ? " cursor-pointer" : ""}`} data-testid={showTooltips ? `bar-${leftLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : undefined}>
      <div className="h-full rounded-full transition-all" style={{ width: `${value}%`, backgroundColor: color }} />
    </div>
  );

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
      {tooltipContent ? <BarTooltip tooltip={tooltipContent}>{bar}</BarTooltip> : bar}
    </div>
  );
}

function StepperTimeline({ phases, touchpoint }: { phases: { title: string; description: string }[]; touchpoint: string }) {
  return (
    <div className="space-y-3">
      {phases.map((phase, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div className="w-6 h-6 rounded-full bg-primary/15 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
              {i + 1}
            </div>
            {i < phases.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
          </div>
          <div className="pb-3">
            <p className="text-sm font-semibold">{phase.title}</p>
            <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{phase.description}</p>
          </div>
        </div>
      ))}
      {touchpoint && (
        <div className="flex items-start gap-2 p-2 rounded-md bg-muted/40 text-sm text-muted-foreground">
          <ClipboardList className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
          <span>{touchpoint}</span>
        </div>
      )}
    </div>
  );
}

function EngagementStepper({ current }: { current: number }) {
  const steps = ["Aware", "Engaged", "Committed"];
  return (
    <div className="flex items-center gap-1">
      {steps.map((label, i) => {
        const active = i < current;
        const isCurrent = i === current - 1;
        return (
          <div key={label} className="flex items-center gap-1 flex-1">
            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium w-full justify-center transition-colors ${isCurrent ? "border border-dashed border-primary text-primary bg-transparent" : active ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
              {label}
            </div>
            {i < steps.length - 1 && <ChevronDown className="w-3 h-3 -rotate-90 text-muted-foreground flex-shrink-0" />}
          </div>
        );
      })}
    </div>
  );
}

export default function StakeholderMapPage() {
  const [, navigate] = useLocation();
  const colleagues = useAppStore((s) => s.colleagues);
  const userAssessment = useAppStore((s) => s.userAssessment);
  const stakeholderMaps = useAppStore((s) => s.stakeholderMaps);
  const addStakeholderMap = useAppStore((s) => s.addStakeholderMap);
  const updateStakeholderMap = useAppStore((s) => s.updateStakeholderMap);
  const removeStakeholderMap = useAppStore((s) => s.removeStakeholderMap);

  const [activeMapId, setActiveMapId] = useState<string | null>(
    stakeholderMaps.length > 0 ? stakeholderMaps[0].id : null
  );
  const [newMapName, setNewMapName] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [addNodeName, setAddNodeName] = useState("");
  const [addNodeColleague, setAddNodeColleague] = useState("");
  const [showAddNode, setShowAddNode] = useState(false);
  const [editingMapName, setEditingMapName] = useState(false);
  const [editMapNameValue, setEditMapNameValue] = useState("");
  const [analysisTab, setAnalysisTab] = useState<"strategy" | "influence">("strategy");
  const [favoriteSections, setFavoriteSections] = useState<Set<string>>(new Set());
  const [favoriteStakeholders, setFavoriteStakeholders] = useState<Set<string>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);
  const [mapSize, setMapSize] = useState(440);

  const toggleFavorite = useCallback((sectionKey: string) => {
    setFavoriteSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionKey)) next.delete(sectionKey);
      else next.add(sectionKey);
      return next;
    });
  }, []);

  const toggleFavoriteStakeholder = useCallback((nodeId: string) => {
    setFavoriteStakeholders((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  useEffect(() => {
    setAnalysisTab("strategy");
  }, [selectedNode]);

  const activeMap = stakeholderMaps.find((m) => m.id === activeMapId);

  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const s = Math.max(280, Math.min(rect.width - 16, 1280));
        setMapSize(s);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [activeMap]);

  const handleCreateMap = useCallback(() => {
    if (!newMapName.trim()) return;
    const map = addStakeholderMap(newMapName);
    setActiveMapId(map.id);
    setNewMapName("");
    setShowAddDialog(false);
  }, [newMapName, addStakeholderMap]);

  const handleAddNode = useCallback(() => {
    if (!activeMap || !addNodeName.trim()) return;
    const newNode: StakeholderNode = {
      id: crypto.randomUUID(),
      name: addNodeName,
      x: 0,
      y: 0,
      colleagueId: addNodeColleague && addNodeColleague !== "none" ? addNodeColleague : undefined,
      influence: 1,
      alignment: 1,
      engagement: 1,
      notes: "",
    };
    updateStakeholderMap(activeMap.id, {
      nodes: [...activeMap.nodes, newNode],
    });
    setAddNodeName("");
    setAddNodeColleague("");
    setShowAddNode(false);
  }, [activeMap, addNodeName, addNodeColleague, updateStakeholderMap]);

  const handleRemoveNode = useCallback(
    (nodeId: string) => {
      if (!activeMap) return;
      updateStakeholderMap(activeMap.id, {
        nodes: activeMap.nodes.filter((n) => n.id !== nodeId),
      });
      if (selectedNode === nodeId) setSelectedNode(null);
    },
    [activeMap, selectedNode, updateStakeholderMap]
  );

  const updateNode = useCallback(
    (nodeId: string, data: Partial<StakeholderNode>) => {
      if (!activeMap) return;
      updateStakeholderMap(activeMap.id, {
        nodes: activeMap.nodes.map((n) => (n.id === nodeId ? { ...n, ...data } : n)),
      });
    },
    [activeMap, updateStakeholderMap]
  );

  const selectedNodeRaw = activeMap?.nodes.find((n) => n.id === selectedNode);
  const selectedNodeData = selectedNodeRaw ? normalizeNode(selectedNodeRaw) : undefined;
  const selectedColleague = selectedNodeData?.colleagueId
    ? colleagues.find((c) => c.id === selectedNodeData.colleagueId)
    : null;

  const [analysisNotes, setAnalysisNotes] = useState<string>("");

  useEffect(() => {
    if (selectedNodeData) {
      setAnalysisNotes(selectedNodeData.notes || "");
    }
  }, [selectedNode]);

  const notesChanged = selectedNodeData ? (selectedNodeData.notes || "") !== analysisNotes : false;

  const handleUpdateAnalysis = useCallback(() => {
    if (selectedNodeData) {
      setAnalysisNotes(selectedNodeData.notes || "");
    }
  }, [selectedNodeData]);

  const recommendations = useMemo(() => {
    if (!selectedNodeData || !userAssessment) return null;
    return getStakeholderRecommendations(
      userAssessment.scores,
      selectedColleague?.scores || null,
      selectedNodeData.name,
      selectedNodeData.influence,
      selectedNodeData.alignment,
      selectedNodeData.engagement,
      analysisNotes,
    );
  }, [selectedNodeData, selectedColleague, userAssessment, analysisNotes]);

  const influenceAnalysis = useMemo(() => {
    if (!selectedNodeData || !userAssessment) return null;
    return generateRichInfluenceAnalysis(
      userAssessment.scores,
      selectedColleague?.scores || null,
      selectedNodeData.name,
      selectedNodeData.influence,
      selectedNodeData.alignment,
      selectedNodeData.engagement,
      analysisNotes,
    );
  }, [selectedNodeData, selectedColleague, userAssessment, analysisNotes]);

  const strategyNotesInsights = useMemo(() => {
    if (!selectedNodeData || !userAssessment || !analysisNotes || analysisNotes.trim().length === 0) return [];
    return generateStrategyNotesInsights(
      userAssessment.scores,
      selectedColleague?.scores || null,
      selectedNodeData.name,
      selectedNodeData.influence,
      selectedNodeData.alignment,
      selectedNodeData.engagement,
      analysisNotes,
    );
  }, [selectedNodeData, selectedColleague, userAssessment, analysisNotes]);

  const mapWidth = mapSize;
  const mapHeight = mapSize;
  const halfW = mapWidth / 2;
  const halfH = mapHeight / 2;
  const minDim = Math.min(mapWidth, mapHeight);
  const ringRadii = [0.95, 0.75, 0.51];
  const ringLabels = ["Aware", "Engaged", "Committed"];
  const nodeR = minDim < 400 ? 16 : 20;
  const smallText = minDim < 400;

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex flex-col px-6 py-4 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-4 mb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/results")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl font-bold mb-1">Stakeholder Map</h1>
            <p className="text-sm text-muted-foreground">
              Position stakeholders by influence and alignment across engagement levels
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button size="sm" data-testid="button-new-map">
                  <Plus className="w-4 h-4 mr-2" />
                  New Map
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Stakeholder Map</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <Label>Map Name</Label>
                    <Input
                      placeholder="e.g., Project Alpha Stakeholders"
                      value={newMapName}
                      onChange={(e) => setNewMapName(e.target.value)}
                      data-testid="input-map-name"
                    />
                  </div>
                  <Button className="w-full" onClick={handleCreateMap} disabled={!newMapName.trim()} data-testid="button-create-map">
                    Create Map
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {stakeholderMaps.length > 1 && (
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            {stakeholderMaps.map((map) => (
              <Button
                key={map.id}
                variant={activeMapId === map.id ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setActiveMapId(map.id);
                  setSelectedNode(null);
                }}
                data-testid={`button-map-${map.id}`}
              >
                {map.name}
              </Button>
            ))}
          </div>
        )}

        {!activeMap ? (
          <Card className="p-12 text-center flex-1 flex flex-col items-center justify-center">
            <h3 className="text-xl font-semibold mb-2">No Maps Yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Create a stakeholder map to visually position your key stakeholders
              by their level of influence and alignment.
            </p>
            <Button onClick={() => setShowAddDialog(true)} data-testid="button-first-map">
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Map
            </Button>
          </Card>
        ) : (
          <div className="flex-1 grid lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,4fr)] gap-4 min-h-0 items-start">
            {/* Column 1: Stakeholder List */}
            <div className="lg:sticky lg:top-20 space-y-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 py-3 flex-shrink-0">
                  {editingMapName ? (
                    <form
                      className="flex items-center gap-1 flex-1 min-w-0"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const trimmed = editMapNameValue.trim();
                        if (trimmed && activeMap) {
                          updateStakeholderMap(activeMap.id, { name: trimmed });
                        }
                        setEditingMapName(false);
                      }}
                    >
                      <Input
                        value={editMapNameValue}
                        onChange={(e) => setEditMapNameValue(e.target.value)}
                        className="h-8 text-base font-semibold"
                        autoFocus
                        onBlur={() => {
                          const trimmed = editMapNameValue.trim();
                          if (trimmed && activeMap) {
                            updateStakeholderMap(activeMap.id, { name: trimmed });
                          }
                          setEditingMapName(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") {
                            setEditingMapName(false);
                          }
                        }}
                        data-testid="input-edit-map-name"
                      />
                    </form>
                  ) : (
                    <button
                      className="flex items-center gap-2 min-w-0 group cursor-pointer"
                      onClick={() => {
                        setEditMapNameValue(activeMap.name);
                        setEditingMapName(true);
                      }}
                      data-testid="button-edit-map-name"
                    >
                      <CardTitle className="text-sm truncate">{activeMap.name}</CardTitle>
                      <Pencil className="w-3.5 h-3.5 text-muted-foreground invisible group-hover:visible flex-shrink-0" />
                    </button>
                  )}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Dialog open={showAddNode} onOpenChange={setShowAddNode}>
                      <DialogTrigger asChild>
                        <Button size="icon" variant="ghost" className="h-7 w-7" data-testid="button-add-stakeholder">
                          <Plus className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add Stakeholder</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-2">
                          <div className="space-y-2">
                            <Label>Name</Label>
                            <Input
                              placeholder="Stakeholder name"
                              value={addNodeName}
                              onChange={(e) => setAddNodeName(e.target.value)}
                              data-testid="input-stakeholder-name"
                            />
                          </div>
                          {colleagues.length > 0 && (
                            <div className="space-y-2">
                              <Label>Link to Colleague (optional)</Label>
                              <Select value={addNodeColleague} onValueChange={setAddNodeColleague}>
                                <SelectTrigger data-testid="select-colleague-link">
                                  <SelectValue placeholder="Select colleague" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="none">No link</SelectItem>
                                  {colleagues.map((c) => (
                                    <SelectItem key={c.id} value={c.id}>
                                      {c.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}
                          <Button className="w-full" onClick={handleAddNode} disabled={!addNodeName.trim()} data-testid="button-confirm-add-stakeholder">
                            Add to Map
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => {
                        removeStakeholderMap(activeMap.id);
                        setActiveMapId(stakeholderMaps.find((m) => m.id !== activeMap.id)?.id || null);
                      }}
                      data-testid="button-delete-map"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {activeMap.nodes.length > 0 ? (
                    <div className="space-y-1">
                      {[...activeMap.nodes]
                        .sort((a, b) => {
                          const aFav = favoriteStakeholders.has(a.id) ? 0 : 1;
                          const bFav = favoriteStakeholders.has(b.id) ? 0 : 1;
                          return aFav - bFav;
                        })
                        .map((rawNode) => {
                        const node = normalizeNode(rawNode);
                        const colleague = node.colleagueId
                          ? colleagues.find((c) => c.id === node.colleagueId)
                          : null;
                        const dominant = colleague ? getDominantType(colleague.scores) : null;
                        const qMeta = getQuadrantMeta(getQuadrantForNode(node.influence, node.alignment));
                        const color = dominant ? getTypeColor(dominant) : qMeta.color;
                        const bgColor = dominant ? getTypeBgColor(dominant) : `${qMeta.color}30`;
                        const isFav = favoriteStakeholders.has(node.id);

                        return (
                          <div key={node.id} className={`flex items-center gap-1 rounded-lg transition-colors ${selectedNode === node.id ? "bg-primary/10" : "hover-elevate"}`}>
                            <button
                              className="flex-1 flex items-center gap-2 p-2 text-left text-sm min-w-0"
                              onClick={() => setSelectedNode(node.id)}
                              data-testid={`button-select-stakeholder-${node.id}`}
                            >
                              <div
                                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                                style={{ backgroundColor: bgColor, color }}
                              >
                                {node.name.charAt(0).toUpperCase()}
                              </div>
                              <span className="truncate flex-1 text-sm">{node.name}</span>
                              <span className="text-xs text-muted-foreground flex-shrink-0" style={{ color: qMeta.color }}>
                                {qMeta.label.split(" ")[0]}
                              </span>
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleFavoriteStakeholder(node.id); }}
                              className={`p-1 rounded transition-colors flex-shrink-0 ${isFav ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                              data-testid={`fav-stakeholder-${node.id}`}
                            >
                              <Star className="w-3.5 h-3.5" fill={isFav ? "currentColor" : "none"} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground text-center py-4">
                      No stakeholders yet. Click + to add one.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Column 2: Map */}
            <div className="lg:sticky lg:top-20">
              <Card className="flex flex-col min-h-0 overflow-hidden">
                <CardContent className="p-2 min-h-0 flex items-center justify-center" ref={containerRef}>
                  <svg
                    width={mapWidth}
                    height={mapHeight}
                    viewBox={`0 0 ${mapWidth} ${mapHeight}`}
                    style={{ maxWidth: "100%", maxHeight: "100%" }}
                    data-testid="canvas-stakeholder-map"
                  >
                    <defs>
                      <clipPath id="mapClip">
                        <rect x="0" y="0" width={mapWidth} height={mapHeight} rx="8" />
                      </clipPath>
                    </defs>
                    <g clipPath="url(#mapClip)">
                      <rect x="0" y="0" width={mapWidth} height={mapHeight} fill="var(--chart-bg)" rx="8" />

                      <rect x={halfW} y="0" width={halfW} height={halfH} fill="var(--quad-champion)" />
                      <rect x="0" y="0" width={halfW} height={halfH} fill="var(--quad-careful)" />
                      <rect x="0" y={halfH} width={halfW} height={halfH} fill="var(--quad-cordial)" />
                      <rect x={halfW} y={halfH} width={halfW} height={halfH} fill="var(--quad-emerging)" />

                      {ringRadii.map((r, i) => (
                        <ellipse
                          key={i}
                          cx={halfW}
                          cy={halfH}
                          rx={halfW * r}
                          ry={halfH * r}
                          fill="none"
                          stroke="var(--chart-grid)"
                          strokeWidth={1}
                          strokeDasharray={i === 0 ? "none" : "4 4"}
                        />
                      ))}

                      {ringRadii.map((r, i) => {
                        const fs = smallText ? 9 : 11;
                        const yTop = halfH - halfH * r + 4;
                        const yBot = halfH + halfH * r - 4;
                        const xLabel = halfW - 6;
                        return (
                          <g key={`labels-${i}`}>
                            <text x={halfW + halfW * r - 4} y={halfH - 6} fill="var(--chart-text)" fontSize={fs} textAnchor="end">{ringLabels[i]}</text>
                            <text x={halfW - halfW * r + 4} y={halfH - 6} fill="var(--chart-text)" fontSize={fs} textAnchor="start">{ringLabels[i]}</text>
                            <text x={xLabel} y={yTop} fill="var(--chart-text)" fontSize={fs} textAnchor="end" transform={`rotate(-90, ${xLabel}, ${yTop})`}>{ringLabels[i]}</text>
                            <text x={xLabel} y={yBot} fill="var(--chart-text)" fontSize={fs} textAnchor="start" transform={`rotate(-90, ${xLabel}, ${yBot})`}>{ringLabels[i]}</text>
                          </g>
                        );
                      })}

                      <line x1={halfW} y1={0} x2={halfW} y2={mapHeight} stroke="var(--chart-stroke)" strokeWidth={1} />
                      <line x1={0} y1={halfH} x2={mapWidth} y2={halfH} stroke="var(--chart-stroke)" strokeWidth={1} />

                      <text x={mapWidth - 20} y={28} textAnchor="end" fill="var(--chart-text)" fontSize={smallText ? 12 : 14} fontWeight="600">Champion</text>
                      <text x={mapWidth - 20} y={42} textAnchor="end" fill="var(--chart-text-light)" fontSize={smallText ? 9 : 11}>(High influence, High alignment)</text>

                      <text x={20} y={28} textAnchor="start" fill="var(--chart-text)" fontSize={smallText ? 12 : 14} fontWeight="600">Careful Coordination</text>
                      <text x={20} y={42} textAnchor="start" fill="var(--chart-text-light)" fontSize={smallText ? 9 : 11}>(High influence, Low alignment)</text>

                      <text x={20} y={mapHeight - 32} textAnchor="start" fill="var(--chart-text)" fontSize={smallText ? 12 : 14} fontWeight="600">Cordial Inclusion</text>
                      <text x={20} y={mapHeight - 18} textAnchor="start" fill="var(--chart-text-light)" fontSize={smallText ? 9 : 11}>(Low influence, Low alignment)</text>

                      <text x={mapWidth - 20} y={mapHeight - 32} textAnchor="end" fill="var(--chart-text)" fontSize={smallText ? 12 : 14} fontWeight="600">Emerging Allies</text>
                      <text x={mapWidth - 20} y={mapHeight - 18} textAnchor="end" fill="var(--chart-text-light)" fontSize={smallText ? 9 : 11}>(Low influence, High alignment)</text>

                      <circle cx={halfW} cy={halfH} r={nodeR * 0.8} fill="var(--chart-accent)" opacity={0.8} />
                      <text x={halfW} y={halfH + 4} textAnchor="middle" fill="white" fontSize={12} fontWeight="bold">
                        {userAssessment?.name?.charAt(0).toUpperCase() || "Y"}
                      </text>

                      {activeMap.nodes.map((node) => {
                        const norm = normalizeNode(node);
                        const pos = nodeToPosition(norm, mapWidth, mapHeight);
                        const colleague = norm.colleagueId
                          ? colleagues.find((c) => c.id === norm.colleagueId)
                          : null;
                        const dominant = colleague ? getDominantType(colleague.scores) : null;
                        const color = dominant ? getTypeColor(dominant) : getQuadrantMeta(getQuadrantForNode(norm.influence, norm.alignment)).color;
                        const isSelected = selectedNode === norm.id;

                        return (
                          <g
                            key={norm.id}
                            onClick={(e) => { e.stopPropagation(); setSelectedNode(norm.id); }}
                            style={{ cursor: "pointer" }}
                            data-testid={`node-stakeholder-${norm.id}`}
                          >
                            {isSelected && (
                              <circle cx={pos.x} cy={pos.y} r={nodeR + 4} fill="none" stroke="var(--chart-accent-light)" strokeWidth={2} strokeDasharray="3 2" />
                            )}
                            <circle cx={pos.x} cy={pos.y} r={nodeR} fill={color} opacity={0.18} />
                            <circle cx={pos.x} cy={pos.y} r={nodeR} fill="none" stroke={color} strokeWidth={2} />
                            <text x={pos.x} y={pos.y + 5} textAnchor="middle" fill={color} fontSize={smallText ? 12 : 14} fontWeight="bold">
                              {norm.name.charAt(0).toUpperCase()}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  </svg>
                </CardContent>

                {selectedNodeData && (
                  <>
                    <div className="border-t mx-6" />
                    <CardContent className="space-y-4 pt-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                            style={{
                              backgroundColor: selectedColleague ? getTypeBgColor(getDominantType(selectedColleague.scores)) : `${getQuadrantMeta(getQuadrantForNode(selectedNodeData.influence, selectedNodeData.alignment)).color}30`,
                              color: selectedColleague ? getTypeColor(getDominantType(selectedColleague.scores)) : getQuadrantMeta(getQuadrantForNode(selectedNodeData.influence, selectedNodeData.alignment)).color,
                            }}
                          >
                            {selectedNodeData.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-semibold truncate">{selectedNodeData.name}</span>
                          {selectedColleague && (
                            <span className="text-xs text-muted-foreground">
                              {getDominantType(selectedColleague.scores)}
                            </span>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => setSelectedNode(null)}
                        >
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                          className="no-default-hover-elevate no-default-active-elevate"
                          style={{
                            backgroundColor: `${getQuadrantMeta(getQuadrantForNode(selectedNodeData.influence, selectedNodeData.alignment)).color}20`,
                            color: getQuadrantMeta(getQuadrantForNode(selectedNodeData.influence, selectedNodeData.alignment)).color,
                            borderColor: `${getQuadrantMeta(getQuadrantForNode(selectedNodeData.influence, selectedNodeData.alignment)).color}40`,
                          }}
                          data-testid="badge-quadrant"
                        >
                          {getQuadrantMeta(getQuadrantForNode(selectedNodeData.influence, selectedNodeData.alignment)).label}
                        </Badge>
                        <Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate" data-testid="badge-engagement">
                          {ringLabels[selectedNodeData.engagement - 1]} (Layer {selectedNodeData.engagement})
                        </Badge>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs">Influence</Label>
                          <Select
                            value={String(selectedNodeData.influence)}
                            onValueChange={(v) => updateNode(selectedNodeData.id, { influence: parseInt(v) })}
                          >
                            <SelectTrigger data-testid="select-influence">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">Low</SelectItem>
                              <SelectItem value="2">High</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1">
                          <Label className="text-xs">Alignment</Label>
                          <Select
                            value={String(selectedNodeData.alignment)}
                            onValueChange={(v) => updateNode(selectedNodeData.id, { alignment: parseInt(v) })}
                          >
                            <SelectTrigger data-testid="select-alignment">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">Low</SelectItem>
                              <SelectItem value="2">High</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1">
                          <Label className="text-xs">Engagement</Label>
                          <Select
                            value={String(selectedNodeData.engagement)}
                            onValueChange={(v) => updateNode(selectedNodeData.id, { engagement: parseInt(v) })}
                          >
                            <SelectTrigger data-testid="select-engagement">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">Aware</SelectItem>
                              <SelectItem value="2">Engaged</SelectItem>
                              <SelectItem value="3">Committed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Notes</Label>
                          {notesChanged && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 px-2 text-xs gap-1 text-primary hover:text-primary"
                              onClick={handleUpdateAnalysis}
                              data-testid="button-update-analysis"
                            >
                              <RefreshCw className="w-3 h-3" />
                              Update Analysis
                            </Button>
                          )}
                        </div>
                        <Textarea
                          value={selectedNodeData.notes || ""}
                          onChange={(e) => updateNode(selectedNodeData.id, { notes: e.target.value })}
                          placeholder="Add notes about this stakeholder (e.g., concerns, goals, upcoming meetings, budget considerations)..."
                          className="resize-none text-sm"
                          rows={3}
                          data-testid="textarea-notes"
                        />
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        {selectedColleague && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => navigate(`/colleagues/${selectedNodeData.colleagueId}`)}
                            data-testid="button-view-colleague-profile"
                          >
                            View Profile
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          onClick={() => handleRemoveNode(selectedNodeData.id)}
                          data-testid="button-remove-stakeholder"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Remove
                        </Button>
                      </div>
                    </CardContent>
                  </>
                )}
              </Card>
            </div>

            {/* Column 3: Analysis Details */}
            <div className="min-h-0 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] flex flex-col">
              {selectedNodeData ? (
                <>
                  {(recommendations || influenceAnalysis) && (
                    <Card className="flex flex-col min-h-0 flex-1 overflow-hidden">
                      <Tabs value={analysisTab} onValueChange={(v) => setAnalysisTab(v as "strategy" | "influence")} className="flex flex-col min-h-0 flex-1">
                        <CardHeader className="py-3 pb-3 pl-[160px] pr-[160px] border-b flex-shrink-0">
                          <TabsList className="w-full bg-transparent" data-testid="tabs-analysis">
                            <TabsTrigger value="strategy" className="flex-1 text-xs data-[state=active]:ring-1 data-[state=active]:ring-primary/40 data-[state=active]:font-semibold data-[state=active]:shadow-none" data-testid="tab-strategy">
                              Relationship Strategy
                            </TabsTrigger>
                            <TabsTrigger value="influence" className="flex-1 text-xs data-[state=active]:ring-1 data-[state=active]:ring-primary/40 data-[state=active]:font-semibold data-[state=active]:shadow-none" data-testid="tab-influence" disabled={!influenceAnalysis}>
                              Influence Analysis
                            </TabsTrigger>
                          </TabsList>
                        </CardHeader>
                        <CardContent className="pt-4 overflow-y-auto min-h-0 flex-1">
                          <TabsContent value="strategy" className="mt-0 space-y-5">
                            {recommendations && (() => {
                              const qMeta = getQuadrantMeta(getQuadrantForNode(selectedNodeData.influence, selectedNodeData.alignment));
                              const strategySections: { key: string; visible: boolean; content: JSX.Element }[] = [
                                {
                                  key: "quadrant-strategy",
                                  visible: true,
                                  content: (
                                    <div>
                                      <div className="flex items-center gap-2 mb-2">
                                        <div className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${qMeta.color}20` }}>
                                          <Target className="w-3 h-3" style={{ color: qMeta.color }} />
                                        </div>
                                        <span className="text-sm font-semibold">Quadrant Strategy</span>
                                        <span className="text-xs text-muted-foreground italic">Stakeholder Matrix</span>
                                        <Badge variant="outline" className="text-xs ml-auto no-default-hover-elevate no-default-active-elevate" style={{ color: qMeta.color, borderColor: `${qMeta.color}50` }}>
                                          {qMeta.label}
                                        </Badge>
                                        <button onClick={() => toggleFavorite("quadrant-strategy")} className={`p-0.5 rounded transition-colors ${favoriteSections.has("quadrant-strategy") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} data-testid="fav-quadrant-strategy">
                                          <Star className="w-3.5 h-3.5" fill={favoriteSections.has("quadrant-strategy") ? "currentColor" : "none"} />
                                        </button>
                                      </div>
                                      <div className="rounded-lg bg-muted/40 p-2.5 mb-2">
                                        <p className="text-sm leading-relaxed">{recommendations.quadrantTips[0]}</p>
                                      </div>
                                      <div className="space-y-1">
                                        {recommendations.quadrantTips.slice(1, 4).map((tip, i) => (
                                          <p key={i} className="text-sm text-muted-foreground leading-relaxed">{`\u2022 ${tip}`}</p>
                                        ))}
                                      </div>
                                    </div>
                                  ),
                                },
                                {
                                  key: "engagement-path",
                                  visible: true,
                                  content: (
                                    <div>
                                      <div className="flex items-center gap-2 mb-2">
                                        <div className="w-5 h-5 rounded flex items-center justify-center bg-primary/10 flex-shrink-0">
                                          <Users className="w-3 h-3 text-primary" />
                                        </div>
                                        <span className="text-sm font-semibold">Engagement Path</span>
                                        <span className="text-xs text-muted-foreground italic">IAP2 Spectrum</span>
                                        <button onClick={() => toggleFavorite("engagement-path")} className={`ml-auto p-0.5 rounded transition-colors ${favoriteSections.has("engagement-path") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} data-testid="fav-engagement-path">
                                          <Star className="w-3.5 h-3.5" fill={favoriteSections.has("engagement-path") ? "currentColor" : "none"} />
                                        </button>
                                      </div>
                                      <EngagementStepper current={selectedNodeData.engagement} />
                                      <div className="space-y-1 mt-2.5">
                                        {recommendations.engagementTips.slice(0, 3).map((tip, i) => (
                                          <p key={i} className={`text-sm leading-relaxed ${i === 0 ? "font-medium" : "text-muted-foreground"}`}>
                                            {i === 0 ? tip : `\u2022 ${tip}`}
                                          </p>
                                        ))}
                                      </div>
                                    </div>
                                  ),
                                },
                                {
                                  key: "communication-approach",
                                  visible: recommendations.personalityTips.length > 0,
                                  content: (
                                    <div>
                                      <div className="flex items-center gap-2 mb-2">
                                        <div className="w-5 h-5 rounded flex items-center justify-center bg-primary/10 flex-shrink-0">
                                          <Handshake className="w-3 h-3 text-primary" />
                                        </div>
                                        <span className="text-sm font-semibold">Communication Approach</span>
                                        <span className="text-xs text-muted-foreground italic">Business Chemistry</span>
                                        {selectedColleague && (
                                          <Badge variant="outline" className="text-xs ml-auto no-default-hover-elevate no-default-active-elevate">
                                            {getDominantType(selectedColleague.scores)}
                                          </Badge>
                                        )}
                                        <button onClick={() => toggleFavorite("communication-approach")} className={`${selectedColleague ? "" : "ml-auto "}p-0.5 rounded transition-colors ${favoriteSections.has("communication-approach") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} data-testid="fav-communication-approach">
                                          <Star className="w-3.5 h-3.5" fill={favoriteSections.has("communication-approach") ? "currentColor" : "none"} />
                                        </button>
                                      </div>
                                      <div className="rounded-lg bg-muted/40 p-2.5 mb-2">
                                        <p className="text-sm leading-relaxed">{recommendations.personalityTips[0]}</p>
                                      </div>
                                      <div className="space-y-1">
                                        {recommendations.personalityTips.slice(1, 4).map((tip, i) => (
                                          <p key={i} className="text-sm text-muted-foreground leading-relaxed">{`\u2022 ${tip}`}</p>
                                        ))}
                                      </div>
                                    </div>
                                  ),
                                },
                              ];
                              if (strategyNotesInsights.length > 0 && influenceAnalysis) {
                                strategySections.push({
                                  key: "strategy-notes-insights",
                                  visible: true,
                                  content: (
                                    <div>
                                      <div className="flex items-center gap-2 mb-2">
                                        <div className="w-5 h-5 rounded flex items-center justify-center bg-primary/10 flex-shrink-0">
                                          <Sparkles className="w-3 h-3 text-primary" />
                                        </div>
                                        <span className="text-sm font-semibold">Notes Insights</span>
                                        <button onClick={() => toggleFavorite("strategy-notes-insights")} className={`ml-auto p-0.5 rounded transition-colors ${favoriteSections.has("strategy-notes-insights") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} data-testid="fav-strategy-notes-insights">
                                          <Star className="w-3.5 h-3.5" fill={favoriteSections.has("strategy-notes-insights") ? "currentColor" : "none"} />
                                        </button>
                                      </div>
                                      {influenceAnalysis.detectedThemeLabels.length > 0 && (
                                        <div className="flex items-center gap-1.5 flex-wrap mb-3" data-testid="strategy-detected-themes">
                                          <span className="text-xs text-muted-foreground">Detected in your notes:</span>
                                          {influenceAnalysis.detectedThemeLabels.map((label, i) => (
                                            <span key={i} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary/10 text-primary">{label}</span>
                                          ))}
                                        </div>
                                      )}
                                      <div className="space-y-3">
                                        {strategyNotesInsights.map((insight, i) => (
                                          <div key={i} className="rounded-lg border bg-muted/30 p-3" data-testid={`strategy-note-insight-${i}`}>
                                            <p className="text-xs font-semibold text-primary mb-1">{insight.category}</p>
                                            <p className="text-sm text-muted-foreground leading-relaxed">{insight.recommendation}</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  ),
                                });
                              }
                              const sorted = strategySections
                                .filter((s) => s.visible)
                                .sort((a, b) => {
                                  const aFav = favoriteSections.has(a.key) ? 0 : 1;
                                  const bFav = favoriteSections.has(b.key) ? 0 : 1;
                                  return aFav - bFav;
                                });
                              return (
                                <>
                                  {sorted.map((s, idx) => (
                                    <div key={s.key} className={idx > 0 ? "border-t pt-4" : ""} data-testid={`section-${s.key}`}>
                                      {s.content}
                                    </div>
                                  ))}
                                </>
                              );
                            })()}
                          </TabsContent>
                          <TabsContent value="influence" className="mt-0 space-y-5">
                            {influenceAnalysis && (() => {
                              const infoBanner = (
                                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-muted/50 text-sm text-muted-foreground" data-testid="influence-context-banner">
                                  <Sparkles className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                                  {influenceAnalysis.isPersonalized ? (
                                    <span>
                                      Personalized for <strong className="text-foreground">{selectedNodeData.name}</strong>'s <strong className="text-foreground">{influenceAnalysis.effectiveType}</strong> personality.{influenceAnalysis.hasNotes && influenceAnalysis.detectedThemeLabels.length > 0 ? <> Analyzing your notes for contextual insights.</> : influenceAnalysis.hasNotes ? <> Notes detected — add detail for richer insights.</> : null}
                                    </span>
                                  ) : (
                                    <span>
                                      General analysis.{influenceAnalysis.hasNotes && influenceAnalysis.detectedThemeLabels.length > 0 ? <> Analyzing your notes for contextual insights.</> : influenceAnalysis.hasNotes ? <> Notes detected — add detail for richer insights.</> : ""} <strong className="text-foreground">Link a colleague</strong> for personality-specific strategies.
                                    </span>
                                  )}
                                </div>
                              );
                              const influenceSections: { key: string; content: JSX.Element }[] = [
                                {
                                  key: "psychological-profile",
                                  content: (
                                    <div>
                                      <div className="flex items-center gap-2 mb-3">
                                        <div className="w-5 h-5 rounded flex items-center justify-center bg-primary/10 flex-shrink-0">
                                          <Brain className="w-3 h-3 text-primary" />
                                        </div>
                                        <span className="text-sm font-semibold">Psychological Profile</span>
                                        <span className="text-xs text-muted-foreground italic">Kahneman &middot; McClelland</span>
                                        <Badge variant="outline" className="text-xs no-default-hover-elevate no-default-active-elevate ml-auto">{influenceAnalysis.effectiveType}</Badge>
                                        <button onClick={() => toggleFavorite("psychological-profile")} className={`p-0.5 rounded transition-colors ${favoriteSections.has("psychological-profile") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} data-testid="fav-psychological-profile">
                                          <Star className="w-3.5 h-3.5" fill={favoriteSections.has("psychological-profile") ? "currentColor" : "none"} />
                                        </button>
                                      </div>
                                      <div className="space-y-2.5">
                                        <GaugeBar value={influenceAnalysis.cognitiveProfile.systemValue} leftLabel="System 1 (Intuitive)" rightLabel="System 2 (Analytical)" showTooltips />
                                        <div>
                                          <p className="text-xs text-muted-foreground mb-1.5">Motivational Drivers</p>
                                          <div className="space-y-1.5">
                                            {influenceAnalysis.cognitiveProfile.drivers.map((d) => (
                                              <div key={d.name} className="flex items-center gap-2">
                                                <span className="text-xs w-20 text-muted-foreground flex-shrink-0">{d.name}</span>
                                                {TOOLTIP_DEFINITIONS[d.name] ? (
                                                  <BarTooltip tooltip={<p><strong>{d.name}:</strong> {TOOLTIP_DEFINITIONS[d.name]}</p>}>
                                                    <div className="h-1.5 rounded-full bg-muted flex-1 overflow-hidden cursor-pointer" data-testid={`bar-driver-${d.name.toLowerCase()}`}>
                                                      <div className="h-full rounded-full bg-primary/60 transition-all" style={{ width: `${d.strength}%` }} />
                                                    </div>
                                                  </BarTooltip>
                                                ) : (
                                                  <div className="h-1.5 rounded-full bg-muted flex-1 overflow-hidden">
                                                    <div className="h-full rounded-full bg-primary/60 transition-all" style={{ width: `${d.strength}%` }} />
                                                  </div>
                                                )}
                                                <span className="text-xs text-muted-foreground w-8 text-right">{d.strength}%</span>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                        {influenceAnalysis.cognitiveProfile.tips.map((tip, i) => (
                                          <BoldColonText key={i} text={tip} />
                                        ))}
                                      </div>
                                      <DetailAccordion tips={influenceAnalysis.cognitiveProfile.detailedTips} sectionKey="psychological-profile" />
                                    </div>
                                  ),
                                },
                                {
                                  key: "influence-principles",
                                  content: (
                                    <div>
                                      <div className="flex items-center gap-2 mb-3">
                                        <div className="w-5 h-5 rounded flex items-center justify-center bg-primary/10 flex-shrink-0">
                                          <Sparkles className="w-3 h-3 text-primary" />
                                        </div>
                                        <span className="text-sm font-semibold">Influence Principles</span>
                                        <span className="text-xs text-muted-foreground italic">Cialdini</span>
                                        <button onClick={() => toggleFavorite("influence-principles")} className={`ml-auto p-0.5 rounded transition-colors ${favoriteSections.has("influence-principles") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} data-testid="fav-influence-principles">
                                          <Star className="w-3.5 h-3.5" fill={favoriteSections.has("influence-principles") ? "currentColor" : "none"} />
                                        </button>
                                      </div>
                                      <div className="grid grid-cols-3 gap-1.5 mb-3">
                                        {influenceAnalysis.influencePrinciples.principles.map((p) => {
                                          const displayName = p.name.replace("Commitment & Consistency", "Commitment");
                                          const def = TOOLTIP_DEFINITIONS[displayName];
                                          const tile = (
                                            <div className={`rounded-md px-2 py-1.5 text-center ${p.isPrimary ? "bg-primary/15 border border-primary/30" : "bg-muted/50"}${def ? " cursor-pointer" : ""}`} data-testid={`tile-principle-${displayName.toLowerCase()}`}>
                                              <p className={`text-xs font-medium leading-tight ${p.isPrimary ? "text-primary" : "text-muted-foreground"}`}>{displayName}</p>
                                              <div className="h-1 rounded-full bg-muted mt-1 overflow-hidden">
                                                <div className={`h-full rounded-full transition-all ${p.isPrimary ? "bg-primary" : "bg-muted-foreground/30"}`} style={{ width: `${p.relevance}%` }} />
                                              </div>
                                            </div>
                                          );
                                          return def ? (
                                            <BarTooltip key={p.name} tooltip={<p><strong>{displayName}:</strong> {def}</p>}>{tile}</BarTooltip>
                                          ) : (
                                            <div key={p.name}>{tile}</div>
                                          );
                                        })}
                                      </div>
                                      {influenceAnalysis.influencePrinciples.topTactics.map((t, i) => (
                                        <BoldColonText key={i} text={t} className="mt-1.5" />
                                      ))}
                                      <DetailAccordion tips={influenceAnalysis.influencePrinciples.detailedTips} sectionKey="influence-principles" />
                                    </div>
                                  ),
                                },
                                {
                                  key: "framing-strategy",
                                  content: (
                                    <div>
                                      <div className="flex items-center gap-2 mb-3">
                                        <div className="w-5 h-5 rounded flex items-center justify-center bg-primary/10 flex-shrink-0">
                                          <Frame className="w-3 h-3 text-primary" />
                                        </div>
                                        <span className="text-sm font-semibold">Framing Strategy</span>
                                        <span className="text-xs text-muted-foreground italic">Prospect Theory</span>
                                        <button onClick={() => toggleFavorite("framing-strategy")} className={`ml-auto p-0.5 rounded transition-colors ${favoriteSections.has("framing-strategy") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} data-testid="fav-framing-strategy">
                                          <Star className="w-3.5 h-3.5" fill={favoriteSections.has("framing-strategy") ? "currentColor" : "none"} />
                                        </button>
                                      </div>
                                      <Badge variant="outline" className="text-xs mb-2 no-default-hover-elevate no-default-active-elevate">{influenceAnalysis.framingStrategy.approach}</Badge>
                                      <GaugeBar value={influenceAnalysis.framingStrategy.lossGainBalance} leftLabel="Loss Framing" rightLabel="Gain Framing" color={influenceAnalysis.framingStrategy.lossGainBalance > 50 ? "#22c55e" : "#f59e0b"} showTooltips />
                                      {influenceAnalysis.framingStrategy.techniques.map((t, i) => (
                                        <BoldColonText key={i} text={t} className="mt-1.5" />
                                      ))}
                                      <DetailAccordion tips={influenceAnalysis.framingStrategy.detailedTips} sectionKey="framing-strategy" />
                                    </div>
                                  ),
                                },
                                {
                                  key: "network-position",
                                  content: (
                                    <div>
                                      <div className="flex items-center gap-2 mb-3">
                                        <div className="w-5 h-5 rounded flex items-center justify-center bg-primary/10 flex-shrink-0">
                                          <Network className="w-3 h-3 text-primary" />
                                        </div>
                                        <span className="text-sm font-semibold">Network Position</span>
                                        <span className="text-xs text-muted-foreground italic">Social Network Theory</span>
                                        <button onClick={() => toggleFavorite("network-position")} className={`ml-auto p-0.5 rounded transition-colors ${favoriteSections.has("network-position") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} data-testid="fav-network-position">
                                          <Star className="w-3.5 h-3.5" fill={favoriteSections.has("network-position") ? "currentColor" : "none"} />
                                        </button>
                                      </div>
                                      <Badge className="text-xs mb-2 no-default-hover-elevate no-default-active-elevate">{influenceAnalysis.networkPosition.role}</Badge>
                                      {influenceAnalysis.networkPosition.strategies.map((s, i) => (
                                        <BoldColonText key={i} text={s} className="mt-1.5" />
                                      ))}
                                      <DetailAccordion tips={influenceAnalysis.networkPosition.detailedTips} sectionKey="network-position" />
                                    </div>
                                  ),
                                },
                                {
                                  key: "cognitive-biases",
                                  content: (
                                    <div>
                                      <div className="flex items-center gap-2 mb-3">
                                        <div className="w-5 h-5 rounded flex items-center justify-center bg-primary/10 flex-shrink-0">
                                          <Eye className="w-3 h-3 text-primary" />
                                        </div>
                                        <span className="text-sm font-semibold">Cognitive Biases</span>
                                        <span className="text-xs text-muted-foreground italic">Behavioral Economics</span>
                                        <button onClick={() => toggleFavorite("cognitive-biases")} className={`ml-auto p-0.5 rounded transition-colors ${favoriteSections.has("cognitive-biases") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} data-testid="fav-cognitive-biases">
                                          <Star className="w-3.5 h-3.5" fill={favoriteSections.has("cognitive-biases") ? "currentColor" : "none"} />
                                        </button>
                                      </div>
                                      <div className="space-y-2">
                                        {influenceAnalysis.cognitiveBiases.biases.map((b, i) => (
                                          <div key={i} className="rounded-lg bg-muted/40 p-2">
                                            <p className="text-sm font-semibold mb-0.5">{b.name}</p>
                                            <p className="text-sm text-muted-foreground leading-relaxed">{b.description}</p>
                                          </div>
                                        ))}
                                      </div>
                                      {influenceAnalysis.cognitiveBiases.mitigations.map((m, i) => (
                                        <BoldColonText key={i} text={m} className="mt-1.5" />
                                      ))}
                                      <DetailAccordion tips={influenceAnalysis.cognitiveBiases.detailedTips} sectionKey="cognitive-biases" />
                                    </div>
                                  ),
                                },
                                {
                                  key: "action-plan",
                                  content: (
                                    <div>
                                      <div className="flex items-center gap-2 mb-3">
                                        <div className="w-5 h-5 rounded flex items-center justify-center bg-primary/10 flex-shrink-0">
                                          <ClipboardList className="w-3 h-3 text-primary" />
                                        </div>
                                        <span className="text-sm font-semibold">Action Plan</span>
                                        <button onClick={() => toggleFavorite("action-plan")} className={`ml-auto p-0.5 rounded transition-colors ${favoriteSections.has("action-plan") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} data-testid="fav-action-plan">
                                          <Star className="w-3.5 h-3.5" fill={favoriteSections.has("action-plan") ? "currentColor" : "none"} />
                                        </button>
                                      </div>
                                      <StepperTimeline phases={influenceAnalysis.actionPlan.phases} touchpoint={influenceAnalysis.actionPlan.touchpoint} />
                                      <DetailAccordion tips={influenceAnalysis.actionPlan.detailedTips} sectionKey="action-plan" />
                                    </div>
                                  ),
                                },
                              ];
                              const notesInsightIcon = (icon: string) => {
                                switch (icon) {
                                  case "brain": return <Brain className="w-3 h-3 text-primary" />;
                                  case "shield": return <Shield className="w-3 h-3 text-primary" />;
                                  case "frame": return <Frame className="w-3 h-3 text-primary" />;
                                  case "target": return <Target className="w-3 h-3 text-primary" />;
                                  case "network": return <Network className="w-3 h-3 text-primary" />;
                                  case "lightbulb": return <Eye className="w-3 h-3 text-primary" />;
                                  case "clipboard": return <ClipboardList className="w-3 h-3 text-primary" />;
                                  default: return <Sparkles className="w-3 h-3 text-primary" />;
                                }
                              };
                              if (influenceAnalysis.notesInsights.length > 0) {
                                influenceSections.push({
                                  key: "influence-notes-insights",
                                  content: (
                                    <div>
                                      <div className="flex items-center gap-2 mb-2">
                                        <div className="w-5 h-5 rounded flex items-center justify-center bg-primary/10 flex-shrink-0">
                                          <Sparkles className="w-3 h-3 text-primary" />
                                        </div>
                                        <span className="text-sm font-semibold">Notes Insights</span>
                                        <button onClick={() => toggleFavorite("influence-notes-insights")} className={`ml-auto p-0.5 rounded transition-colors ${favoriteSections.has("influence-notes-insights") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} data-testid="fav-influence-notes-insights">
                                          <Star className="w-3.5 h-3.5" fill={favoriteSections.has("influence-notes-insights") ? "currentColor" : "none"} />
                                        </button>
                                      </div>
                                      {influenceAnalysis.detectedThemeLabels.length > 0 && (
                                        <div className="flex items-center gap-1.5 flex-wrap mb-3" data-testid="influence-detected-themes">
                                          <span className="text-xs text-muted-foreground">Detected in your notes:</span>
                                          {influenceAnalysis.detectedThemeLabels.map((label, i) => (
                                            <span key={i} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary/10 text-primary">{label}</span>
                                          ))}
                                        </div>
                                      )}
                                      <div className="space-y-3">
                                        {influenceAnalysis.notesInsights.map((insight, i) => (
                                          <div key={i} className="rounded-lg border bg-muted/30 p-3" data-testid={`influence-note-insight-${i}`}>
                                            <div className="flex items-center gap-1.5 mb-1.5">
                                              <div className="w-4 h-4 rounded flex items-center justify-center bg-primary/10 flex-shrink-0">
                                                {notesInsightIcon(insight.icon)}
                                              </div>
                                              <p className="text-xs font-semibold text-primary">{insight.framework}</p>
                                            </div>
                                            <p className="text-sm text-muted-foreground leading-relaxed">{insight.recommendation}</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  ),
                                });
                              }
                              const sorted = [...influenceSections].sort((a, b) => {
                                const aFav = favoriteSections.has(a.key) ? 0 : 1;
                                const bFav = favoriteSections.has(b.key) ? 0 : 1;
                                return aFav - bFav;
                              });
                              return (
                                <>
                                  {infoBanner}
                                  {sorted.map((s, idx) => (
                                    <div key={s.key} className={idx > 0 ? "border-t pt-4" : ""} data-testid={`section-${s.key}`}>
                                      {s.content}
                                    </div>
                                  ))}
                                </>
                              );
                            })()}
                          </TabsContent>
                        </CardContent>
                      </Tabs>
                    </Card>
                  )}
                </>
              ) : (
                <Card className="p-6 text-center">
                  <p className="text-sm text-muted-foreground">
                    Click a stakeholder on the map to view details, relationship strategies, and advanced influence analysis.
                  </p>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
