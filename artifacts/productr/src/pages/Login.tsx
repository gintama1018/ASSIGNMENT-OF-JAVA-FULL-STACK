import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { useSendOtp, useVerifyOtp } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

export default function Login() {
  const [_, setLocation] = useLocation();
  const [identifier, setIdentifier] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(0);

  const sendOtp = useSendOtp();
  const verifyOtp = useVerifyOtp();

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier) {
      toast.error("Please enter your email or phone number");
      return;
    }
    
    sendOtp.mutate(
      { data: { identifier } },
      {
        onSuccess: () => {
          setStep("otp");
          setCountdown(20);
          toast.success("OTP sent successfully");
        },
        onError: () => {
          toast.error("Failed to send OTP");
        }
      }
    );
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error("Please enter a valid OTP");
      return;
    }

    verifyOtp.mutate(
      { data: { identifier, otp } },
      {
        onSuccess: () => {
          toast.success("Logged in successfully");
          setLocation("/");
        },
        onError: () => {
          toast.error("Invalid OTP");
        }
      }
    );
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-background">
      {/* Left side - Decorative */}
      <div className="hidden md:flex w-1/2 relative bg-primary/10 overflow-hidden">
        <img 
          src="/login-bg.png" 
          alt="Abstract decorative background" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-primary/20 mix-blend-multiply" />
        <div className="relative z-10 w-full flex items-center justify-center p-12">
          <div className="bg-orange-500 rounded-2xl p-8 shadow-2xl max-w-sm w-full transform -rotate-2 hover:rotate-0 transition-transform duration-300">
            <div className="aspect-square bg-orange-600/50 rounded-xl flex items-center justify-center mb-6">
              {/* Abstract runner silhouette representation */}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-32 h-32 text-white" strokeWidth="1.5">
                <path d="M13.5 4.5L12 9l-3.5-1M12 9l2.5 5 4.5 1M12 9l-3 4-2 7M14.5 14l-1 7" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="15.5" cy="3.5" r="1.5" />
              </svg>
            </div>
            <h2 className="text-white text-2xl font-bold mb-2">Manage products with ease</h2>
            <p className="text-white/80">Everything you need to keep your inventory perfectly synchronized.</p>
          </div>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 lg:p-16 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Login to your Productr Account
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {step === "email" 
                ? "Enter your email or phone to get started" 
                : `We've sent a code to ${identifier}`}
            </p>
          </div>

          {step === "email" ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="identifier">Email or Phone number</Label>
                <Input
                  id="identifier"
                  type="text"
                  placeholder="name@example.com or +1234567890"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="h-12"
                  autoFocus
                />
              </div>
              <Button 
                type="submit" 
                className="w-full h-12 text-base font-semibold"
                disabled={sendOtp.isPending}
              >
                {sendOtp.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                Login
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="space-y-4">
                <Label className="text-center block">Enter your OTP</Label>
                <div className="flex justify-center">
                  <InputOTP
                    maxLength={6}
                    value={otp}
                    onChange={(val) => setOtp(val)}
                    autoFocus
                    containerClassName="gap-2"
                  >
                    <InputOTPGroup>
                      {[...Array(6)].map((_, i) => (
                        <InputOTPSlot key={i} index={i} className="h-12 w-12 text-lg border-muted-foreground/20" />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </div>
              </div>
              
              <Button 
                type="submit" 
                className="w-full h-12 text-base font-semibold"
                disabled={verifyOtp.isPending || otp.length !== 6}
              >
                {verifyOtp.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                Verify OTP
              </Button>

              <div className="text-center text-sm text-muted-foreground">
                {countdown > 0 ? (
                  <span>Didn't receive OTP? Resend in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      sendOtp.mutate({ data: { identifier } });
                      setCountdown(20);
                    }}
                    className="text-primary font-medium hover:underline focus:outline-none"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
