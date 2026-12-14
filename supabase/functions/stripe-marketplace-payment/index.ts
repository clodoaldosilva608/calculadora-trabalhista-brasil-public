import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[MARKETPLACE-PAYMENT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;
    if (!user?.email) throw new Error("User not authenticated");
    logStep("User authenticated", { userId: user.id });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    const {
      amount, // in centavos (e.g. 50000 = R$500)
      lawyerConnectAccountId,
      serviceDescription,
      caseId,
    } = await req.json();

    if (!amount || !lawyerConnectAccountId) {
      throw new Error("Missing required fields: amount, lawyerConnectAccountId");
    }

    // Platform fee: 20%
    const platformFee = Math.round(amount * 0.20);

    logStep("Creating payment intent", {
      amount,
      platformFee,
      lawyerReceives: amount - platformFee,
    });

    const origin = req.headers.get("origin") || "https://rescisaotrabalhista.lovable.app";

    // Create Checkout Session with split payment
    const session = await stripe.checkout.sessions.create({
      customer_email: user.email,
      line_items: [
        {
          price_data: {
            currency: "brl",
            product_data: {
              name: serviceDescription || "Consulta Jurídica",
              description: `Caso #${caseId?.slice(0, 8) || "N/A"}`,
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      payment_intent_data: {
        application_fee_amount: platformFee,
        transfer_data: {
          destination: lawyerConnectAccountId,
        },
        metadata: {
          userId: user.id,
          caseId: caseId || "",
          serviceDescription: serviceDescription || "",
        },
      },
      success_url: `${origin}/dashboard?payment=success`,
      cancel_url: `${origin}/marketplace?payment=canceled`,
    });

    logStep("Checkout session created", {
      sessionId: session.id,
      amount,
      platformFee,
      lawyerReceives: amount - platformFee,
    });

    return new Response(
      JSON.stringify({
        url: session.url,
        sessionId: session.id,
        breakdown: {
          total: amount,
          platformFee,
          lawyerReceives: amount - platformFee,
        },
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: msg });
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
