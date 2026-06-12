import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { Mail, User, Lock, KeyRound } from "lucide-react";

export function LoginPage() {
  const [activeTab, setActiveTab] = useState("signin");
  const navigate = useNavigate();
  const { login } = useAuth();
  
  // Sign In State
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Sign Up State
  const [signupEmail, setSignupEmail] = useState("");
  const [signupOtp, setSignupOtp] = useState("");
  const [signupUsername, setSignupUsername] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  
  const [signupStep, setSignupStep] = useState<"email" | "otp" | "details">("email");
  const [signupToken, setSignupToken] = useState("");
  const [signupLoading, setSignupLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername || !loginPassword) {
      toast.error("Please enter username and password");
      return;
    }
    
    setLoginLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUsername, password: loginPassword })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Login failed");
      
      await login(data.token, data.user.email, data.user.uid, data.user.username, data.user.avatarUrl);
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupEmail || !/^\S+@\S+\.\S+$/.test(signupEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }
    
    setSignupLoading(true);
    try {
      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: signupEmail })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to send OTP");
      
      toast.success("OTP sent! Check your email.");
      setSignupStep("otp");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setSignupLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupOtp) {
      toast.error("Please enter the OTP");
      return;
    }

    setSignupLoading(true);
    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: signupEmail, otp: signupOtp })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to verify OTP");

      setSignupToken(data.signupToken);
      toast.success("Email verified! Complete your profile.");
      setSignupStep("details");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setSignupLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupUsername || !signupPassword || !signupConfirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (signupPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setSignupLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          signupToken, 
          username: signupUsername, 
          password: signupPassword 
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Registration failed");

      await login(data.token, data.user.email, data.user.uid, data.user.username, data.user.avatarUrl);
      toast.success("Account created successfully!");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setSignupLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 relative overflow-hidden bg-slate-50/50">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -z-10 pointer-events-none translate-x-1/3 -translate-y-1/3"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[100px] -z-10 pointer-events-none -translate-x-1/3 translate-y-1/3"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-[420px]"
      >
        <div className="flex justify-center mb-6">
          <div className="h-16 w-16 bg-white border border-slate-100 shadow-sm rounded-full flex items-center justify-center p-1">
             <img src="/src/assets/images/serve_to_smile_logo_1780656683936.png" className="w-full h-full object-cover rounded-full" alt="Serve2Smile Logo" />
          </div>
        </div>
        
        <Card className="border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white/70 backdrop-blur-2xl">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <CardHeader className="text-center pb-0">
              <TabsList className="grid w-full grid-cols-2 mb-4 bg-slate-100/50 border border-slate-200/50 rounded-xl">
                <TabsTrigger value="signin" className="rounded-lg data-[state=active]:shadow-sm">Sign In</TabsTrigger>
                <TabsTrigger value="signup" className="rounded-lg data-[state=active]:shadow-sm">Sign Up</TabsTrigger>
              </TabsList>
            </CardHeader>
            
            <CardContent className="pt-4 pb-8 min-h-[320px]">
              {/* SIGN IN TAB */}
              <TabsContent value="signin" className="m-0 focus-visible:outline-none focus-visible:ring-0">
                <AnimatePresence mode="wait">
                  <motion.div
                    key="signin"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="text-center mb-6">
                      <CardTitle className="text-2xl font-serif text-slate-800">Welcome Back</CardTitle>
                      <CardDescription>Login to your account to continue</CardDescription>
                    </div>
                    <form onSubmit={handleLogin} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="login-username">Username</Label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <User className="h-4 w-4 text-slate-400" />
                          </div>
                          <Input 
                            id="login-username" 
                            placeholder="johndoe" 
                            required 
                            value={loginUsername}
                            onChange={(e) => setLoginUsername(e.target.value)}
                            className="bg-white/50 pl-10 h-11"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="login-password">Password</Label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Lock className="h-4 w-4 text-slate-400" />
                          </div>
                          <Input 
                            id="login-password" 
                            type="password" 
                            placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;" 
                            required 
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            className="bg-white/50 pl-10 h-11 font-medium tracking-widest"
                          />
                        </div>
                      </div>
                      <Button type="submit" className="w-full h-11 mt-4 shadow-md font-medium" disabled={loginLoading}>
                        {loginLoading ? "Signing in..." : "Sign In"}
                      </Button>
                    </form>
                  </motion.div>
                </AnimatePresence>
              </TabsContent>

              {/* SIGN UP TAB */}
              <TabsContent value="signup" className="m-0 focus-visible:outline-none focus-visible:ring-0">
                <AnimatePresence mode="wait">
                  {signupStep === "email" && (
                    <motion.div
                      key="signup-email"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="text-center mb-6">
                        <CardTitle className="text-2xl font-serif text-slate-800">Create Account</CardTitle>
                        <CardDescription>Join our platform today</CardDescription>
                      </div>
                      <form onSubmit={handleSendOtp} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="signup-email">Email Address</Label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Mail className="h-4 w-4 text-slate-400" />
                            </div>
                            <Input 
                              id="signup-email" 
                              type="email"
                              placeholder="you@email.com" 
                              required 
                              value={signupEmail}
                              onChange={(e) => setSignupEmail(e.target.value)}
                              className="bg-white/50 pl-10 h-11"
                            />
                          </div>
                        </div>
                        <Button type="submit" className="w-full h-11 mt-4 shadow-md font-medium" disabled={signupLoading}>
                          {signupLoading ? "Sending Code..." : "Continue with Email"}
                        </Button>
                      </form>
                    </motion.div>
                  )}

                  {signupStep === "otp" && (
                    <motion.div
                      key="signup-otp"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="text-center mb-6">
                        <CardTitle className="text-2xl font-serif text-slate-800">Verify Email</CardTitle>
                        <CardDescription>Enter the code sent to {signupEmail}</CardDescription>
                      </div>
                      <form onSubmit={handleVerifyOtp} className="space-y-4">
                        <div className="space-y-2 text-center">
                          <Input 
                            id="signup-otp" 
                            type="text"
                            placeholder="123456" 
                            required 
                            maxLength={6}
                            value={signupOtp}
                            onChange={(e) => setSignupOtp(e.target.value)}
                            className="bg-white/50 h-14 text-center tracking-[0.5em] text-xl font-mono"
                          />
                        </div>
                        <Button type="submit" className="w-full h-11 mt-4 shadow-md font-medium" disabled={signupLoading}>
                          {signupLoading ? "Verifying..." : "Verify Code"}
                        </Button>
                        <div className="text-center mt-2">
                          <Button variant="link" size="sm" type="button" onClick={() => {setSignupStep("email"); setSignupOtp("");}} className="text-xs text-muted-foreground">
                            Change email address
                          </Button>
                        </div>
                      </form>
                    </motion.div>
                  )}

                  {signupStep === "details" && (
                    <motion.div
                      key="signup-details"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="text-center mb-6">
                        <CardTitle className="text-2xl font-serif text-slate-800">Complete Profile</CardTitle>
                        <CardDescription>Choose a username and password</CardDescription>
                      </div>
                      <form onSubmit={handleRegister} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="reg-username">Username</Label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <User className="h-4 w-4 text-slate-400" />
                            </div>
                            <Input 
                              id="reg-username" 
                              placeholder="coolfoodsaver" 
                              required 
                              value={signupUsername}
                              onChange={(e) => setSignupUsername(e.target.value)}
                              className="bg-white/50 pl-10 h-11"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="reg-pass">Password</Label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Lock className="h-4 w-4 text-slate-400" />
                            </div>
                            <Input 
                              id="reg-pass" 
                              type="password"
                              placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;" 
                              required 
                              value={signupPassword}
                              onChange={(e) => setSignupPassword(e.target.value)}
                              className="bg-white/50 pl-10 h-11 font-medium tracking-widest"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="reg-confirm">Confirm Password</Label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <KeyRound className="h-4 w-4 text-slate-400" />
                            </div>
                            <Input 
                              id="reg-confirm" 
                              type="password"
                              placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;" 
                              required 
                              value={signupConfirmPassword}
                              onChange={(e) => setSignupConfirmPassword(e.target.value)}
                              className="bg-white/50 pl-10 h-11 font-medium tracking-widest"
                            />
                          </div>
                        </div>
                        <Button type="submit" className="w-full h-11 mt-4 shadow-md font-medium" disabled={signupLoading}>
                          {signupLoading ? "Creating account..." : "Complete Sign Up"}
                        </Button>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </TabsContent>
            </CardContent>
          </Tabs>

          {activeTab === "signin" && (
            <CardFooter className="flex justify-center border-t border-black/5 pt-4">
              <p className="text-xs text-muted-foreground text-center">
                Need an account? <button onClick={() => setActiveTab("signup")} className="text-primary font-medium hover:underline">Sign up</button>
              </p>
            </CardFooter>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
