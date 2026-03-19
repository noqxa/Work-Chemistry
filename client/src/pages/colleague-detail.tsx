import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  MessageSquare,
  Zap,
  AlertTriangle,
  HandshakeIcon,
  Lightbulb,
  RotateCcw,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { getDominantType, getSecondaryType, getTypeColor, getTypeBgColor, getTypeBorderColor } from "@/lib/scoring";
import { getCompatibilityAnalysis } from "@/lib/analysis";
import { PersonalityBars, PersonalityRadar } from "@/components/personality-chart";
import { PersonalitySphere } from "@/components/personality-sphere";

export default function ColleagueDetail() {
  const [, navigate] = useLocation();
  const params = useParams<{ id: string }>();
  const colleagues = useAppStore((s) => s.colleagues);
  const userAssessment = useAppStore((s) => s.userAssessment);

  const colleague = colleagues.find((c) => c.id === params.id);

  if (!colleague) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Colleague Not Found</h2>
          <Button onClick={() => navigate("/colleagues")} data-testid="button-back-to-colleagues">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Colleagues
          </Button>
        </div>
      </div>
    );
  }

  const dominant = getDominantType(colleague.scores);
  const secondary = getSecondaryType(colleague.scores);
  const hasUserAssessment = !!userAssessment;
  const analysis = hasUserAssessment
    ? getCompatibilityAnalysis(userAssessment.scores, colleague.scores, colleague.name)
    : null;

  const containerAnim = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08 } },
  };

  const itemAnim = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/colleagues")}
          className="mb-4"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          All Colleagues
        </Button>

        <motion.div
          className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0"
            style={{
              backgroundColor: getTypeBgColor(dominant),
              color: getTypeColor(dominant),
            }}
          >
            {colleague.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-3xl font-bold">{colleague.name}</h1>
            {colleague.role && (
              <p className="text-muted-foreground">{colleague.role}</p>
            )}
          </div>
          <div className="flex items-center gap-2 sm:ml-auto flex-wrap">
            <Badge
              className="no-default-hover-elevate no-default-active-elevate"
              style={{
                backgroundColor: getTypeBgColor(dominant),
                color: getTypeColor(dominant),
                borderColor: getTypeBorderColor(dominant),
              }}
            >
              {dominant} {colleague.scores[dominant]}%
            </Badge>
            <Badge
              variant="outline"
              className="no-default-hover-elevate no-default-active-elevate"
              style={{
                color: getTypeColor(secondary),
                borderColor: getTypeBorderColor(secondary),
              }}
            >
              {secondary} {colleague.scores[secondary]}%
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/assessment?mode=colleague&retakeId=${colleague.id}`)}
              data-testid="button-retake-colleague"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Retake
            </Button>
          </div>
        </motion.div>

        <motion.div
          variants={containerAnim}
          initial="hidden"
          animate="show"
          className="grid lg:grid-cols-3 gap-6"
        >
          <motion.div variants={itemAnim}>
            <Card>
              <CardHeader>
                <CardTitle>Type Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <PersonalityBars scores={colleague.scores} />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemAnim}>
            <Card>
              <CardHeader>
                <CardTitle>Profile Radar</CardTitle>
              </CardHeader>
              <CardContent>
                {hasUserAssessment ? (
                  <PersonalityRadar
                    scores={userAssessment.scores}
                    compareScores={colleague.scores}
                    compareName={colleague.name}
                  />
                ) : (
                  <PersonalityRadar scores={colleague.scores} />
                )}
                {hasUserAssessment && (
                  <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground mt-2">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-0.5 bg-primary rounded" />
                      <span>You</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-0.5 rounded" style={{ backgroundColor: "var(--type-driver)" }} />
                      <span>{colleague.name}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemAnim}>
            <Card>
              <CardHeader>
                <CardTitle>Chemistry Map</CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center">
                <PersonalitySphere
                  userScores={userAssessment?.scores}
                  userName={userAssessment?.name}
                  colleagueScores={[{ name: colleague.name, scores: colleague.scores }]}
                  size={280}
                  defaultSelected="colleague"
                />
              </CardContent>
            </Card>
          </motion.div>

          {analysis && (
            <>
              <motion.div variants={itemAnim} className="lg:col-span-3">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <HandshakeIcon className="w-5 h-5 text-primary" />
                      Compatibility Overview
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{analysis.overview}</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={itemAnim}>
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-green-400" />
                      Collaboration Strengths
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {analysis.strengths.map((s, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-muted/30">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0 mt-2" />
                          <span className="text-sm leading-relaxed">{s}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={itemAnim}>
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-amber-400" />
                      Potential Friction
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {analysis.frictionPoints.map((f, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-muted/30">
                          <div className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0 mt-2" />
                          <span className="text-sm leading-relaxed text-muted-foreground">{f}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={itemAnim}>
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-blue-400" />
                      Communication Tips
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {analysis.communicationTips.map((t, i) => (
                        <div key={i} className="flex items-start gap-3 p-4 rounded-xl border border-border bg-card/50">
                          <Lightbulb className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                          <span className="text-sm leading-relaxed">{t}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </>
          )}

          {!hasUserAssessment && (
            <motion.div variants={itemAnim} className="lg:col-span-3">
              <Card className="p-8 text-center">
                <h3 className="text-xl font-semibold mb-2">Want Compatibility Insights?</h3>
                <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                  Take your own assessment to unlock detailed compatibility analysis,
                  friction points, and communication strategies.
                </p>
                <Button onClick={() => navigate("/assessment")} data-testid="button-take-assessment">
                  Take Your Assessment
                </Button>
              </Card>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
