import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Download,
  Users,
  RotateCcw,
  Lightbulb,
  Target,
  AlertTriangle,
  Zap,
  BookOpen,
  ChevronRight,
  Star,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { getDominantType, getSecondaryType, getTypeColor, getTypeBgColor, getTypeBorderColor } from "@/lib/scoring";
import { generateSummary, getStrengths, getWeaknesses, getRecommendations } from "@/lib/analysis";
import type { RecommendationToolkit } from "@/lib/analysis";
import { PersonalityBars, PersonalityRadar } from "@/components/personality-chart";
import { PersonalitySphere } from "@/components/personality-sphere";
import type { PersonalityScores } from "@shared/schema";

export default function Results() {
  const [, navigate] = useLocation();
  const userAssessment = useAppStore((s) => s.userAssessment);
  const colleagues = useAppStore((s) => s.colleagues);

  if (!userAssessment) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No Assessment Found</h2>
          <p className="text-muted-foreground mb-6">Take the assessment to see your results.</p>
          <Button onClick={() => navigate("/assessment")} data-testid="button-take-assessment">
            Start Assessment
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    );
  }

  const { scores } = userAssessment;
  const dominant = getDominantType(scores);
  const secondary = getSecondaryType(scores);
  const summary = generateSummary(scores);
  const strengths = getStrengths(scores);
  const weaknesses = getWeaknesses(scores);
  const recommendations = getRecommendations(scores);

  const [selectedPerson, setSelectedPerson] = useState<{ name: string; scores: PersonalityScores; isUser: boolean } | null>(null);
  const [openToolkit, setOpenToolkit] = useState<RecommendationToolkit | null>(null);
  const [favoriteTips, setFavoriteTips] = useState<Set<number>>(new Set());

  const containerAnim = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1 } },
  };

  const itemAnim = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <motion.div
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2" data-testid="text-results-heading">
              {userAssessment.name !== "You" ? `${userAssessment.name}'s Results` : "Your Results"}
            </h1>
            <p className="text-muted-foreground">
              {userAssessment.name !== "You" ? `${userAssessment.name}'s` : "Your"} unique Business Chemistry profile
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Button variant="outline" size="sm" onClick={() => navigate("/assessment")} data-testid="button-retake">
              <RotateCcw className="w-4 h-4 mr-2" />
              Retake
            </Button>
            <Button size="sm" onClick={() => navigate("/colleagues")} data-testid="button-assess-colleagues">
              <Users className="w-4 h-4 mr-2" />
              Assess Colleagues
            </Button>
          </div>
        </motion.div>

        <motion.div
          variants={containerAnim}
          initial="hidden"
          animate="show"
          className="grid lg:grid-cols-3 gap-6"
        >
          <motion.div variants={itemAnim} className="lg:col-span-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-xl">Profile Summary</CardTitle>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge
                    className="no-default-hover-elevate no-default-active-elevate"
                    style={{
                      backgroundColor: getTypeBgColor(dominant),
                      color: getTypeColor(dominant),
                      borderColor: getTypeBorderColor(dominant),
                    }}
                  >
                    {dominant} {scores[dominant]}%
                  </Badge>
                  <Badge
                    variant="outline"
                    className="no-default-hover-elevate no-default-active-elevate"
                    style={{
                      color: getTypeColor(secondary),
                      borderColor: getTypeBorderColor(secondary),
                    }}
                  >
                    {secondary} {scores[secondary]}%
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-muted-foreground leading-relaxed">{summary}</p>
                <PersonalityBars scores={scores} columns={2} />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemAnim} className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Chemistry Map</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid lg:grid-cols-3 gap-6 items-start">
                  <div className="lg:col-span-2 flex justify-center">
                    <PersonalitySphere
                      userScores={scores}
                      userName={userAssessment.name}
                      colleagueScores={colleagues.map((c) => ({ name: c.name, scores: c.scores }))}
                      size={400}
                      onSelect={setSelectedPerson}
                    />
                  </div>
                  <div className="space-y-4">
                    <div className="text-center">
                      <p className="text-sm font-medium mb-1">
                        {selectedPerson && !selectedPerson.isUser
                          ? `You vs ${selectedPerson.name}`
                          : "Profile Radar"
                        }
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {selectedPerson && !selectedPerson.isUser
                          ? "Select people on the map to compare"
                          : colleagues.length > 0
                            ? "Select a colleague on the map to compare"
                            : "Your personality shape"
                        }
                      </p>
                    </div>
                    <div className="w-full max-w-[300px] mx-auto">
                      <PersonalityRadar
                        scores={scores}
                        compareScores={selectedPerson && !selectedPerson.isUser ? selectedPerson.scores : undefined}
                        compareName={selectedPerson && !selectedPerson.isUser ? selectedPerson.name : undefined}
                      />
                    </div>
                    {selectedPerson && !selectedPerson.isUser && (
                      <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-0.5 bg-primary rounded" />
                          <span>You</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-0.5 rounded" style={{ backgroundColor: "var(--type-driver)" }} />
                          <span>{selectedPerson.name}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemAnim} className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-400" />
                  Growth Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[...recommendations.map((r, i) => ({ r, origIdx: i }))]
                    .sort((a, b) => {
                      const aFav = favoriteTips.has(a.origIdx) ? 0 : 1;
                      const bFav = favoriteTips.has(b.origIdx) ? 0 : 1;
                      return aFav - bFav;
                    })
                    .map(({ r, origIdx }) => {
                      const isFav = favoriteTips.has(origIdx);
                      return (
                        <div key={origIdx} className="flex flex-col p-5 rounded-2xl border border-border bg-card/50">
                          <div className="flex items-center gap-2 mb-2">
                            <span
                              className="text-xs font-semibold px-3 py-1 rounded-xl"
                              style={{
                                backgroundColor: getTypeBgColor(dominant),
                                color: getTypeColor(dominant),
                              }}
                            >
                              Tip {origIdx + 1}
                            </span>
                            <button
                              onClick={() => setFavoriteTips((prev) => {
                                const next = new Set(prev);
                                if (next.has(origIdx)) next.delete(origIdx);
                                else next.add(origIdx);
                                return next;
                              })}
                              className={`ml-auto p-0.5 rounded transition-colors ${isFav ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                              data-testid={`fav-tip-${origIdx}`}
                            >
                              <Star className="w-3.5 h-3.5" fill={isFav ? "currentColor" : "none"} />
                            </button>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed flex-1">{r.text}</p>
                          {r.toolkit && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="mt-3 w-full justify-between"
                              onClick={() => setOpenToolkit(r.toolkit!)}
                              data-testid={`button-toolkit-${origIdx}`}
                            >
                              <span>{r.toolkit.buttonLabel}</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                      );
                    })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemAnim} className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Zap className="w-5 h-5 text-green-400" />
                  Key Strengths
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-3">
                  {strengths.map((s, i) => (
                    <div key={i} className="flex items-start gap-3 p-4 rounded-2xl bg-muted/30">
                      <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5 text-green-400" />
                      </div>
                      <span className="text-sm leading-relaxed">{s}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemAnim} className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  Blind Spots
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-3">
                  {weaknesses.map((w, i) => (
                    <div key={i} className="flex items-start gap-3 p-4 rounded-2xl bg-muted/30">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0 mt-2" />
                      <span className="text-sm leading-relaxed text-muted-foreground">{w}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        <Dialog open={!!openToolkit} onOpenChange={(open) => !open && setOpenToolkit(null)}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto" style={{ background: "hsl(var(--background))", borderColor: "hsl(var(--border))" }} data-testid="dialog-toolkit">
            {openToolkit && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-xl flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: getTypeBgColor(dominant), color: getTypeColor(dominant) }}
                    >
                      <BookOpen className="w-4 h-4" />
                    </div>
                    {openToolkit.title}
                  </DialogTitle>
                </DialogHeader>
                <div className="mt-2">
                  <p className="text-xs text-muted-foreground italic mb-6 px-1">{openToolkit.framework}</p>
                  <div className="space-y-6">
                    {openToolkit.sections.map((section, si) => (
                      <div key={si} className="rounded-xl border border-border p-4">
                        <h4 className="text-sm font-semibold mb-3">{section.heading}</h4>
                        <div className="space-y-2.5">
                          {section.items.map((item, ii) => (
                            <div key={ii} className="flex items-start gap-3">
                              <div
                                className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5"
                                style={{ backgroundColor: getTypeColor(dominant) }}
                              />
                              <p className="text-sm text-muted-foreground leading-relaxed">{item}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function Check({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
