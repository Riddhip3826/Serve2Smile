import { Outlet, Link } from "react-router";
import { Leaf, Menu, X, User as UserIcon } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAuth } from "../../context/AuthContext";

export function MainLayout() {
  const [isOpen, setIsOpen] = useState(false);
  const { currentUser, userProfile } = useAuth();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md">
        <div className="container mx-auto px-4 md:px-10 py-4 lg:py-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-serif font-bold text-2xl tracking-tight text-slate-800">
            <div className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden bg-white shadow-sm border border-slate-100 p-1">
               <img src="/src/assets/images/serve_to_smile_logo_1780656683936.png" className="w-full h-full object-cover rounded-full" alt="Serve2Smile Logo" />
            </div>
            Serve<span className="text-primary">2</span>Smile
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-bold text-muted-foreground uppercase tracking-widest">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <Link to="/donations" className="hover:text-primary transition-colors">Browse Food</Link>
            {currentUser && (
              <Link to="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link>
            )}
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-4">
            {currentUser ? (
              <>
                <Link to="/dashboard">
                  <Button className="rounded-full font-semibold shadow-lg shadow-primary/20 px-6">
                    Donate Food
                  </Button>
                </Link>
                <Link to="/profile" className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-primary p-2 border border-slate-100 rounded-full bg-slate-50 transition-colors">
                   <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-200">
                     <img 
                       src={userProfile?.avatarUrl || `https://api.dicebear.com/7.x/identicon/svg?seed=${currentUser.username}`} 
                       alt="Profile" 
                       className="w-full h-full object-cover"
                     />
                   </div>
                   <span className="pr-3 font-semibold">{currentUser.username}</span>
                </Link>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline" className="rounded-full border-primary text-primary font-semibold hover:bg-primary/5 px-6">
                    Sign In
                  </Button>
                </Link>
                <Link to="/login">
                  <Button className="rounded-full font-semibold shadow-lg shadow-primary/20 px-6">
                    Donate Food
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden p-2 text-foreground" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-b bg-background px-4 py-6 space-y-6 flex flex-col items-center"
            >
              <Link to="/" className="text-xs font-bold uppercase tracking-widest" onClick={() => setIsOpen(false)}>Home</Link>
              <Link to="/donations" className="text-xs font-bold uppercase tracking-widest" onClick={() => setIsOpen(false)}>Browse Food</Link>
              {currentUser && (
                  <Link to="/dashboard" className="text-xs font-bold uppercase tracking-widest" onClick={() => setIsOpen(false)}>Dashboard</Link>
              )}
              
              <div className="flex gap-4 w-full justify-center pt-2">
                {currentUser ? (
                  <>
                    <Link to="/profile" onClick={() => setIsOpen(false)}>
                      <Button variant="outline" className="rounded-full">Profile</Button>
                    </Link>
                    <Link to="/dashboard" onClick={() => setIsOpen(false)}>
                      <Button className="rounded-full">Donate Food</Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setIsOpen(false)}>
                      <Button variant="outline" className="rounded-full">Sign In</Button>
                    </Link>
                    <Link to="/login" onClick={() => setIsOpen(false)}>
                      <Button className="rounded-full">Donate Food</Button>
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 flex flex-col overflow-hidden">
        <Outlet />
      </main>

      <footer className="px-4 md:px-10 py-10 bg-white border-t border-border flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -z-10 transform translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        <div className="flex flex-col items-center md:items-start space-y-2">
           <Link to="/" className="flex items-center gap-2 font-serif font-bold text-xl tracking-tight text-slate-800">
             Serve<span className="text-secondary">2</span>Smile
           </Link>
           <span className="text-xs font-medium text-slate-500">Serve Food. Share Smiles.</span>
        </div>

        <div className="flex space-x-6 md:space-x-12 flex-wrap justify-center text-slate-400">
          <span className="font-bold tracking-tight text-sm uppercase">Global Impact</span>
          <span className="font-bold tracking-tight text-sm uppercase">Community</span>
          <span className="font-bold tracking-tight text-sm uppercase">Zero Waste</span>
        </div>
        <div className="text-xs text-slate-400">
           © 2026 Serve2Smile Inc.
        </div>
      </footer>
    </div>
  );
}
