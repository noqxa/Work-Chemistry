import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Plus, ArrowLeft, Trash2, User, RotateCcw } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { getDominantType, getSecondaryType, getTypeColor, getTypeBgColor, getTypeBorderColor } from "@/lib/scoring";
import { PersonalityBars } from "@/components/personality-chart";

export default function Colleagues() {
  const [, navigate] = useLocation();
  const colleagues = useAppStore((s) => s.colleagues);
  const removeColleague = useAppStore((s) => s.removeColleague);
  const userAssessment = useAppStore((s) => s.userAssessment);

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-6 py-8 pt-[16px] pb-[16px]">
        <div className="flex items-center gap-3 mb-2">
          <Button variant="ghost" size="sm" onClick={() => navigate(userAssessment ? "/results" : "/")} data-testid="button-back">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-1">Colleagues</h1>
            <p className="text-muted-foreground">
              {colleagues.length === 0
                ? "Assess your colleagues to discover collaboration insights"
                : `${colleagues.length} colleague${colleagues.length !== 1 ? "s" : ""} assessed`}
            </p>
          </div>
          <Button size="sm" onClick={() => navigate("/assessment?mode=colleague")} data-testid="button-add-colleague">
            <Plus className="w-4 h-4 mr-2" />
            Assess Colleague
          </Button>
        </div>

        {colleagues.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No Colleagues Yet</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Start by assessing a colleague. Answer the same 19 questions about them
                to generate their personality profile and discover collaboration insights.
              </p>
              <Button onClick={() => navigate("/assessment?mode=colleague")} data-testid="button-first-colleague">
                <Plus className="w-4 h-4 mr-2" />
                Assess Your First Colleague
              </Button>
            </Card>
          </motion.div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {colleagues.map((colleague, index) => {
              const dominant = getDominantType(colleague.scores);
              const secondary = getSecondaryType(colleague.scores);
              return (
                <motion.div
                  key={colleague.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card
                    className="hover-elevate cursor-pointer"
                    onClick={() => navigate(`/colleagues/${colleague.id}`)}
                    data-testid={`card-colleague-${colleague.id}`}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold"
                            style={{
                              backgroundColor: getTypeBgColor(dominant),
                              color: getTypeColor(dominant),
                            }}
                          >
                            {colleague.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-semibold truncate">{colleague.name}</h3>
                            {colleague.role && (
                              <p className="text-sm text-muted-foreground truncate">{colleague.role}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/assessment?mode=colleague&retakeId=${colleague.id}`);
                            }}
                            data-testid={`button-retake-colleague-${colleague.id}`}
                          >
                            <RotateCcw className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeColleague(colleague.id);
                            }}
                            data-testid={`button-delete-colleague-${colleague.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-muted-foreground" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mb-4 flex-wrap">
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
                      </div>

                      <PersonalityBars scores={colleague.scores} animated={false} />
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
