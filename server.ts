import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getLanguageInstruction(lang: string): string {
  if (lang === 'mr') {
    return 'Respond strictly in simple, clear, respectful Marathi (मराठी) using Devanagari script suitable for Maharashtra farmers. Keep numbers in standard digits.';
  }
  if (lang === 'hi') {
    return 'Respond strictly in simple, clear, respectful Hindi (हिंदी) using Devanagari script suitable for Indian farmers. Keep numbers in standard digits.';
  }
  return 'Respond in simple, clear, farmer-friendly English.';
}

function parseBase64Payload(
  rawData: unknown,
  rawMimeType: unknown,
  allowedMimeTypes: string[]
): { ok: true; base64: string; mimeType: string } | { ok: false; error: string } {
  if (typeof rawData !== 'string' || rawData.trim().length === 0) {
    return { ok: false, error: 'Missing file payload.' };
  }
  if (typeof rawMimeType !== 'string' || !allowedMimeTypes.includes(rawMimeType)) {
    return { ok: false, error: `Unsupported file type. Allowed: ${allowedMimeTypes.join(', ')}` };
  }
  const stripped = rawData.replace(/^data:[^;]+;base64,/, '').trim();
  const decoded = Buffer.from(stripped, 'base64');
  if (decoded.length === 0 || decoded.length > MAX_UPLOAD_BYTES) {
    return { ok: false, error: 'File exceeds maximum 5 MB limit or is empty.' };
  }
  return { ok: true, base64: stripped, mimeType: rawMimeType };
}

