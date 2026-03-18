import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Users, Briefcase, BarChart3, Globe } from "lucide-react";

export default function Home() {
  const features = [
    {
      icon: Users,
      title: "Alumni Directory",
      description: "Connect with graduates across all departments and batches in our comprehensive database.",
    },
    {
      icon: Briefcase,
      title: "Career Tracking",
      description: "Keep your professional journey updated and discover where fellow alumni are working.",
    },
    {
      icon: BarChart3,
      title: "Institutional Analytics",
      description: "Empowering administrators with real-time statistics on placements and higher education.",
    },
    {
      icon: Globe,
      title: "Global Network",
      description: "Foster a strong institutional community that spans across the globe and industries.",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-foreground py-20 lg:py-32">
        <div className="absolute inset-0">
          <img
            src={`${import.meta.env.BASE_URL}images/hero-campus.png`}
            alt="Modern Campus Architecture"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground to-foreground/60 mix-blend-multiply" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold text-white tracking-tight mb-6">
              Empowering the Next Generation of <span className="text-primary-foreground bg-primary/80 px-2 rounded-lg">Leaders</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-300 mb-10 leading-relaxed">
              Join the official institutional alumni tracking platform. Stay connected, update your career milestones, and help build a stronger academic community.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto text-base h-14 px-8 rounded-full shadow-xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 transition-all">
                  Join the Network
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-base h-14 px-8 rounded-full border-slate-600 text-slate-200 hover:bg-slate-800 hover:text-white transition-all">
                  Sign In
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold text-foreground mb-4">Platform Features</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A comprehensive system designed to track, analyze, and connect our esteemed alumni network.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-card p-6 rounded-2xl border border-border shadow-sm hover:shadow-lg transition-shadow"
              >
                <div className="bg-primary/5 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                  <feature.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
