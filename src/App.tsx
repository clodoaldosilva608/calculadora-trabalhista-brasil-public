import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider } from "@/hooks/useAuth";
import { PremiumProvider } from "@/hooks/usePremium";
import { UpgradeModal } from "@/components/premium/UpgradeModal";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import PoliticaPrivacidade from "./pages/PoliticaPrivacidade";
import TermosUso from "./pages/TermosUso";
import SobreNos from "./pages/SobreNos";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Blog from "./pages/Blog";
import BlogArticle from "./pages/BlogArticle";
import Marketplace from "./pages/Marketplace";
import Pricing from "./pages/Pricing";
import VerificarCalculo from "./pages/VerificarCalculo";
import { RescisaoSEOPage } from "./pages/RescisaoSEOPage";
import { CookieBanner } from "./components/lgpd/CookieBanner";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <PremiumProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
            <UpgradeModal />
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogArticle />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/verificar/:id" element={<VerificarCalculo />} />
                <Route path="/politica-privacidade" element={<PoliticaPrivacidade />} />
                <Route path="/termos-uso" element={<TermosUso />} />
                <Route path="/sobre" element={<SobreNos />} />
                {/* SEO Pages */}
                <Route path="/rescisao-sem-justa-causa" element={<RescisaoSEOPage tipo="rescisao-sem-justa-causa" />} />
                <Route path="/rescisao-justa-causa" element={<RescisaoSEOPage tipo="rescisao-justa-causa" />} />
                <Route path="/pedido-demissao" element={<RescisaoSEOPage tipo="pedido-demissao" />} />
                <Route path="/acordo-mutuo" element={<RescisaoSEOPage tipo="acordo-mutuo" />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
            <CookieBanner />
          </TooltipProvider>
        </PremiumProvider>
      </AuthProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