async function startServer() {
  const app = express();
  const uploadJsonParser = express.json({ limit: '8mb' });

  // Multimodal Soil Report Analysis (mounted before 1mb global limit)
  app.post('/api/gemini/soil-analyze', uploadJsonParser, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to analyze uploaded soil reports.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    const { fileData, mimeType, fileName, profile, language } = req.body ?? {};
    const parsedFile = parseBase64Payload(fileData, mimeType, [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
    ]);
    if (!parsedFile.ok) {
      res.status(400).json({ error: parsedFile.error });
      return;
    }

    const lang = typeof language === 'string' ? language : 'mr';
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [
          {
            inlineData: {
              data: parsedFile.base64,
              mimeType: parsedFile.mimeType,
            },
          },
          {
            text:
              `Extract soil test metrics from this uploaded Soil Health Card / lab report (${typeof fileName === 'string' ? fileName.slice(0, 120) : 'soil-report'}). ` +
              `Farmer context: ${JSON.stringify({ district: profile?.district, crops: profile?.currentCrops, soilType: profile?.soilType })}. ` +
              'CRITICAL RULES: Never invent or guess any missing nutrient number—if a metric is not clearly printed, set value to null and status to "Not Available". Preserve original numeric units accurately.',
          },
        ],
        config: {
          systemInstruction:
            `${getLanguageInstruction(lang)} You are an agricultural soil health report analyzer. ` +
            'Extract pH, EC (dS/m), Organic Carbon (%), Nitrogen (kg/ha), Phosphorus (kg/ha), Potassium (kg/ha), Sulphur (ppm), Zinc (ppm), Iron (ppm), Boron (ppm). ' +
            'Use status strictly from ["Low", "Adequate", "High", "Not Available"]. Explain clearly what the report means for the farmer in plain language and provide organic + fertilizer guidance without guaranteeing yields.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              labNote: { type: Type.STRING },
              summary: { type: Type.STRING },
              fertilizerAndOrganicGuidance: { type: Type.ARRAY, items: { type: Type.STRING } },
              metrics: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    key: { type: Type.STRING },
                    label: { type: Type.STRING },
                    value: { type: Type.NUMBER, nullable: true },
                    unit: { type: Type.STRING },
                    status: { type: Type.STRING },
                    referenceRange: { type: Type.STRING },
                  },
                  required: ['key', 'label', 'value', 'unit', 'status', 'referenceRange'],
                },
              },
            },
            required: ['labNote', 'summary', 'fertilizerAndOrganicGuidance', 'metrics'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        ...parsed,
        sourceType: 'gemini_extracted',
        disclaimer:
          'Advisory soil extraction & interpretation only. Missing parameters are marked Not Available; confirm fertilizer dosage with local KVK / agronomist.',
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Soil report analysis failed.';
      res.status(502).json({ error: msg, code: 'GEMINI_UPSTREAM_ERROR' });
    }
  });

  // Multimodal Crop Photo Visual Observation Scan (mounted before 1mb global limit)
  app.post('/api/gemini/crop-scan', uploadJsonParser, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to inspect crop photos.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    const { imageData, mimeType, crop, plantPart, profile, language } = req.body ?? {};
    const parsedImage = parseBase64Payload(imageData, mimeType, [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]);
    if (!parsedImage.ok) {
      res.status(400).json({ error: parsedImage.error });
      return;
    }

    const safeCrop = typeof crop === 'string' && crop.trim() ? crop.trim().slice(0, 60) : 'Crop';
    const safePart = typeof plantPart === 'string' && plantPart.trim() ? plantPart.trim().slice(0, 40) : 'Leaf';
    const lang = typeof language === 'string' ? language : 'mr';

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [
          {
            inlineData: {
              data: parsedImage.base64,
              mimeType: parsedImage.mimeType,
            },
          },
          {
            text:
              `Farmer selected crop: ${safeCrop}, plant part: ${safePart}. Location context: ${profile?.district || 'Maharashtra'}. ` +
              'Describe strictly what visual symptoms are visible on the photo. Do NOT claim a confirmed lab diagnosis or certain disease identity; always phrase possibilities carefully and highlight IPM/safe next steps first.',
          },
        ],
        config: {
          systemInstruction:
            `${getLanguageInstruction(lang)} You are an agricultural visual inspection assistant. ` +
            'CRITICAL SAFETY RULES: Never declare a confirmed diagnosis from a single photo. Frame findings strictly as visual observation and possible causes (pest, fungal, bacterial, nutrient stress, or weather injury). ' +
            'State confidence/uncertainty honestly, list extra field questions needed, prioritize safe IPM/cultural practices before any chemical note (never give unverified chemical prescriptions—advise reading CIBRC label & consulting local KVK/Agriculture Officer).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              observedSymptoms: { type: Type.STRING },
              possibleCauses: { type: Type.ARRAY, items: { type: Type.STRING } },
              confidenceAndUncertainty: { type: Type.STRING },
              additionalInfoNeeded: { type: Type.ARRAY, items: { type: Type.STRING } },
              safeImmediateSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
              preventiveMeasures: { type: Type.ARRAY, items: { type: Type.STRING } },
              expertConsultationAdvice: { type: Type.STRING },
            },
            required: [
              'observedSymptoms',
              'possibleCauses',
              'confidenceAndUncertainty',
              'additionalInfoNeeded',
              'safeImmediateSteps',
              'preventiveMeasures',
              'expertConsultationAdvice',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        ...parsed,
        crop: safeCrop,
        plantPart: safePart,
        isAiEstimate: true,
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Crop photo inspection failed.';
      res.status(502).json({ error: msg, code: 'GEMINI_UPSTREAM_ERROR' });
    }
  });

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const ai = getGeminiClient();
    res.json({
      ok: true,
      geminiConfigured: Boolean(ai),
      emailWebhookConfigured: Boolean(process.env.EMAIL_WEBHOOK_URL?.trim()),
      timestamp: new Date().toISOString(),
    });
  });

  // Real Open-Meteo Weather Proxy (strictly fixed host + validated lat/lon bounds)
  app.get('/api/weather', async (req: Request, res: Response) => {
    const rawLat = typeof req.query.lat === 'string' ? Number(req.query.lat) : 18.7376;
    const rawLon = typeof req.query.lon === 'string' ? Number(req.query.lon) : 73.6758;
    const locationName =
      typeof req.query.location === 'string' && req.query.location.trim().length > 0
        ? req.query.location.trim().slice(0, 80)
        : 'Talegaon Dabhade, Pune';

    if (!Number.isFinite(rawLat) || rawLat < 6 || rawLat > 38 || !Number.isFinite(rawLon) || rawLon < 68 || rawLon > 98) {
      res.status(400).json({ error: 'Invalid Indian coordinates provided.' });
      return;
    }

    try {
      const url = new URL('https://api.open-meteo.com/v1/forecast');
      url.searchParams.set('latitude', rawLat.toFixed(4));
      url.searchParams.set('longitude', rawLon.toFixed(4));
      url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m');
      url.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max');
      url.searchParams.set('timezone', 'Asia/Kolkata');
      url.searchParams.set('forecast_days', '4');

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const response = await fetch(url.toString(), { signal: controller.signal });
      clearTimeout(timeout);

      if (!response.ok) {
        res.status(200).json({
          available: false,
          isLive: false,
          location: locationName,
          reason: `Weather provider returned HTTP ${response.status}. Live weather is currently unavailable.`,
        });
        return;
      }

      const data = await response.json();
      res.json({
        available: true,
        isLive: true,
        location: locationName,
        source: 'Open-Meteo Meteorological API',
        fetchedAt: new Date().toISOString(),
        current: data.current,
        daily: data.daily,
      });
    } catch {
      res.status(200).json({
        available: false,
        isLive: false,
        location: locationName,
        reason: 'Live weather API could not be reached from this environment. Configure internet access or retry later.',
      });
    }
  });

  // Gemini AI Daily Market Advisory
  app.post('/api/gemini/advisory', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to enable live Gemini AI advisories.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    const { profile, marketComparisons, weather, language } = req.body ?? {};
    const lang = typeof language === 'string' ? language : 'mr';

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: JSON.stringify({
          farmerProfile: profile ?? {},
          marketComparisons: Array.isArray(marketComparisons) ? marketComparisons.slice(0, 6) : [],
          weather: weather ?? { available: false },
        }),
        config: {
          systemInstruction:
            `${getLanguageInstruction(lang)} You are an agricultural market advisory engine for Indian farmers. ` +
            'Analyze the provided farmer location, crop, market net-realization comparisons (gross price minus transport/hamali/cess), and weather data. ' +
            'Never guarantee profits or future mandi prices. Clearly label estimates as advisory projections, explain your reasoning in 2-3 simple sentences, cite the provided data sources, and note any missing farm details.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              recommendation: { type: Type.STRING },
              reasoning: { type: Type.STRING },
              dataSources: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingInfo: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['headline', 'recommendation', 'reasoning', 'dataSources', 'missingInfo'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ ...parsed, isEstimate: true, model: MODEL_NAME, generatedAt: new Date().toISOString() });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini advisory request failed.';
      res.status(502).json({ error: msg, code: 'GEMINI_UPSTREAM_ERROR' });
    }
  });

  // Gemini Seasonal Crop & Input Planning
  app.post('/api/gemini/seasonal', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets for live Gemini seasonal planning.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    const { profile, soilSummary, weather, season, language } = req.body ?? {};
    const lang = typeof language === 'string' ? language : 'mr';

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: JSON.stringify({
          season: season ?? 'Rabi',
          farmerProfile: profile ?? {},
          soilReportSummary: soilSummary ?? null,
          weather: weather ?? { available: false },
        }),
        config: {
          systemInstruction:
            `${getLanguageInstruction(lang)} You are an Indian agricultural seasonal planner. ` +
            'Recommend 2-3 practical seasonal crop/input plans grounded in the farmer district, irrigation, soil summary, and season. ' +
            'If land area, water source, or soil test is missing, mention it explicitly in missingDetailsPrompt. Never guarantee yields or market profits.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              missingDetailsPrompt: { type: Type.STRING },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    cropOrActivity: { type: Type.STRING },
                    varietyOrInputGuidance: { type: Type.STRING },
                    reasonForRecommendation: { type: Type.STRING },
                    approximateSowingWindow: { type: Type.STRING },
                    waterAndIrrigationRequirement: { type: Type.STRING },
                    estimatedCostRangeNote: { type: Type.STRING },
                    governmentSupportNote: { type: Type.STRING },
                    riskFactorsAndCare: { type: Type.STRING },
                  },
                  required: [
                    'cropOrActivity',
                    'varietyOrInputGuidance',
                    'reasonForRecommendation',
                    'approximateSowingWindow',
                    'waterAndIrrigationRequirement',
                    'estimatedCostRangeNote',
                    'governmentSupportNote',
                    'riskFactorsAndCare',
                  ],
                },
              },
            },
            required: ['missingDetailsPrompt', 'recommendations'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        ...parsed,
        season: season ?? 'Rabi',
        isEstimate: true,
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini seasonal advisory failed.';
      res.status(502).json({ error: msg, code: 'GEMINI_UPSTREAM_ERROR' });
    }
  });

  // Personal AI PILOT / Farmer Copilot Chat
  app.post('/api/gemini/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to chat with AI PILOT.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    const {
      message,
      history,
      profile,
      locationIntelligence,
      soilReportSummary,
      latestCropScan,
      seasonalPlan,
      agriStoreTopOffers,
      transportTopQuotes,
      marketComparisons,
      schemes,
      weather,
      language,
    } = req.body ?? {};
    if (typeof message !== 'string' || message.trim().length === 0 || message.length > 2000) {
      res.status(400).json({ error: 'Message must be a non-empty string under 2000 characters.' });
      return;
    }

    const lang = typeof language === 'string' ? language : 'mr';
    const contextPayload = {
      profile: profile ?? {},
      locationIntelligence: locationIntelligence ?? null,
      soilReportSummary: soilReportSummary ?? null,
      latestCropScan: latestCropScan ?? null,
      seasonalPlan: Array.isArray(seasonalPlan) ? seasonalPlan.slice(0, 3) : [],
      agriStoreTopOffers: Array.isArray(agriStoreTopOffers) ? agriStoreTopOffers.slice(0, 4) : [],
      transportTopQuotes: Array.isArray(transportTopQuotes) ? transportTopQuotes.slice(0, 4) : [],
      topMarketComparisons: Array.isArray(marketComparisons) ? marketComparisons.slice(0, 5) : [],
      relevantSchemes: Array.isArray(schemes) ? schemes.slice(0, 6) : [],
      weather: weather ?? { available: false },
      recentHistory: Array.isArray(history) ? history.slice(-6) : [],
      farmerQuestion: message.trim(),
    };

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: JSON.stringify(contextPayload),
        config: {
          systemInstruction:
            `${getLanguageInstruction(lang)} You are AI PILOT, the MANDISETU 2.0 Smart Farming Copilot. ` +
            'Use only facts from the provided farmer profile, location intelligence, soil report summary, latest crop visual scan, seasonal plan, Agri Store offers, transport quotes, market comparisons, government schemes, and weather payload. ' +
            'Do not invent unavailable data, do not guarantee yields/subsidies/profits, distinguish verified/reference data from AI estimates, explain your reasoning simply, list sources used, and identify missing profile/document/soil info if relevant.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: { type: Type.STRING },
              reasoning: { type: Type.STRING },
              sources: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingInfo: { type: Type.ARRAY, items: { type: Type.STRING } },
              actionSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['answer', 'reasoning', 'sources', 'missingInfo', 'actionSteps'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ ...parsed, isEstimate: true, generatedAt: new Date().toISOString() });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI PILOT chat request failed.';
      res.status(502).json({ error: msg, code: 'GEMINI_UPSTREAM_ERROR' });
    }
  });

  // My Farm AI Intelligence Report (11-section structured analysis)
  app.post('/api/gemini/report', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to generate your AI Farm Report.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    const { profile, documents, marketComparisons, schemes, weather, soilSummary, language } = req.body ?? {};
    const lang = typeof language === 'string' ? language : 'mr';

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: JSON.stringify({
          profile: profile ?? {},
          uploadedDocuments: Array.isArray(documents) ? documents : [],
          soilReportSummary: soilSummary ?? null,
          marketComparisons: Array.isArray(marketComparisons) ? marketComparisons : [],
          schemeEvaluations: Array.isArray(schemes) ? schemes : [],
          weather: weather ?? { available: false },
        }),
        config: {
          systemInstruction:
            `${getLanguageInstruction(lang)} Generate a comprehensive, honest 11-section Farm Intelligence Report for the farmer based strictly on the provided JSON. ` +
            'Never invent land survey numbers, crop yields, or live weather if missing; explicitly state when data is missing or when a figure is an AI estimate or demonstration reference. Never guarantee profit or subsidy approval.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              farmerSummary: { type: Type.STRING },
              landDetailsSummary: { type: Type.STRING },
              cropInformationSummary: { type: Type.STRING },
              farmingFacilitiesSummary: { type: Type.STRING },
              potentiallyRelevantSchemes: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingDocumentChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
              marketOpportunities: { type: Type.STRING },
              estimatedNetRealizationSummary: { type: Type.STRING },
              equipmentSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              weatherInformationSummary: { type: Type.STRING },
              recommendedNextActions: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              'farmerSummary',
              'landDetailsSummary',
              'cropInformationSummary',
              'farmingFacilitiesSummary',
              'potentiallyRelevantSchemes',
              'missingDocumentChecklist',
              'marketOpportunities',
              'estimatedNetRealizationSummary',
              'equipmentSuggestions',
              'weatherInformationSummary',
              'recommendedNextActions',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        ...parsed,
        isEstimate: true,
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini report generation failed.';
      res.status(502).json({ error: msg, code: 'GEMINI_UPSTREAM_ERROR' });
    }
  });

  // Honest Email Notification Dispatch Route (never fakes email delivery when unconfigured)
  app.post('/api/notifications/send-email', async (req: Request, res: Response) => {
    const { emailConsent, emailAddress, subject, body, category } = req.body ?? {};
    if (emailConsent !== true) {
      res.status(400).json({ error: 'Explicit email consent is required before sending email alerts.' });
      return;
    }
    if (typeof emailAddress !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress.trim())) {
      res.status(400).json({ error: 'Valid email address is required.' });
      return;
    }

    const webhookUrl = process.env.EMAIL_WEBHOOK_URL?.trim();
    if (!webhookUrl) {
      res.status(200).json({
        sent: false,
        configured: false,
        loggedInApp: true,
        message:
          'No live SMTP or email relay webhook is configured on the server yet. Your consent preference is saved and the alert has been recorded in your in-app Notification Center.',
      });
      return;
    }

    try {
      const parsedUrl = new URL(webhookUrl);
      if (parsedUrl.protocol !== 'https:') {
        res.status(400).json({ error: 'EMAIL_WEBHOOK_URL must use https.' });
        return;
      }
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const hookRes = await fetch(parsedUrl.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: emailAddress.trim().slice(0, 160),
          subject: typeof subject === 'string' ? subject.slice(0, 160) : 'MANDISETU Alert',
          body: typeof body === 'string' ? body.slice(0, 2000) : '',
          category: typeof category === 'string' ? category.slice(0, 40) : 'general',
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!hookRes.ok) {
        res.status(502).json({
          sent: false,
          configured: true,
          loggedInApp: true,
          message: `Email webhook returned HTTP ${hookRes.status}. Alert logged in app.`,
        });
        return;
      }

      res.json({
        sent: true,
        configured: true,
        loggedInApp: true,
        message: 'Alert dispatched to configured email delivery gateway.',
      });
    } catch {
      res.status(502).json({
        sent: false,
        configured: true,
        loggedInApp: true,
        message: 'Could not reach configured email delivery webhook. Alert logged in app.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MANDISETU 2.0 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
