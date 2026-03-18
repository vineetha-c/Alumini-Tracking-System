import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code2, Cpu, Rocket, Search, ExternalLink, Linkedin, Phone, Mail,
  MapPin, CheckCircle2, Briefcase, GraduationCap, X, Send, ChevronDown, ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface Partner {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  type: "software_developer" | "hardware_developer" | "startup";
  companyOrOrg: string;
  designation?: string | null;
  description: string;
  technologies: string;
  website?: string | null;
  linkedinUrl?: string | null;
  openToMentor: boolean;
  openToHire: boolean;
  location?: string | null;
  createdAt: string;
}

const TYPE_CONFIG = {
  software_developer: {
    label: "Software Developer",
    icon: Code2,
    color: "bg-blue-100 text-blue-700 border-blue-200",
    badgeColor: "bg-blue-50 text-blue-700",
    accent: "border-l-blue-500",
  },
  hardware_developer: {
    label: "Hardware Developer",
    icon: Cpu,
    color: "bg-amber-100 text-amber-700 border-amber-200",
    badgeColor: "bg-amber-50 text-amber-700",
    accent: "border-l-amber-500",
  },
  startup: {
    label: "Startup",
    icon: Rocket,
    color: "bg-emerald-100 text-emerald-700 border-emerald-200",
    badgeColor: "bg-emerald-50 text-emerald-700",
    accent: "border-l-emerald-500",
  },
};

