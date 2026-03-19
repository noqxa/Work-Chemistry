import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowRight, Atom, Users, Map, Sparkles, Shield, Zap } from "lucide-react";
import { useAppStore } from "@/lib/store";

const TYPE_DATA = [
  {
    type: "Pioneer",
    cssVar: "var(--type-pioneer)",
    bgVar: "var(--type-pioneer-bg)",
    traits: ["Creative", "Spontaneous", "Big-picture", "Risk-taking", "Energetic"],
    desc: "Values possibilities and sparks imagination",
  },
  {
    type: "Driver",
    cssVar: "var(--type-driver)",
    bgVar: "var(--type-driver-bg)",
    traits: ["Analytical", "Direct", "Competitive", "Fast-paced", "Logical"],
    desc: "Values challenge and drives momentum",
  },
  {
    type: "Integrator",
    cssVar: "var(--type-integrator)",
    bgVar: "var(--type-integrator-bg)",
    traits: ["Empathetic", "Diplomatic", "Collaborative", "Consensus", "People-first"],
    desc: "Values connection and builds relationships",
  },
  {
    type: "Guardian",
    cssVar: "var(--type-guardian)",
    bgVar: "var(--type-guardian-bg)",
    traits: ["Methodical", "Detail-oriented", "Structured", "Practical", "Reliable"],
    desc: "Values stability and ensures quality",
  },
] as const;

export default function Landing() {
  const [, navigate] = useLocation();
  const userAssessment = useAppStore((s) => s.userAssessment);

  return (
    <div className="min-h-screen flex flex-col">
      <section className="relative flex-1 flex items-center justify-center px-6 py-28 sm:py-36 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full opacity-25 blur-[100px]"
            style={{ background: "radial-gradient(circle, hsl(0 0% 50% / 0.15) 0%, transparent 70%)" }}
          />
          <div
            className="absolute top-1/3 right-0 w-[600px] h-[600px] rounded-full opacity-20 blur-[120px]"
            style={{ background: `radial-gradient(circle, var(--type-pioneer) 0%, transparent 70%)` }}
          />
          <div
            className="absolute -bottom-40 left-1/3 w-[500px] h-[500px] rounded-full opacity-15 blur-[100px]"
            style={{ background: `radial-gradient(circle, var(--type-integrator) 0%, transparent 70%)` }}
          />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium mb-10 backdrop-blur-xl" style={{ background: "var(--glass-bg)", borderColor: "var(--glass-border)", border: "1px solid var(--glass-border)" }}>
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-muted-foreground">AI Assisted Assessment</span>
            </div>
          </motion.div>

          <motion.h1
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight leading-[1.05] mb-8 font-medium"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
          >
            Discover your
            <br />
            <em className="not-italic font-black text-foreground">work chemistry</em>
          </motion.h1>

          <motion.p
            className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
          >
            Understand how you work. Improve collaboration with colleagues.
            Build stronger professional relationships through data-driven insights.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
          >
            <Button
              size="lg"
              onClick={() => navigate(userAssessment ? "/results" : "/assessment")}
              data-testid="button-start-assessment"
              className="text-lg"
            >
              {userAssessment ? "View Your Results" : "Start Assessment"}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            {userAssessment && (
              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate("/assessment")}
                data-testid="button-retake"
                className="text-lg"
              >
                Retake Assessment
              </Button>
            )}
          </motion.div>
        </div>
      </section>
      <section className="px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {[
              { icon: Shield, label: "19 Questions", sub: "Quick and focused assessment" },
              { icon: Zap, label: "Instant Results", sub: "No sign-up needed" },
              { icon: Users, label: "Team Insights", sub: "Compare with colleagues" },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center text-center p-4 sm:p-6">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 backdrop-blur-xl" style={{ background: "var(--glass-bg)", border: "1px solid var(--glass-border)" }}>
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <p className="text-sm sm:text-base font-semibold mb-1">{item.label}</p>
                <p className="text-xs sm:text-sm text-muted-foreground">{item.sub}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>
      <section className="px-6 py-20 sm:py-28">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-16 sm:mb-20"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-5 tracking-tight">How it works</h2>
            <p className="text-muted-foreground text-lg sm:text-xl max-w-xl mx-auto">
              Three steps to unlock powerful workplace insights
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                icon: Atom,
                title: "Assess yourself",
                description: "Answer 19 carefully designed questions to reveal your personality blend across four Business Chemistry types.",
                cssVar: "var(--type-integrator)",
                bgVar: "var(--type-integrator-bg)",
              },
              {
                icon: Users,
                title: "Assess colleagues",
                description: "Build personality profiles for your teammates and discover compatibility insights for stronger collaboration.",
                cssVar: "var(--type-driver)",
                bgVar: "var(--type-driver-bg)",
              },
              {
                icon: Map,
                title: "Map stakeholders",
                description: "Visualize your professional network on an interactive map with personality-driven engagement strategies.",
                cssVar: "var(--type-pioneer)",
                bgVar: "var(--type-pioneer-bg)",
              },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.12 }}
              >
                <div className="p-8 sm:p-10 rounded-3xl backdrop-blur-xl h-full" style={{ background: "var(--glass-bg)", border: "1px solid var(--glass-border)" }}>
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6"
                    style={{ backgroundColor: feature.bgVar }}
                  >
                    <feature.icon className="w-7 h-7" style={{ color: feature.cssVar }} />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground text-base leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <section className="px-6 py-20 sm:py-28">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-16 sm:mb-20"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-5 tracking-tight">The four types</h2>
            <p className="text-muted-foreground text-lg sm:text-xl max-w-xl mx-auto">
              Every person is a unique blend of these four personality types
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TYPE_DATA.map((item, index) => (
              <motion.div
                key={item.type}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div
                  className="p-7 sm:p-8 rounded-3xl backdrop-blur-xl h-full"
                  style={{
                    background: "var(--glass-bg)",
                    border: "1px solid var(--glass-border)",
                    borderTopColor: item.cssVar,
                    borderTopWidth: 2,
                  }}
                >
                  <div className="flex items-center gap-3 mb-5">
                    <div
                      className="w-5 h-5 rounded-full"
                      style={{ backgroundColor: item.cssVar }}
                    />
                    <h3 className="text-lg font-bold" style={{ color: item.cssVar }}>{item.type}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-5">{item.desc}</p>
                  <div className="flex flex-wrap gap-2">
                    {item.traits.map((trait) => (
                      <span
                        key={trait}
                        className="text-xs px-3 py-1.5 rounded-xl font-medium"
                        style={{
                          backgroundColor: item.bgVar,
                          color: item.cssVar,
                        }}
                      >
                        {trait}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <footer className="px-6 py-10" style={{ borderTop: "1px solid var(--glass-border)" }}>
        <div className="max-w-6xl mx-auto text-center text-sm text-muted-foreground">
          Business Chemistry Assessment. For educational and development purposes.
        </div>
      </footer>
    </div>
  );
}
