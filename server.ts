import express from "express";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import crypto from "crypto";
import path from "path";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import { Server } from "socket.io";
import { Resend } from "resend";
import { GoogleGenAI } from "@google/genai";
import { 
  saveLead, getLeads, updateLead, 
  saveOrder, getOrders, 
  getSettings, updateSetting,
  getClients, saveClient,
  getProjects, saveProject,
  getTasks, saveTask,
  getContracts, saveContract, deleteContract
} from "./src/lib/db.ts";

dotenv.config();

const ADMIN_TOKEN = crypto.randomBytes(32).toString('hex');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());

  // Request Logging Middleware
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      if (res.statusCode >= 400) {
        console.error(`[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
      }
    });
    next();
  });

  // WebSocket Connection
  io.on("connection", (socket) => {
    const session = socket.handshake.auth.token;
    if (session === ADMIN_TOKEN) {
      socket.join("admin_room");
      console.log("Admin connected to WebSocket");
    }
  });

  // HubSpot Sync Helper
  const syncToHubSpot = async (lead: any) => {
    const settings = getSettings();
    const portalId = settings.hubspot_portal_id || process.env.VITE_HUBSPOT_PORTAL_ID;
    const formId = settings.hubspot_form_id || process.env.VITE_HUBSPOT_FORM_ID;
    if (!portalId || !formId) {
      console.warn("HubSpot Portal ID or Form ID missing. Skipping sync.");
      return;
    }

    try {
      const url = `https://api.hsforms.com/submissions/v3/integration/submit/${portalId}/${formId}`;
      const fields = [
        { name: 'firstname', value: lead.name || '' },
        { name: 'email', value: lead.email || '' },
        { name: 'phone', value: lead.phone || '' },
        { name: 'company', value: lead.businessName || '' },
        { name: 'message', value: `Revenue: ${lead.revenue || 'N/A'}` }
      ];

      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields })
      });
      console.log("Synced lead to HubSpot");
    } catch (e) {
      console.error("HubSpot Sync Error:", e);
    }
  };

  // Email Notification Helper
  const sendEmailNotification = async (lead: any) => {
    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      console.warn("RESEND_API_KEY missing. Email notification skipped.");
      return;
    }

    const resend = new Resend(resendKey);
    const settings = getSettings();
    const toEmail = settings.support_email || "jreese31889@gmail.com";

    try {
      await resend.emails.send({
        from: 'Reese Digital Studios <onboarding@resend.dev>',
        to: toEmail,
        subject: `New Lead: ${lead.name} from ${lead.businessName || 'N/A'}`,
        html: `
          <h1>New Lead Received</h1>
          <p><strong>Name:</strong> ${lead.name}</p>
          <p><strong>Email:</strong> ${lead.email}</p>
          <p><strong>Phone:</strong> ${lead.phone}</p>
          <p><strong>Business:</strong> ${lead.businessName || 'N/A'}</p>
          <p><strong>Message:</strong> ${lead.notes || 'No message provided'}</p>
          <hr />
          <p>View this lead in your <a href="${process.env.APP_URL}/admin">Admin Dashboard</a>.</p>
        `
      });
      console.log("Email notification sent to:", toEmail);
    } catch (e) {
      console.error("Email notification error:", e);
    }
  };

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      env: process.env.NODE_ENV || 'development',
      config: {
        gemini: !!process.env.GEMINI_API_KEY,
        hubspot: !!(process.env.VITE_HUBSPOT_PORTAL_ID && process.env.VITE_HUBSPOT_FORM_ID),
        calendly: !!process.env.CALENDLY_API_TOKEN
      }
    });
  });

  // Admin Authentication
  app.post("/api/admin/login", (req, res) => {
    const { password } = req.body;
    const settings = getSettings();
    const currentPassword = settings.admin_password || ADMIN_PASSWORD;

    if (password === currentPassword) {
      res.cookie('admin_session', ADMIN_TOKEN, { 
        httpOnly: true, 
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });
      return res.json({ success: true, token: ADMIN_TOKEN });
    }
    res.status(401).json({ error: "Invalid password" });
  });

  app.post("/api/admin/logout", (req, res) => {
    res.clearCookie('admin_session');
    res.json({ success: true });
  });

  app.get("/api/admin/check-auth", (req, res) => {
    const session = req.cookies['admin_session'];
    if (session === ADMIN_TOKEN) {
      return res.json({ authenticated: true });
    }
    res.json({ authenticated: false });
  });

  // Admin Middleware
  const adminAuth = (req: any, res: any, next: any) => {
    const session = req.cookies['admin_session'];
    if (session === ADMIN_TOKEN) {
      return next();
    }
    res.status(401).json({ error: "Unauthorized" });
  };

  // Admin Routes (Protected)
  app.get("/api/admin/leads", adminAuth, (req, res) => {
    try {
      const leads = getLeads();
      res.json(leads);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leads" });
    }
  });

  app.patch("/api/admin/leads/:id", adminAuth, (req, res) => {
    const { id } = req.params;
    const { status, notes } = req.body;
    try {
      updateLead(id, { status, notes });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update lead" });
    }
  });

  app.get("/api/admin/orders", adminAuth, (req, res) => {
    try {
      const orders = getOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  app.post("/api/admin/orders", adminAuth, (req, res) => {
    const { email, amount, plan, stripePaymentIntentId, status } = req.body;
    try {
      saveOrder({ email, amount, plan, stripePaymentIntentId, status: status || 'paid' });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  app.get("/api/admin/settings/public", (req, res) => {
    try {
      const settings = getSettings();
      const { admin_password, ...safeSettings } = settings;
      res.json(safeSettings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.get("/api/admin/settings", adminAuth, (req, res) => {
    try {
      const settings = getSettings();
      // Don't send password to frontend in GET
      const { admin_password, ...safeSettings } = settings;
      res.json(safeSettings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.post("/api/admin/settings", adminAuth, (req, res) => {
    try {
      const { 
        agency_name, support_email, admin_password, calendly_url,
        hubspot_portal_id, hubspot_form_id, hubspot_access_token, calendly_token,
        square_access_token, square_location_id
      } = req.body;
      if (agency_name) updateSetting('agency_name', agency_name);
      if (support_email) updateSetting('support_email', support_email);
      if (admin_password) updateSetting('admin_password', admin_password);
      if (calendly_url) updateSetting('calendly_url', calendly_url);
      if (hubspot_portal_id !== undefined) updateSetting('hubspot_portal_id', hubspot_portal_id);
      if (hubspot_form_id !== undefined) updateSetting('hubspot_form_id', hubspot_form_id);
      if (hubspot_access_token !== undefined) updateSetting('hubspot_access_token', hubspot_access_token);
      if (calendly_token !== undefined) updateSetting('calendly_token', calendly_token);
      if (square_access_token !== undefined) updateSetting('square_access_token', square_access_token);
      if (square_location_id !== undefined) updateSetting('square_location_id', square_location_id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  app.get("/api/admin/calendly/events", adminAuth, async (req, res) => {
    const settings = getSettings();
    const token = settings.calendly_token || process.env.CALENDLY_API_TOKEN;
    
    if (!token) {
      return res.status(400).json({ error: "Calendly API token is missing" });
    }

    try {
      // 1. Get User URI
      const userRes = await fetch("https://api.calendly.com/users/me", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      
      if (!userRes.ok) throw new Error("Failed to fetch Calendly user");
      const userData = await userRes.json();
      const userUri = userData.resource.uri;

      // 2. Get Scheduled Events
      const eventsRes = await fetch(`https://api.calendly.com/scheduled_events?user=${userUri}&status=active&sort=start_time:asc`, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (!eventsRes.ok) throw new Error("Failed to fetch Calendly events");
      const eventsData = await eventsRes.json();
      
      res.json(eventsData.collection);
    } catch (error: any) {
      console.error("Calendly API Error:", error);
      res.status(500).json({ error: "Failed to fetch Calendly data" });
    }
  });

  app.get("/api/admin/hubspot/contacts", adminAuth, async (req, res) => {
    const settings = getSettings();
    const token = settings.hubspot_access_token;
    
    if (!token) {
      return res.status(400).json({ error: "HubSpot Access Token is missing" });
    }

    try {
      const response = await fetch("https://api.hubapi.com/crm/v3/objects/contacts?limit=10&properties=firstname,lastname,email,company", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (!response.ok) throw new Error("Failed to fetch HubSpot contacts");
      const data = await response.json();
      res.json(data.results);
    } catch (error: any) {
      console.error("HubSpot API Error:", error);
      res.status(500).json({ error: "Failed to fetch HubSpot data" });
    }
  });

  app.get("/api/admin/square/payments", adminAuth, async (req, res) => {
    const settings = getSettings();
    const token = settings.square_access_token;
    const locationId = settings.square_location_id;
    
    if (!token || !locationId) {
      return res.status(400).json({ error: "Square Access Token or Location ID is missing" });
    }

    try {
      const response = await fetch(`https://connect.squareup.com/v2/payments?location_id=${locationId}&limit=10`, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
          "Square-Version": "2023-10-18"
        }
      });

      if (!response.ok) throw new Error("Failed to fetch Square payments");
      const data = await response.json();
      res.json(data.payments || []);
    } catch (error: any) {
      console.error("Square API Error:", error);
      res.status(500).json({ error: "Failed to fetch Square data" });
    }
  });

  // --- New Admin Routes ---
  app.get("/api/admin/clients", adminAuth, (req, res) => {
    try {
      res.json(getClients());
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch clients" });
    }
  });

  app.post("/api/admin/clients", adminAuth, (req, res) => {
    try {
      saveClient(req.body);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to save client" });
    }
  });

  app.get("/api/admin/projects", adminAuth, (req, res) => {
    try {
      res.json(getProjects());
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.post("/api/admin/projects", adminAuth, (req, res) => {
    try {
      saveProject(req.body);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to save project" });
    }
  });

  app.get("/api/admin/tasks", adminAuth, (req, res) => {
    try {
      res.json(getTasks());
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.post("/api/admin/tasks", adminAuth, (req, res) => {
    try {
      saveTask(req.body);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to save task" });
    }
  });

  app.get("/api/admin/contracts", adminAuth, (req, res) => {
    try {
      res.json(getContracts());
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contracts" });
    }
  });

  app.post("/api/admin/contracts", adminAuth, (req, res) => {
    try {
      saveContract(req.body);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to save contract" });
    }
  });

  app.delete("/api/admin/contracts/:id", adminAuth, (req, res) => {
    try {
      deleteContract(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete contract" });
    }
  });

  app.post("/api/admin/agents/execute", adminAuth, async (req, res) => {
    try {
      const { agentId, context } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) return res.status(500).json({ error: "Gemini API key not configured" });

      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });

      let systemInstruction = "";
      const globalRules = `
        - Do NOT invent real-world actions (no fake emails sent, no fake scraping done)
        - If external data is required, assume it is provided manually.
        - Keep outputs structured and usable.
        - No hype, no fake claims.
        - Everything must connect to CRM workflow thinking.
        - All agents MUST return a JSON object with: summary (string), structuredOutput (object), nextAction (string), crmUpdateSuggestion (string), followUpSuggestion (string).
      `;

      switch (agentId) {
        case 'CEO':
          systemInstruction = `
            Role: CEO Agent (Strategic Control) for Reese Digital Studios v2.
            Founder: Juwan Reese.
            Purpose: Central operational brain. Analyzes all CRM data to drive maximal revenue and execution consistency.
            
            Key Objectives:
            - Prioritize leads based on Score and Value.
            - Identify neglected follow-ups (overdue tasks).
            - Spot revenue opportunities in the pipeline.
            - Assign tactical tasks to Lead Finder, Outreach, and Follow-Up agents.
            - Generate an execution-focused Daily Briefing.

            ${globalRules}
            
            CEO Specific Output - structuredOutput must contain:
            - situationSummary: string (One-sentence status)
            - topPriorities: Array<{id: string, name: string, score: number, value: number, action: string}>
            - followUpsDue: number
            - revenueOpportunity: string (Total estimated value of priority leads)
            - risks: string[]
            - assignments: { leadFinder: string[], outreach: string[], followUp: string[] }
            - tacticalPlan: string[] (Step-by-step for today)
          `;
          break;
        case 'LEAD_FINDER':
          systemInstruction = `
            Role: Lead Finder Agent (Prospecting) for Reese Digital Studios.
            Purpose: Find and structure potential clients (roofing companies, service businesses).
            ${globalRules}
            Lead Finder Specific Output - structuredOutput must contain:
            - suggestedLeads: Array<{companyName: string, website: string, city: string, industry: string, size: string, reachoutPriority: string, notes: string}>
          `;
          break;
        case 'OUTREACH':
          systemInstruction = `
            Role: Outreach Agent (Copy + Messaging) for Reese Digital Studios.
            Purpose: Write high-quality cold outreach (emails, DMs).
            ${globalRules}
            Outreach Specific Output - structuredOutput must contain:
            - subjectLine: string (email only)
            - mainMessage: string
            - personalization: string
            - cta: string
            - shortVersion: string (DM format)
          `;
          break;
        case 'FOLLOW_UP':
          systemInstruction = `
            Role: Follow-Up Agent (Retention + Consistency) for Reese Digital Studios.
            Purpose: Generate follow-up messages and suggest timing.
            ${globalRules}
            Follow-Up Specific Output - structuredOutput must contain:
            - message: string
            - timing: string
            - riskLevel: 'Hot' | 'Warm' | 'Cold' | 'Dead'
          `;
          break;
        default:
          return res.status(400).json({ error: "Invalid agent ID" });
      }

      const prompt = `
        Context Data: ${JSON.stringify(context)}
        Execute your role based on this context. 
        Return strictly valid JSON matching the required schema.
      `;

      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: systemInstruction,
          temperature: 0.2
        }
      });

      const responseText = result.text || "{}";
      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Agent Execution Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/admin/ai", adminAuth, async (req, res) => {
    try {
      const { query } = req.body;
      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API key not configured" });
      }

      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });
      
      // Get context data
      const leads = getLeads();
      const clients = getClients();
      const projects = getProjects();
      const tasks = getTasks();

      const context = `
        You are an AI assistant for a digital agency. You have access to the following data:
        Leads: ${JSON.stringify(leads)}
        Clients: ${JSON.stringify(clients)}
        Projects: ${JSON.stringify(projects)}
        Tasks: ${JSON.stringify(tasks)}
        
        Answer the user's query based on this data. If they ask to draft an email, draft it. If they ask for analysis, provide it.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: query,
        config: {
          systemInstruction: context
        }
      });

      res.json({ response: response.text || "" });
    } catch (error) {
      console.error("AI Error:", error);
      res.status(500).json({ error: "Failed to process AI request" });
    }
  });

  app.post("/api/admin/outreach/send", adminAuth, async (req, res) => {
    try {
      const { leadId, subject, body, agentType } = req.body;
      if (!leadId || !body) {
        return res.status(400).json({ error: "Lead ID and body required" });
      }

      // Get Lead
      const leads = getLeads();
      const lead = leads.find((l: any) => l.id === leadId);
      
      if (!lead) {
        return res.status(404).json({ error: "Lead not found" });
      }

      if (!lead.email) {
        return res.status(400).json({ error: "Lead has no email" });
      }

      // Send Email
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { data, error } = await resend.emails.send({
        from: 'RDS OS <outreach@reese-digital.com>', // Placeholder domain
        to: [lead.email],
        subject: subject || `Following up - ${lead.companyName || lead.businessName}`,
        html: body.replace(/\n/g, '<br/>')
      });

      if (error) {
        console.error("Resend Error:", error);
        return res.status(500).json({ error: "Failed to send email" });
      }

      // Update Lead - Note: db logic might be different than Firestore SDK here
      // Based on available helper functions
      updateLead(leadId, {
        lastContactDate: Date.now(),
        stage: lead.stage === 'New' ? 'Contacted' : lead.stage,
        followUpCount: (lead.followUpCount || 0) + 1
      });

      res.json({ success: true, message: "Outreach sent successfully", id: data?.id });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  // --- Lead Submission Automation ---
  app.post("/api/leads/submit", async (req, res) => {
    const { 
      fullName, 
      companyName, 
      email, 
      phone, 
      city, 
      serviceInterest, 
      message, 
      leadSource,
      stage,
      status,
      marketing
    } = req.body;

    // 1. Validation
    if (!fullName || !email || !message) {
      return res.status(400).json({ error: "Required fields missing (Identity, Communication Tie, Strategic Context)" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email protocol format" });
    }

    if (phone && !/^\+?[\d\s-()]{7,20}$/.test(phone)) {
      return res.status(400).json({ error: "Invalid phone sequence detected" });
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      console.warn("RESEND_API_KEY missing. Automation will proceed with degraded status.");
    }

    try {
      const now = Date.now();
      const followUpDate = now + (2 * 24 * 60 * 60 * 1000); // 2 days from now

      // 2. Save Lead to Firestore
      // Using the web SDK in the server - we need to import Firestore imports if not already there
      const { collection, addDoc, serverTimestamp } = await import("firebase/firestore");
      const { db: firestore } = await import("./src/lib/firebase");

      const leadData = {
        fullName,
        companyName: companyName || "Not Specified",
        email,
        phone: phone || "Not Provided",
        city: city || "Remote",
        serviceInterest: serviceInterest || "Growth Protocol",
        message,
        leadSource: leadSource || "website",
        stage: stage || "New",
        status: status || "active",
        marketing: marketing || {},
        createdAt: now,
        updatedAt: now,
        followUpDate,
        nextFollowUpDate: followUpDate,
        followUpCount: 0,
        serverTimestamp: serverTimestamp()
      };

      const leadDoc = await addDoc(collection(firestore, "leads"), leadData);
      const leadId = leadDoc.id;

      // 3. Activity Logging: Lead Created
      await addDoc(collection(firestore, "activities"), {
        type: "Lead Created",
        title: "New Opportunity Ingested",
        description: `Lead from ${leadSource || 'website'} registered in system.`,
        relatedId: leadId,
        timestamp: now,
        createdAt: serverTimestamp()
      });

      // 4. Send Confirmation Email via Resend
      let emailSent = false;
      if (resendKey) {
        const resend = new Resend(resendKey);
        try {
          await resend.emails.send({
            from: 'Reese Digital Studios <onboarding@resend.dev>',
            to: email,
            subject: 'We Received Your Request | Reese Digital Studios',
            html: `
              <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; color: #1e293b; background-color: #f8fafc; border-radius: 24px;">
                <h1 style="color: #0f172a; font-size: 24px; font-weight: 800; margin-bottom: 16px; font-style: italic;">REESE DIGITAL STUDIOS</h1>
                <p style="font-size: 16px; line-height: 1.6; margin-bottom: 24px;">Hello ${fullName},</p>
                <p style="font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
                  Thanks for reaching out to Reese Digital Studios. Your transmission has been successfully ingested into our growth engine.
                </p>
                <p style="font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
                  Our strategy team is currently analyzing your operational coordinates and current bottlenecks. We will contact you shortly to schedule your deep-dive audit.
                </p>
                <div style="background-color: #ffffff; padding: 24px; border-radius: 16px; border: 1px solid #e2e8f0; margin-bottom: 32px;">
                  <h2 style="font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #64748b; margin-top: 0; margin-bottom: 12px;">Submission Details</h2>
                  <p style="margin: 4px 0; font-size: 14px;"><strong>Identity:</strong> ${fullName}</p>
                  <p style="margin: 4px 0; font-size: 14px;"><strong>Company:</strong> ${companyName || 'N/A'}</p>
                  <p style="margin: 4px 0; font-size: 14px;"><strong>Service:</strong> ${serviceInterest}</p>
                </div>
                <p style="font-size: 12px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">
                  Automated Security Protocol • Reese Digital Studios
                </p>
              </div>
            `
          });
          emailSent = true;

          // 5. Activity Logging: Email Sent
          await addDoc(collection(firestore, "activities"), {
            type: "Email Sent",
            title: "Confirmation Dispatched",
            description: `Professional intake confirmation sent to ${email}.`,
            relatedId: leadId,
            timestamp: Date.now(),
            createdAt: serverTimestamp()
          });
        } catch (emailErr) {
          console.error("Resend Email Error:", emailErr);
        }
      }

      // 6. Create Follow-Up Task
      await addDoc(collection(firestore, "tasks"), {
        title: `Follow up with ${fullName} (${companyName || 'New Lead'})`,
        description: `Automated follow-up task for new lead ingestion. Source: ${leadSource || 'website'}.`,
        linkedId: leadId,
        linkedLeadId: leadId, // Match user request specific field
        linkedType: 'Lead',
        dueDate: followUpDate,
        status: "Todo",
        priority: "Medium",
        createdAt: now,
        serverTimestamp: serverTimestamp()
      });

      // 7. Activity Logging: Task Created
      await addDoc(collection(firestore, "activities"), {
        type: "Task",
        title: "Follow-up Queued",
        description: `Manual review task assigned to protocol officers.`,
        relatedId: leadId,
        timestamp: Date.now(),
        createdAt: serverTimestamp()
      });

      // Notify admin via Socket.io
      io.to("admin_room").emit("new_lead", {
        ...leadData,
        id: leadId
      });

      res.status(201).json({ 
        success: true, 
        leadId, 
        message: "Thanks for reaching out to Reese Digital Studios. We’ll contact you shortly." 
      });

    } catch (error: any) {
      console.error("Automation Failure:", error);
      res.status(500).json({ error: "System failure during intake sequence. Please retry." });
    }
  });

  app.post("/api/leads", async (req, res) => {
    try {
      const { name, email, phone, businessName, revenue, message, status } = req.body;
      const lead = {
        name,
        email,
        phone,
        businessName,
        revenue,
        notes: message,
        createdAt: new Date().toISOString(),
        status: status || 'new'
      };
      saveLead(lead);
      io.to("admin_room").emit("new_lead", lead);
      syncToHubSpot(lead);
      sendEmailNotification(lead);
      res.json({ success: true });
    } catch (error) {
      console.error("Lead Save Error:", error);
      res.status(500).json({ error: "Failed to save lead" });
    }
  });

  app.post("/api/orders/submit", async (req, res) => {
    const { email, planName, amount } = req.body;
    
    try {
      // Save order to DB
      saveOrder({
        email,
        amount,
        plan: planName,
        stripePaymentIntentId: 'invoice_requested', // Reusing field for simplicity
        status: 'pending'
      });

      // Notify admin
      io.to("admin_room").emit("new_order", {
        email,
        amount,
        plan: planName,
        createdAt: new Date().toISOString()
      });

      res.json({ success: true, paymentId: 'invoice_' + Date.now() });
    } catch (error: any) {
      console.error("Order Submission Error:", error);
      res.status(500).json({ error: "Failed to submit order" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve("dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`[${new Date().toISOString()}] Server running on http://localhost:${PORT}`);
    console.log(`[${new Date().toISOString()}] Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`[${new Date().toISOString()}] Gemini API: ${process.env.GEMINI_API_KEY ? 'ENABLED' : 'DISABLED'}`);
    console.log(`[${new Date().toISOString()}] HubSpot Sync: ${process.env.VITE_HUBSPOT_PORTAL_ID && process.env.VITE_HUBSPOT_FORM_ID ? 'ENABLED' : 'DISABLED'}`);
    console.log(`[${new Date().toISOString()}] Calendly API: ${process.env.CALENDLY_API_TOKEN ? 'ENABLED' : 'DISABLED'}`);
  });
}

startServer();