function ContactModal({
  partner,
  onClose,
}: {
  partner: Partner;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState({ senderName: "", senderEmail: "", senderPhone: "", message: "" });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.senderName || !form.senderEmail || !form.message) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/partners/${partner.id}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to send message");
      toast({ title: "Message sent!", description: `Your message has been sent to ${partner.name}.` });
      onClose();
    } catch {
      toast({ title: "Failed to send message", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-foreground">Contact {partner.name}</h2>
            <p className="text-sm text-muted-foreground">{partner.companyOrOrg}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Your Name *</label>
              <Input
                placeholder="John Doe"
                value={form.senderName}
                onChange={e => setForm(f => ({ ...f, senderName: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Phone</label>
              <Input
                placeholder="9876543210"
                value={form.senderPhone}
                onChange={e => setForm(f => ({ ...f, senderPhone: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">Your Email *</label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={form.senderEmail}
              onChange={e => setForm(f => ({ ...f, senderEmail: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">Message *</label>
            <Textarea
              placeholder="Hi! I'm a CSE student interested in learning more about your work in AI/ML. Could we connect?"
              rows={4}
              value={form.message}
              onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
            />
          </div>
          <Button type="submit" className="w-full rounded-xl" disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2"><span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> Sending...</span>
            ) : (
              <span className="flex items-center gap-2"><Send className="w-4 h-4" /> Send Message</span>
            )}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}

function PartnerCard({ partner, onContact }: { partner: Partner; onContact: () => void }) {
  const config = TYPE_CONFIG[partner.type];
  const Icon = config.icon;
  const [expanded, setExpanded] = useState(false);
  const techs = partner.technologies.split(",").map(t => t.trim()).filter(Boolean);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`h-full border-l-4 ${config.accent} hover:shadow-lg transition-all duration-200 bg-white`}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl border ${config.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-foreground text-base leading-tight">{partner.name}</h3>
                <p className="text-sm text-muted-foreground">{partner.designation || partner.companyOrOrg}</p>
                <p className="text-xs text-muted-foreground font-medium">{partner.companyOrOrg}</p>
              </div>
            </div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${config.color} shrink-0`}>
              {config.label}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className={`text-sm text-muted-foreground leading-relaxed ${expanded ? "" : "line-clamp-2"}`}>
            {partner.description}
          </p>
          {partner.description.length > 100 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-primary font-medium flex items-center gap-1 hover:underline"
            >
              {expanded ? <><ChevronUp className="w-3 h-3" /> Show less</> : <><ChevronDown className="w-3 h-3" /> Read more</>}
            </button>
          )}

          {/* Technologies */}
          <div className="flex flex-wrap gap-1.5">
            {techs.slice(0, 4).map(tech => (
              <span key={tech} className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground font-medium">
                {tech}
              </span>
            ))}
            {techs.length > 4 && (
              <span className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground font-medium">
                +{techs.length - 4} more
              </span>
            )}
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            {partner.openToMentor && (
              <Badge variant="outline" className="text-xs text-green-700 border-green-300 bg-green-50 gap-1">
                <GraduationCap className="w-3 h-3" /> Open to Mentor
              </Badge>
            )}
            {partner.openToHire && (
              <Badge variant="outline" className="text-xs text-blue-700 border-blue-300 bg-blue-50 gap-1">
                <Briefcase className="w-3 h-3" /> Hiring
              </Badge>
            )}
          </div>

          {/* Location & links */}
          <div className="flex items-center justify-between pt-1 border-t border-border/50">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              {partner.location && (
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{partner.location}</span>
              )}
              {partner.website && (
                <a href={partner.website} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {partner.linkedinUrl && (
                <a href={partner.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 transition-colors">
                  <Linkedin className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            <Button
              size="sm"
              className="rounded-full text-xs px-4 h-8 shadow-sm"
              onClick={onContact}
            >
              <Mail className="w-3 h-3 mr-1.5" /> Connect
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function RegisterPartnerModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", phone: "", type: "software_developer", companyOrOrg: "",
    designation: "", description: "", technologies: "", website: "", linkedinUrl: "",
    openToMentor: true, openToHire: false, location: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.email || !form.companyOrOrg || !form.description || !form.technologies) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/partners/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.status === 409) throw new Error("Email already registered");
      if (!res.ok) throw new Error("Registration failed");
      toast({ title: "Registered successfully!", description: "Your profile is now live on the Connect page." });
      onSuccess();
      onClose();
    } catch (err: unknown) {
      toast({ title: (err as Error).message || "Registration failed", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-bold">Join as Industry Partner</h2>
            <p className="text-sm text-muted-foreground">List yourself to connect with students</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full"><X className="w-5 h-5" /></Button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Full Name *</label>
              <Input placeholder="Your name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Email *</label>
              <Input type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Phone</label>
              <Input placeholder="9876543210" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Type *</label>
              <select
                className="w-full h-10 border border-input rounded-md px-3 text-sm bg-background"
                value={form.type}
                onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              >
                <option value="software_developer">Software Developer</option>
                <option value="hardware_developer">Hardware Developer</option>
                <option value="startup">Startup</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Company / Organization *</label>
              <Input placeholder="Your company" value={form.companyOrOrg} onChange={e => setForm(f => ({ ...f, companyOrOrg: e.target.value }))} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Designation</label>
              <Input placeholder="e.g. Senior Engineer" value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Location</label>
              <Input placeholder="City, State" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Website</label>
              <Input placeholder="https://yoursite.com" value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">LinkedIn URL</label>
            <Input placeholder="https://linkedin.com/in/yourname" value={form.linkedinUrl} onChange={e => setForm(f => ({ ...f, linkedinUrl: e.target.value }))} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Technologies / Skills (comma-separated) *</label>
            <Input placeholder="React, Python, AWS, Machine Learning..." value={form.technologies} onChange={e => setForm(f => ({ ...f, technologies: e.target.value }))} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">About You / Your Work *</label>
            <Textarea
              placeholder="Tell students about your experience, what you do, and how you can help them..."
              rows={3}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.openToMentor} onChange={e => setForm(f => ({ ...f, openToMentor: e.target.checked }))} className="w-4 h-4 accent-primary" />
              <span className="text-sm font-medium">Open to Mentoring</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.openToHire} onChange={e => setForm(f => ({ ...f, openToHire: e.target.checked }))} className="w-4 h-4 accent-primary" />
              <span className="text-sm font-medium">Open to Hiring</span>
            </label>
          </div>
          <Button type="submit" className="w-full rounded-xl" disabled={loading}>
            {loading ? "Registering..." : "Register as Industry Partner"}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}

const FILTER_TABS = [
  { key: "", label: "All", icon: null },
  { key: "software_developer", label: "Software Developers", icon: Code2 },
  { key: "hardware_developer", label: "Hardware Developers", icon: Cpu },
  { key: "startup", label: "Startups", icon: Rocket },
];

export default function ConnectPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [mentorOnly, setMentorOnly] = useState(false);
  const [hiringOnly, setHiringOnly] = useState(false);
  const [contactPartner, setContactPartner] = useState<Partner | null>(null);
  const [showRegister, setShowRegister] = useState(false);

  async function fetchPartners() {
    setLoading(true);
    const params = new URLSearchParams();
    if (typeFilter) params.set("type", typeFilter);
    if (search) params.set("search", search);
    if (mentorOnly) params.set("openToMentor", "true");
    if (hiringOnly) params.set("openToHire", "true");
    try {
      const res = await fetch(`/api/partners?${params}`);
      const data = await res.json();
      setPartners(data.partners || []);
    } catch {
      setPartners([]);
    } finally {
      setLoading(false);
    }
  }

  useState(() => { fetchPartners(); });

  // re-fetch when filters change
  const [prevDeps, setPrevDeps] = useState({ search, typeFilter, mentorOnly, hiringOnly });
  if (prevDeps.search !== search || prevDeps.typeFilter !== typeFilter || prevDeps.mentorOnly !== mentorOnly || prevDeps.hiringOnly !== hiringOnly) {
    setPrevDeps({ search, typeFilter, mentorOnly, hiringOnly });
    fetchPartners();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Hero */}
      <section className="bg-gradient-to-r from-slate-900 to-slate-700 text-white py-16 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-sm font-medium px-4 py-1.5 rounded-full mb-6"
          >
            <Rocket className="w-4 h-4" />
            Industry Connect
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight"
          >
            Connect with <span className="text-blue-400">Developers</span>,{" "}
            <span className="text-amber-400">Hardware Experts</span> &{" "}
            <span className="text-emerald-400">Startups</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-slate-300 text-lg max-w-2xl mx-auto mb-8"
          >
            Browse industry professionals open to mentoring, hiring, and collaborating with students. Reach out directly — it's completely free.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-6 flex-wrap text-sm text-slate-300"
          >
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-400" /> Free to contact</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-400" /> Real industry professionals</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-400" /> Mentorship & hiring</span>
          </motion.div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="sticky top-16 z-30 bg-white border-b shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {FILTER_TABS.map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setTypeFilter(tab.key)}
                    className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all border ${
                      typeFilter === tab.key
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
                    }`}
                  >
                    {Icon && <Icon className="w-3.5 h-3.5" />}
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search by name, tech..."
                  className="pl-9 h-9 rounded-full"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <Button
                size="sm"
                variant={mentorOnly ? "default" : "outline"}
                className="rounded-full h-9 text-xs"
                onClick={() => setMentorOnly(!mentorOnly)}
              >
                <GraduationCap className="w-3.5 h-3.5 mr-1" /> Mentor
              </Button>
              <Button
                size="sm"
                variant={hiringOnly ? "default" : "outline"}
                className="rounded-full h-9 text-xs"
                onClick={() => setHiringOnly(!hiringOnly)}
              >
                <Briefcase className="w-3.5 h-3.5 mr-1" /> Hiring
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Partners Grid */}
      <main className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-foreground">
              {loading ? "Loading..." : `${partners.length} Partner${partners.length !== 1 ? "s" : ""} Found`}
            </h2>
            <p className="text-sm text-muted-foreground">Click "Connect" on any card to send them a message</p>
          </div>
          <Button
            onClick={() => setShowRegister(true)}
            variant="outline"
            className="rounded-full gap-2 shadow-sm"
          >
            <Rocket className="w-4 h-4" />
            Join as Partner
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : partners.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No partners found</h3>
            <p className="text-muted-foreground text-sm mb-6">Try adjusting your filters or search terms.</p>
            <Button onClick={() => { setSearch(""); setTypeFilter(""); setMentorOnly(false); setHiringOnly(false); }} variant="outline" className="rounded-full">
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {partners.map(partner => (
              <PartnerCard key={partner.id} partner={partner} onContact={() => setContactPartner(partner)} />
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      <AnimatePresence>
        {contactPartner && (
          <ContactModal partner={contactPartner} onClose={() => setContactPartner(null)} />
        )}
        {showRegister && (
          <RegisterPartnerModal
            onClose={() => setShowRegister(false)}
            onSuccess={fetchPartners}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
